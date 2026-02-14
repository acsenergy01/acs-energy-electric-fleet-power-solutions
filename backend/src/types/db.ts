/**
 * Types aligned with database_schema.sql
 */

export interface UserRow {
  id: string;
  email: string;
  password_hash: string | null;
  full_name: string | null;
  phone: string | null;
  company: string | null;
  role: string;
  is_verified: boolean;
  is_active: boolean;
  created_at: Date;
  updated_at: Date;
  last_login: Date | null;
  metadata: Record<string, unknown>;
}

export interface AssessmentRow {
  id: string;
  user_id: string | null;
  contact_name: string | null;
  contact_email: string | null;
  contact_phone: string | null;
  company_name: string | null;
  state: string;
  discom: string;
  consumer_number: string | null;
  site_name: string | null;
  site_address: string | null;
  city: string | null;
  pincode: string | null;
  connection_type: string | null;
  contract_demand_kw: number | null;
  connected_load_kw: number | null;
  avg_monthly_units: number | null;
  avg_monthly_bill: number | null;
  num_chargers: number | null;
  num_buses: number | null;
  fleet_type: string | null;
  current_tariff_rate: number | null;
  current_energy_charges: number | null;
  current_demand_charges: number | null;
  current_fac_charges: number | null;
  current_other_charges: number | null;
  current_total_bill: number | null;
  projected_tariff_rate: number | null;
  projected_energy_charges: number | null;
  projected_demand_charges: number | null;
  projected_total_bill: number | null;
  estimated_monthly_savings: number | null;
  estimated_annual_savings: number | null;
  savings_percentage: number | null;
  payback_period_months: number | null;
  contract_value_8yr: number | null;
  is_eligible: boolean | null;
  eligibility_reason: string | null;
  feasibility_score: number | null;
  status: string;
  stage: string;
  assigned_to: string | null;
  submitted_at: Date | null;
  report_generated_at: Date | null;
  first_contacted_at: Date | null;
  last_contacted_at: Date | null;
  qualified_at: Date | null;
  converted_at: Date | null;
  lost_at: Date | null;
  created_at: Date;
  updated_at: Date;
  source: string | null;
  utm_source: string | null;
  utm_medium: string | null;
  utm_campaign: string | null;
  utm_term: string | null;
  utm_content: string | null;
  referrer_url: string | null;
  notes: string | null;
  internal_notes: string | null;
  priority: string;
  metadata: Record<string, unknown>;
}

export interface UploadedFileRow {
  id: string;
  assessment_id: string;
  user_id: string | null;
  file_name: string;
  file_type: string | null;
  mime_type: string | null;
  file_size_bytes: number | null;
  file_url: string;
  storage_path: string | null;
  storage_provider: string;
  document_type: string;
  is_processed: boolean;
  processing_status: string;
  extracted_data: Record<string, unknown> | null;
  processing_error: string | null;
  uploaded_at: Date;
  processed_at: Date | null;
  metadata: Record<string, unknown>;
}

export interface ReportRow {
  id: string;
  assessment_id: string;
  report_type: string;
  report_version: number;
  report_title: string | null;
  report_data: Record<string, unknown>;
  pdf_url: string | null;
  excel_url: string | null;
  is_locked: boolean;
  is_public: boolean;
  access_token: string | null;
  generated_by: string | null;
  generated_at: Date;
  first_downloaded_at: Date | null;
  last_downloaded_at: Date | null;
  download_count: number;
  view_count: number;
  metadata: Record<string, unknown>;
}
