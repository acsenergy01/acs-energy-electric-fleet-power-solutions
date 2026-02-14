import { db } from '../lib/db.js';
import { uploadFile } from '../lib/file-storage.js';
import { calculateSavings, type SavingsResult } from '../lib/calculations.js';
import type { AssessmentRow } from '../types/db.js';

export interface CreateAssessmentInput {
  state: string;
  discom: string;
  consumerNumber?: string;
  billFile?: Express.Multer.File;
  source?: string;
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
}

export interface AssessmentCreated {
  id: string;
  message: string;
}

export async function createAssessment(
  input: CreateAssessmentInput,
  requestMeta?: { ip?: string; userAgent?: string }
): Promise<AssessmentCreated> {
  const result = await db.query<{ id: string }>(
    `INSERT INTO assessments (state, discom, consumer_number, status, stage, source, utm_source, utm_medium, utm_campaign)
     VALUES ($1, $2, $3, 'draft', 'assessment', $4, $5, $6, $7)
     RETURNING id`,
    [
      input.state,
      input.discom,
      input.consumerNumber ?? null,
      input.source ?? 'website',
      input.utm_source ?? null,
      input.utm_medium ?? null,
      input.utm_campaign ?? null,
    ]
  );
  const assessmentId = result.rows[0].id;

  if (input.billFile) {
    const uploadResult = await uploadFile(input.billFile, {
      folder: `bills/${assessmentId}`,
      prefix: 'bill',
    });
    await db.query(
      `INSERT INTO uploaded_files (
        assessment_id, file_name, file_type, mime_type, file_size_bytes,
        file_url, storage_path, document_type, storage_provider
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, 'electricity_bill', 'local')`,
      [
        assessmentId,
        uploadResult.fileName,
        input.billFile.mimetype,
        input.billFile.mimetype,
        input.billFile.size,
        uploadResult.url,
        uploadResult.storagePath,
      ]
    );
  }

  await db.query(
    `INSERT INTO activity_log (assessment_id, activity_type, description, ip_address, user_agent)
     VALUES ($1, 'form_started', 'Assessment form started', $2, $3)`,
    [assessmentId, requestMeta?.ip ?? null, requestMeta?.userAgent ?? null]
  );

  return { id: assessmentId, message: 'Assessment started successfully' };
}

export interface SiteDetailsInput {
  assessmentId: string;
  siteName?: string;
  siteAddress?: string;
  city?: string;
  pincode?: string;
  connectionType?: string;
  contractDemandKw?: number;
  connectedLoadKw?: number;
  avgMonthlyUnits?: number;
  avgMonthlyBill?: number;
  numChargers?: number;
  numBuses?: number;
  fleetType?: string;
}

export async function updateSiteDetails(
  input: SiteDetailsInput,
  userId?: string
): Promise<{ success: boolean; savingsPreview?: SavingsResult }> {
  const updateResult = await db.query<AssessmentRow>(
    `UPDATE assessments SET
      site_name = COALESCE($1, site_name),
      site_address = COALESCE($2, site_address),
      city = COALESCE($3, city),
      pincode = COALESCE($4, pincode),
      connection_type = COALESCE($5, connection_type),
      contract_demand_kw = COALESCE($6, contract_demand_kw),
      connected_load_kw = COALESCE($7, connected_load_kw),
      avg_monthly_units = COALESCE($8, avg_monthly_units),
      avg_monthly_bill = COALESCE($9, avg_monthly_bill),
      num_chargers = COALESCE($10, num_chargers),
      num_buses = COALESCE($11, num_buses),
      fleet_type = COALESCE($12, fleet_type),
      updated_at = CURRENT_TIMESTAMP
    WHERE id = $13
    RETURNING *`,
    [
      input.siteName ?? null,
      input.siteAddress ?? null,
      input.city ?? null,
      input.pincode ?? null,
      input.connectionType ?? null,
      input.contractDemandKw ?? null,
      input.connectedLoadKw ?? null,
      input.avgMonthlyUnits ?? null,
      input.avgMonthlyBill ?? null,
      input.numChargers ?? null,
      input.numBuses ?? null,
      input.fleetType ?? null,
      input.assessmentId,
    ]
  );

  if (updateResult.rows.length === 0) {
    throw new Error('Assessment not found');
  }

  const assessment = updateResult.rows[0];
  const savings = calculateSavings(assessment);

  await db.query(
    `UPDATE assessments SET
      current_tariff_rate = $1,
      projected_tariff_rate = $2,
      estimated_monthly_savings = $3,
      estimated_annual_savings = $4,
      savings_percentage = $5,
      contract_value_8yr = $6,
      status = 'processing',
      updated_at = CURRENT_TIMESTAMP
    WHERE id = $7`,
    [
      savings.currentRate,
      savings.projectedRate,
      savings.monthlySavings,
      savings.annualSavings,
      savings.savingsPercentage,
      savings.contractValue8yr ?? null,
      input.assessmentId,
    ]
  );

  await db.query(
    `INSERT INTO activity_log (assessment_id, user_id, activity_type, description)
     VALUES ($1, $2, 'site_details_submitted', 'Site details submitted')`,
    [input.assessmentId, userId ?? null]
  );

  return { success: true, savingsPreview: savings };
}


export interface UnlockReportInput {
  assessmentId: string;
  name: string;
  email: string;
  phone?: string;
  company?: string;
}

export interface UnlockReportResult {
  reportUrl: string;
  message: string;
}

export async function unlockReport(input: UnlockReportInput): Promise<UnlockReportResult> {
  const updateResult = await db.query<AssessmentRow>(
    `UPDATE assessments SET
      contact_name = $1,
      contact_email = $2,
      contact_phone = $3,
      company_name = $4,
      status = 'report_ready',
      submitted_at = CURRENT_TIMESTAMP,
      report_generated_at = CURRENT_TIMESTAMP,
      updated_at = CURRENT_TIMESTAMP
    WHERE id = $5
    RETURNING *`,
    [input.name, input.email, input.phone ?? null, input.company ?? null, input.assessmentId]
  );

  if (updateResult.rows.length === 0) {
    throw new Error('Assessment not found');
  }

  const assessment = updateResult.rows[0];
  const reportData = {
    ...assessment,
    currentTariff: assessment.current_tariff_rate,
    projectedTariff: assessment.projected_tariff_rate,
    monthlySavings: assessment.estimated_monthly_savings,
    annualSavings: assessment.estimated_annual_savings,
    savingsPercentage: assessment.savings_percentage,
  };

  const reportInsert = await db.query<{ id: string }>(
    `INSERT INTO reports (assessment_id, report_type, report_data, report_title)
     VALUES ($1, 'savings_assessment', $2, $3)
     RETURNING id`,
    [
      input.assessmentId,
      JSON.stringify(reportData),
      `Savings Assessment - ${assessment.site_name ?? assessment.contact_email}`,
    ]
  );

  const reportId = reportInsert.rows[0].id;
  const reportUrl = `/api/public/reports/${reportId}/download`; // Frontend can use this or generate signed URL

  await db.query(
    `INSERT INTO activity_log (assessment_id, activity_type, description)
     VALUES ($1, 'report_unlocked', 'Lead captured and report sent via email')`,
    [input.assessmentId]
  );

  return {
    reportUrl,
    message: 'Report sent to your email',
  };
}

export async function getAssessmentPreview(assessmentId: string): Promise<{
  currentRate: number | null;
  projectedRate: number | null;
  monthlySavings: number | null;
  savingsPercentage: number | null;
  nextSteps: string[];
} | null> {
  const result = await db.query<AssessmentRow>(
    'SELECT * FROM assessments WHERE id = $1',
    [assessmentId]
  );
  if (result.rows.length === 0) return null;
  const a = result.rows[0];
  return {
    currentRate: a.current_tariff_rate,
    projectedRate: a.projected_tariff_rate,
    monthlySavings: a.estimated_monthly_savings,
    savingsPercentage: a.savings_percentage,
    nextSteps: ['Complete site details', 'Review savings report', 'Unlock full PDF'],
  };
}
