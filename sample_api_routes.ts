// ============================================
// SAMPLE API IMPLEMENTATIONS FOR NEXT.JS
// Place these files in: app/api/
// ============================================

// ============================================
// FILE: app/api/public/assessment/start/route.ts
// ============================================
import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { uploadFileToS3 } from '@/lib/file-storage';
import { validateFile } from '@/lib/validation';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    
    // Extract form fields
    const state = formData.get('state') as string;
    const discom = formData.get('discom') as string;
    const consumerNumber = formData.get('consumerNumber') as string;
    const billFile = formData.get('billFile') as File;

    // Validation
    if (!state || !discom || !billFile) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Validate file
    const fileValidation = validateFile(billFile, {
      maxSize: 10 * 1024 * 1024, // 10MB
      allowedTypes: ['application/pdf', 'image/jpeg', 'image/png']
    });

    if (!fileValidation.valid) {
      return NextResponse.json(
        { error: fileValidation.error },
        { status: 400 }
      );
    }

    // Create assessment record
    const assessment = await db.query(`
      INSERT INTO assessments (state, discom, consumer_number, status)
      VALUES ($1, $2, $3, 'draft')
      RETURNING id
    `, [state, discom, consumerNumber]);

    const assessmentId = assessment.rows[0].id;

    // Upload file to S3
    const fileUploadResult = await uploadFileToS3(billFile, {
      folder: `bills/${assessmentId}`,
      fileName: `bill_${Date.now()}.${billFile.name.split('.').pop()}`
    });

    // Save file record
    await db.query(`
      INSERT INTO uploaded_files (
        assessment_id, 
        file_name, 
        file_type, 
        file_size_bytes, 
        file_url,
        storage_path,
        document_type
      )
      VALUES ($1, $2, $3, $4, $5, $6, 'electricity_bill')
    `, [
      assessmentId,
      billFile.name,
      billFile.type,
      billFile.size,
      fileUploadResult.url,
      fileUploadResult.path
    ]);

    // Log activity
    await db.query(`
      INSERT INTO activity_log (
        assessment_id, 
        activity_type, 
        description,
        ip_address,
        user_agent
      )
      VALUES ($1, 'form_started', 'Assessment form started', $2, $3)
    `, [
      assessmentId,
      request.headers.get('x-forwarded-for') || 'unknown',
      request.headers.get('user-agent')
    ]);

    // Trigger async bill processing (queue job)
    // await queueBillProcessing(assessmentId, fileUploadResult.url);

    return NextResponse.json({
      success: true,
      assessmentId,
      message: 'Assessment started successfully'
    });

  } catch (error) {
    console.error('Error starting assessment:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// ============================================
// FILE: app/api/public/assessment/site-details/route.ts
// ============================================
import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { calculateSavings } from '@/lib/calculations';

export async function POST(request: NextRequest) {
  try {
    const data = await request.json();
    
    const {
      assessmentId,
      siteName,
      siteAddress,
      city,
      connectionType,
      contractDemandKw,
      connectedLoadKw,
      avgMonthlyUnits,
      numChargers
    } = data;

    // Validation
    if (!assessmentId) {
      return NextResponse.json(
        { error: 'Assessment ID is required' },
        { status: 400 }
      );
    }

    // Update assessment with site details
    await db.query(`
      UPDATE assessments SET
        site_name = $1,
        site_address = $2,
        city = $3,
        connection_type = $4,
        contract_demand_kw = $5,
        connected_load_kw = $6,
        avg_monthly_units = $7,
        num_chargers = $8,
        updated_at = CURRENT_TIMESTAMP
      WHERE id = $9
    `, [
      siteName,
      siteAddress,
      city,
      connectionType,
      contractDemandKw,
      connectedLoadKw,
      avgMonthlyUnits,
      numChargers,
      assessmentId
    ]);

    // Get assessment data for calculations
    const assessment = await db.query(
      'SELECT * FROM assessments WHERE id = $1',
      [assessmentId]
    );

    // Calculate savings
    const savingsData = await calculateSavings(assessment.rows[0]);

    // Update assessment with calculated data
    await db.query(`
      UPDATE assessments SET
        current_tariff_rate = $1,
        projected_tariff_rate = $2,
        estimated_monthly_savings = $3,
        estimated_annual_savings = $4,
        savings_percentage = $5,
        status = 'processing'
      WHERE id = $6
    `, [
      savingsData.currentRate,
      savingsData.projectedRate,
      savingsData.monthlySavings,
      savingsData.annualSavings,
      savingsData.savingsPercentage,
      assessmentId
    ]);

    // Log activity
    await db.query(`
      INSERT INTO activity_log (assessment_id, activity_type, description)
      VALUES ($1, 'site_details_submitted', 'Site details submitted')
    `, [assessmentId]);

    // Trigger report generation
    // await generateReport(assessmentId);

    return NextResponse.json({
      success: true,
      message: 'Site details saved successfully',
      savingsPreview: {
        currentRate: savingsData.currentRate,
        projectedRate: savingsData.projectedRate,
        monthlySavings: savingsData.monthlySavings,
        savingsPercentage: savingsData.savingsPercentage
      }
    });

  } catch (error) {
    console.error('Error saving site details:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// ============================================
// FILE: app/api/public/assessment/unlock-report/route.ts
// ============================================
import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { sendEmail } from '@/lib/email';
import { generateReportPDF } from '@/lib/report-generator';

export async function POST(request: NextRequest) {
  try {
    const { assessmentId, name, email, phone, company } = await request.json();

    // Validation
    if (!assessmentId || !name || !email) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Update assessment with lead capture data
    await db.query(`
      UPDATE assessments SET
        contact_name = $1,
        contact_email = $2,
        contact_phone = $3,
        company_name = $4,
        status = 'report_ready',
        submitted_at = CURRENT_TIMESTAMP
      WHERE id = $5
    `, [name, email, phone, company, assessmentId]);

    // Get full assessment data
    const assessment = await db.query(
      'SELECT * FROM assessments WHERE id = $1',
      [assessmentId]
    );

    const assessmentData = assessment.rows[0];

    // Generate PDF report
    const reportUrl = await generateReportPDF(assessmentData);

    // Create report record
    const report = await db.query(`
      INSERT INTO reports (
        assessment_id, 
        report_type, 
        report_data,
        pdf_url
      )
      VALUES ($1, 'savings_assessment', $2, $3)
      RETURNING id, access_token
    `, [
      assessmentId,
      JSON.stringify(assessmentData),
      reportUrl
    ]);

    // Send email with report
    await sendEmail({
      to: email,
      subject: 'Your ACS Energy Savings Assessment Report',
      template: 'savings_report',
      data: {
        name,
        reportUrl,
        monthlySavings: assessmentData.estimated_monthly_savings,
        savingsPercentage: assessmentData.savings_percentage
      }
    });

    // Create notification for admin
    await db.query(`
      INSERT INTO notifications (
        user_id, 
        assessment_id, 
        notification_type,
        title,
        message,
        action_url
      )
      SELECT 
        id,
        $1,
        'new_lead',
        'New Lead Submitted',
        $2,
        $3
      FROM users WHERE role IN ('admin', 'energy_desk')
    `, [
      assessmentId,
      `${name} from ${company || 'Unknown'} submitted an assessment`,
      `/admin/leads/${assessmentId}`
    ]);

    // Log activity
    await db.query(`
      INSERT INTO activity_log (
        assessment_id, 
        activity_type, 
        description
      )
      VALUES ($1, 'report_unlocked', 'Lead captured and report sent via email')
    `, [assessmentId]);

    return NextResponse.json({
      success: true,
      reportUrl,
      message: 'Report sent to your email'
    });

  } catch (error) {
    console.error('Error unlocking report:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// ============================================
// FILE: app/api/admin/leads/route.ts
// ============================================
import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { verifyAuth } from '@/lib/auth';

export async function GET(request: NextRequest) {
  try {
    // Verify authentication
    const user = await verifyAuth(request);
    if (!user || !['admin', 'energy_desk', 'super_admin'].includes(user.role)) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Get query parameters
    const searchParams = request.nextUrl.searchParams;
    const status = searchParams.get('status');
    const stage = searchParams.get('stage');
    const assignedTo = searchParams.get('assignedTo');
    const fromDate = searchParams.get('fromDate');
    const toDate = searchParams.get('toDate');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const offset = (page - 1) * limit;

    // Build dynamic WHERE clause
    let whereConditions = ['status != $1'];
    let queryParams: any[] = ['draft'];
    let paramCount = 1;

    if (status) {
      paramCount++;
      whereConditions.push(`status = $${paramCount}`);
      queryParams.push(status);
    }

    if (stage) {
      paramCount++;
      whereConditions.push(`stage = $${paramCount}`);
      queryParams.push(stage);
    }

    if (assignedTo) {
      paramCount++;
      whereConditions.push(`assigned_to = $${paramCount}`);
      queryParams.push(assignedTo);
    }

    if (fromDate) {
      paramCount++;
      whereConditions.push(`created_at >= $${paramCount}`);
      queryParams.push(fromDate);
    }

    if (toDate) {
      paramCount++;
      whereConditions.push(`created_at <= $${paramCount}`);
      queryParams.push(toDate);
    }

    const whereClause = whereConditions.join(' AND ');

    // Get total count
    const countResult = await db.query(
      `SELECT COUNT(*) FROM assessments WHERE ${whereClause}`,
      queryParams
    );
    const totalCount = parseInt(countResult.rows[0].count);

    // Get leads with pagination
    const leads = await db.query(`
      SELECT 
        a.*,
        u.full_name as assigned_to_name,
        (SELECT COUNT(*) FROM uploaded_files WHERE assessment_id = a.id) as file_count,
        (SELECT COUNT(*) FROM communication_log WHERE assessment_id = a.id) as communication_count
      FROM assessments a
      LEFT JOIN users u ON a.assigned_to = u.id
      WHERE ${whereClause}
      ORDER BY a.created_at DESC
      LIMIT $${paramCount + 1} OFFSET $${paramCount + 2}
    `, [...queryParams, limit, offset]);

    return NextResponse.json({
      success: true,
      leads: leads.rows,
      pagination: {
        page,
        limit,
        totalCount,
        totalPages: Math.ceil(totalCount / limit)
      }
    });

  } catch (error) {
    console.error('Error fetching leads:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// ============================================
// FILE: app/api/admin/leads/[id]/route.ts
// ============================================
import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { verifyAuth } from '@/lib/auth';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await verifyAuth(request);
    if (!user || !['admin', 'energy_desk', 'super_admin'].includes(user.role)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = params;

    // Get assessment details
    const assessment = await db.query(`
      SELECT 
        a.*,
        u.full_name as assigned_to_name,
        u.email as assigned_to_email
      FROM assessments a
      LEFT JOIN users u ON a.assigned_to = u.id
      WHERE a.id = $1
    `, [id]);

    if (assessment.rows.length === 0) {
      return NextResponse.json(
        { error: 'Assessment not found' },
        { status: 404 }
      );
    }

    // Get uploaded files
    const files = await db.query(
      'SELECT * FROM uploaded_files WHERE assessment_id = $1 ORDER BY uploaded_at DESC',
      [id]
    );

    // Get activity timeline
    const activities = await db.query(`
      SELECT 
        al.*,
        u.full_name as user_name
      FROM activity_log al
      LEFT JOIN users u ON al.user_id = u.id
      WHERE al.assessment_id = $1
      ORDER BY al.created_at DESC
      LIMIT 50
    `, [id]);

    // Get communications
    const communications = await db.query(
      'SELECT * FROM communication_log WHERE assessment_id = $1 ORDER BY sent_at DESC',
      [id]
    );

    // Get reports
    const reports = await db.query(
      'SELECT * FROM reports WHERE assessment_id = $1 ORDER BY generated_at DESC',
      [id]
    );

    return NextResponse.json({
      success: true,
      assessment: assessment.rows[0],
      files: files.rows,
      activities: activities.rows,
      communications: communications.rows,
      reports: reports.rows
    });

  } catch (error) {
    console.error('Error fetching lead details:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await verifyAuth(request);
    if (!user || !['admin', 'energy_desk', 'super_admin'].includes(user.role)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = params;
    const updates = await request.json();

    // Build dynamic UPDATE query
    const allowedFields = [
      'status', 'stage', 'priority', 'assigned_to', 
      'notes', 'internal_notes'
    ];
    
    const updateFields: string[] = [];
    const updateValues: any[] = [];
    let paramCount = 0;

    Object.entries(updates).forEach(([key, value]) => {
      if (allowedFields.includes(key)) {
        paramCount++;
        updateFields.push(`${key} = $${paramCount}`);
        updateValues.push(value);
      }
    });

    if (updateFields.length === 0) {
      return NextResponse.json(
        { error: 'No valid fields to update' },
        { status: 400 }
      );
    }

    // Add assessment ID as last parameter
    updateValues.push(id);

    await db.query(`
      UPDATE assessments 
      SET ${updateFields.join(', ')}, updated_at = CURRENT_TIMESTAMP
      WHERE id = $${paramCount + 1}
    `, updateValues);

    // Log activity
    await db.query(`
      INSERT INTO activity_log (
        assessment_id,
        user_id,
        activity_type,
        description,
        metadata
      )
      VALUES ($1, $2, 'lead_updated', 'Lead details updated', $3)
    `, [id, user.id, JSON.stringify(updates)]);

    return NextResponse.json({
      success: true,
      message: 'Assessment updated successfully'
    });

  } catch (error) {
    console.error('Error updating lead:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// ============================================
// FILE: app/api/admin/analytics/overview/route.ts
// ============================================
import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { verifyAuth } from '@/lib/auth';

export async function GET(request: NextRequest) {
  try {
    const user = await verifyAuth(request);
    if (!user || !['admin', 'super_admin'].includes(user.role)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get overview metrics
    const metrics = await db.query(`
      SELECT 
        COUNT(*) FILTER (WHERE status != 'draft') as total_leads,
        COUNT(*) FILTER (WHERE status = 'converted') as total_conversions,
        COUNT(*) FILTER (WHERE created_at >= CURRENT_DATE - INTERVAL '30 days') as leads_last_30_days,
        COUNT(*) FILTER (WHERE status = 'converted' AND converted_at >= CURRENT_DATE - INTERVAL '30 days') as conversions_last_30_days,
        ROUND(AVG(estimated_monthly_savings), 2) as avg_monthly_savings,
        ROUND(AVG(savings_percentage), 2) as avg_savings_percentage,
        SUM(contract_value_8yr) FILTER (WHERE status = 'converted') as total_contract_value
      FROM assessments
    `);

    // Get leads by status
    const leadsByStatus = await db.query(`
      SELECT status, COUNT(*) as count
      FROM assessments
      WHERE status != 'draft'
      GROUP BY status
      ORDER BY count DESC
    `);

    // Get leads by stage
    const leadsByStage = await db.query(`
      SELECT stage, COUNT(*) as count
      FROM assessments
      WHERE status != 'draft'
      GROUP BY stage
      ORDER BY count DESC
    `);

    // Get monthly trends (last 6 months)
    const monthlyTrends = await db.query(`
      SELECT 
        DATE_TRUNC('month', created_at) as month,
        COUNT(*) as total_leads,
        COUNT(*) FILTER (WHERE status = 'converted') as conversions
      FROM assessments
      WHERE created_at >= CURRENT_DATE - INTERVAL '6 months'
      GROUP BY month
      ORDER BY month DESC
    `);

    // Get top performing states
    const topStates = await db.query(`
      SELECT 
        state,
        COUNT(*) as lead_count,
        COUNT(*) FILTER (WHERE status = 'converted') as conversions,
        ROUND(AVG(savings_percentage), 2) as avg_savings
      FROM assessments
      WHERE status != 'draft'
      GROUP BY state
      ORDER BY lead_count DESC
      LIMIT 10
    `);

    return NextResponse.json({
      success: true,
      metrics: metrics.rows[0],
      leadsByStatus: leadsByStatus.rows,
      leadsByStage: leadsByStage.rows,
      monthlyTrends: monthlyTrends.rows,
      topStates: topStates.rows
    });

  } catch (error) {
    console.error('Error fetching analytics:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// ============================================
// UTILITY LIBRARIES (to be implemented)
// ============================================

/*
// lib/db.ts
import { Pool } from 'pg';

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});

export const db = {
  query: (text: string, params?: any[]) => pool.query(text, params)
};

// lib/auth.ts
import jwt from 'jsonwebtoken';
import { NextRequest } from 'next/server';

export async function verifyAuth(request: NextRequest) {
  const token = request.headers.get('authorization')?.replace('Bearer ', '');
  if (!token) return null;
  
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET!);
    return decoded;
  } catch {
    return null;
  }
}

// lib/calculations.ts
export async function calculateSavings(assessment: any) {
  // Implement tariff calculation logic
  const currentRate = parseFloat(assessment.current_total_bill || 0) / 
                      parseFloat(assessment.avg_monthly_units || 1);
  
  // Simplified projection (implement proper logic)
  const projectedRate = currentRate * 0.75; // 25% savings assumption
  const monthlySavings = (currentRate - projectedRate) * assessment.avg_monthly_units;
  
  return {
    currentRate: currentRate.toFixed(4),
    projectedRate: projectedRate.toFixed(4),
    monthlySavings: monthlySavings.toFixed(2),
    annualSavings: (monthlySavings * 12).toFixed(2),
    savingsPercentage: ((monthlySavings / assessment.current_total_bill) * 100).toFixed(2)
  };
}

// lib/file-storage.ts (AWS S3 example)
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';

const s3Client = new S3Client({
  region: process.env.AWS_REGION!,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!
  }
});

export async function uploadFileToS3(
  file: File, 
  options: { folder: string; fileName: string }
) {
  const buffer = Buffer.from(await file.arrayBuffer());
  const key = `${options.folder}/${options.fileName}`;
  
  await s3Client.send(new PutObjectCommand({
    Bucket: process.env.AWS_BUCKET_NAME!,
    Key: key,
    Body: buffer,
    ContentType: file.type
  }));
  
  return {
    url: `https://${process.env.AWS_BUCKET_NAME}.s3.amazonaws.com/${key}`,
    path: key
  };
}

// lib/email.ts (using nodemailer)
import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransporter({
  host: process.env.SMTP_HOST,
  port: parseInt(process.env.SMTP_PORT!),
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS
  }
});

export async function sendEmail(options: {
  to: string;
  subject: string;
  template: string;
  data: any;
}) {
  // Implement email template rendering
  const html = renderEmailTemplate(options.template, options.data);
  
  await transporter.sendMail({
    from: process.env.SMTP_USER,
    to: options.to,
    subject: options.subject,
    html
  });
}

*/
