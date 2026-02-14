-- ACS Energy Database Schema
-- PostgreSQL 15+
-- Run this file to create all necessary tables and initial data

-- ============================================
-- 1. USERS TABLE
-- ============================================
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255),
    full_name VARCHAR(255),
    phone VARCHAR(20),
    company VARCHAR(255),
    role VARCHAR(50) DEFAULT 'customer' CHECK (role IN ('customer', 'admin', 'energy_desk', 'super_admin')),
    is_verified BOOLEAN DEFAULT FALSE,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_login TIMESTAMP,
    metadata JSONB DEFAULT '{}'::jsonb
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_users_active ON users(is_active);

-- ============================================
-- 2. ASSESSMENTS TABLE (Main form submissions)
-- ============================================
CREATE TABLE assessments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    
    -- Contact Information (Lead Capture)
    contact_name VARCHAR(255),
    contact_email VARCHAR(255) NOT NULL,
    contact_phone VARCHAR(20),
    company_name VARCHAR(255),
    
    -- Location & Connection Details
    state VARCHAR(100) NOT NULL,
    discom VARCHAR(255) NOT NULL,
    consumer_number VARCHAR(100),
    site_name VARCHAR(255),
    site_address TEXT,
    city VARCHAR(100),
    pincode VARCHAR(10),
    
    -- Technical Details
    connection_type VARCHAR(20) CHECK (connection_type IN ('LT', 'HT', 'EHT', 'Unknown')),
    contract_demand_kw DECIMAL(10, 2),
    connected_load_kw DECIMAL(10, 2),
    avg_monthly_units INTEGER,
    avg_monthly_bill DECIMAL(12, 2),
    num_chargers INTEGER,
    num_buses INTEGER,
    fleet_type VARCHAR(100), -- e-bus, logistics, multi-depot
    
    -- Current Tariff Information
    current_tariff_rate DECIMAL(10, 4),
    current_energy_charges DECIMAL(12, 2),
    current_demand_charges DECIMAL(12, 2),
    current_fac_charges DECIMAL(12, 2),
    current_other_charges DECIMAL(12, 2),
    current_total_bill DECIMAL(12, 2),
    
    -- Calculated Projections
    projected_tariff_rate DECIMAL(10, 4),
    projected_energy_charges DECIMAL(12, 2),
    projected_demand_charges DECIMAL(12, 2),
    projected_total_bill DECIMAL(12, 2),
    estimated_monthly_savings DECIMAL(12, 2),
    estimated_annual_savings DECIMAL(12, 2),
    savings_percentage DECIMAL(5, 2),
    payback_period_months INTEGER,
    contract_value_8yr DECIMAL(15, 2),
    
    -- Eligibility & Feasibility
    is_eligible BOOLEAN,
    eligibility_reason TEXT,
    feasibility_score INTEGER CHECK (feasibility_score >= 0 AND feasibility_score <= 100),
    
    -- Status & Stage Tracking
    status VARCHAR(50) DEFAULT 'draft' CHECK (status IN (
        'draft', 'submitted', 'processing', 'report_ready', 
        'contacted', 'qualified', 'not_qualified', 'converted', 'lost'
    )),
    stage VARCHAR(50) DEFAULT 'assessment' CHECK (stage IN (
        'assessment', 'feasibility', 'proposal', 'negotiation', 
        'contract_signing', 'implementation', 'active', 'closed'
    )),
    
    -- Assignment & Ownership
    assigned_to UUID REFERENCES users(id) ON DELETE SET NULL,
    
    -- Timestamps
    submitted_at TIMESTAMP,
    report_generated_at TIMESTAMP,
    first_contacted_at TIMESTAMP,
    last_contacted_at TIMESTAMP,
    qualified_at TIMESTAMP,
    converted_at TIMESTAMP,
    lost_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Lead Source Tracking
    source VARCHAR(100) DEFAULT 'website', -- website, referral, partner, direct
    utm_source VARCHAR(255),
    utm_medium VARCHAR(255),
    utm_campaign VARCHAR(255),
    utm_term VARCHAR(255),
    utm_content VARCHAR(255),
    referrer_url TEXT,
    
    -- Additional Information
    notes TEXT,
    internal_notes TEXT,
    priority VARCHAR(20) DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high', 'urgent')),
    
    -- Metadata
    metadata JSONB DEFAULT '{}'::jsonb
);

CREATE INDEX idx_assessments_status ON assessments(status);
CREATE INDEX idx_assessments_stage ON assessments(stage);
CREATE INDEX idx_assessments_user_id ON assessments(user_id);
CREATE INDEX idx_assessments_email ON assessments(contact_email);
CREATE INDEX idx_assessments_created_at ON assessments(created_at DESC);
CREATE INDEX idx_assessments_assigned_to ON assessments(assigned_to);
CREATE INDEX idx_assessments_submitted_at ON assessments(submitted_at DESC);
CREATE INDEX idx_assessments_state ON assessments(state);
CREATE INDEX idx_assessments_priority ON assessments(priority);

-- ============================================
-- 3. UPLOADED FILES TABLE
-- ============================================
CREATE TABLE uploaded_files (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    assessment_id UUID REFERENCES assessments(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    
    -- File Information
    file_name VARCHAR(255) NOT NULL,
    file_type VARCHAR(100), -- pdf, jpg, jpeg, png
    mime_type VARCHAR(100),
    file_size_bytes BIGINT,
    file_url TEXT NOT NULL,
    storage_path TEXT,
    storage_provider VARCHAR(50) DEFAULT 's3', -- s3, gcs, azure, local
    
    -- File Classification
    document_type VARCHAR(100) DEFAULT 'electricity_bill', 
    -- electricity_bill, load_certificate, consent_letter, id_proof, etc.
    
    -- Processing Status
    is_processed BOOLEAN DEFAULT FALSE,
    processing_status VARCHAR(50) DEFAULT 'pending', 
    -- pending, processing, completed, failed
    extracted_data JSONB, -- OCR or parsed data
    processing_error TEXT,
    
    -- Timestamps
    uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    processed_at TIMESTAMP,
    
    -- Metadata
    metadata JSONB DEFAULT '{}'::jsonb
);

CREATE INDEX idx_files_assessment_id ON uploaded_files(assessment_id);
CREATE INDEX idx_files_user_id ON uploaded_files(user_id);
CREATE INDEX idx_files_document_type ON uploaded_files(document_type);
CREATE INDEX idx_files_processing_status ON uploaded_files(processing_status);

-- ============================================
-- 4. REPORTS TABLE
-- ============================================
CREATE TABLE reports (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    assessment_id UUID REFERENCES assessments(id) ON DELETE CASCADE,
    
    -- Report Details
    report_type VARCHAR(100) DEFAULT 'savings_assessment',
    -- savings_assessment, feasibility_study, detailed_proposal, contract_summary
    report_version INTEGER DEFAULT 1,
    report_title VARCHAR(500),
    
    -- Report Data
    report_data JSONB NOT NULL, -- All calculations, charts, tables
    
    -- Generated Files
    pdf_url TEXT,
    excel_url TEXT,
    
    -- Access Control
    is_locked BOOLEAN DEFAULT FALSE,
    is_public BOOLEAN DEFAULT FALSE,
    access_token VARCHAR(255) UNIQUE, -- For shareable links
    
    -- Tracking
    generated_by UUID REFERENCES users(id),
    generated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    first_downloaded_at TIMESTAMP,
    last_downloaded_at TIMESTAMP,
    download_count INTEGER DEFAULT 0,
    view_count INTEGER DEFAULT 0,
    
    -- Metadata
    metadata JSONB DEFAULT '{}'::jsonb
);

CREATE INDEX idx_reports_assessment_id ON reports(assessment_id);
CREATE INDEX idx_reports_type ON reports(report_type);
CREATE INDEX idx_reports_access_token ON reports(access_token);

-- ============================================
-- 5. ACTIVITY LOG TABLE
-- ============================================
CREATE TABLE activity_log (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    assessment_id UUID REFERENCES assessments(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    
    -- Activity Details
    activity_type VARCHAR(100) NOT NULL,
    -- form_started, form_submitted, file_uploaded, report_generated,
    -- status_changed, stage_changed, assigned, email_sent, call_made,
    -- note_added, report_downloaded, etc.
    
    activity_title VARCHAR(255),
    description TEXT,
    
    -- Changes (for audit trail)
    old_value TEXT,
    new_value TEXT,
    
    -- Additional Context
    metadata JSONB DEFAULT '{}'::jsonb,
    
    -- Request Information
    ip_address INET,
    user_agent TEXT,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_activity_log_assessment_id ON activity_log(assessment_id);
CREATE INDEX idx_activity_log_user_id ON activity_log(user_id);
CREATE INDEX idx_activity_log_created_at ON activity_log(created_at DESC);
CREATE INDEX idx_activity_log_activity_type ON activity_log(activity_type);

-- ============================================
-- 6. COMMUNICATION LOG TABLE
-- ============================================
CREATE TABLE communication_log (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    assessment_id UUID REFERENCES assessments(id) ON DELETE CASCADE,
    
    -- Communication Details
    communication_type VARCHAR(50) NOT NULL, -- email, call, sms, whatsapp, meeting
    direction VARCHAR(20) NOT NULL CHECK (direction IN ('inbound', 'outbound')),
    
    subject VARCHAR(500),
    body TEXT,
    
    -- Participants
    sent_by UUID REFERENCES users(id),
    sent_to VARCHAR(255), -- email or phone
    cc_recipients TEXT[],
    
    -- Status Tracking
    status VARCHAR(50) DEFAULT 'sent', 
    -- sent, delivered, failed, bounced, opened, clicked, replied
    
    -- Email Tracking
    email_id VARCHAR(255), -- External email service ID
    opened_at TIMESTAMP,
    clicked_at TIMESTAMP,
    replied_at TIMESTAMP,
    
    -- Call Details (if applicable)
    call_duration_seconds INTEGER,
    call_recording_url TEXT,
    
    -- Attachments
    attachment_urls TEXT[],
    
    -- Timestamps
    sent_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    delivered_at TIMESTAMP,
    
    -- Metadata
    metadata JSONB DEFAULT '{}'::jsonb
);

CREATE INDEX idx_comm_log_assessment_id ON communication_log(assessment_id);
CREATE INDEX idx_comm_log_type ON communication_log(communication_type);
CREATE INDEX idx_comm_log_sent_at ON communication_log(sent_at DESC);

-- ============================================
-- 7. CONTRACTS TABLE
-- ============================================
CREATE TABLE contracts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    assessment_id UUID REFERENCES assessments(id),
    
    -- Contract Identification
    contract_number VARCHAR(100) UNIQUE NOT NULL,
    contract_type VARCHAR(100), 
    -- open_access, captive, group_captive, wheeling, bilateral
    
    -- Contract Terms
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    duration_years INTEGER,
    duration_months INTEGER,
    
    -- Capacity & Pricing
    contracted_capacity_kw DECIMAL(10, 2) NOT NULL,
    contracted_rate DECIMAL(10, 4) NOT NULL,
    escalation_rate DECIMAL(5, 2), -- Annual % escalation
    
    -- Status
    status VARCHAR(50) DEFAULT 'draft' CHECK (status IN (
        'draft', 'pending_approval', 'active', 'suspended', 'expired', 'terminated'
    )),
    
    -- Documents
    contract_pdf_url TEXT,
    signed_contract_url TEXT,
    
    -- Important Dates
    signed_on DATE,
    activated_on DATE,
    expires_on DATE,
    terminated_on DATE,
    
    -- Financial
    estimated_annual_value DECIMAL(15, 2),
    estimated_total_value DECIMAL(15, 2),
    
    -- Parties
    customer_signatory VARCHAR(255),
    acs_signatory VARCHAR(255),
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Metadata
    metadata JSONB DEFAULT '{}'::jsonb
);

CREATE INDEX idx_contracts_assessment_id ON contracts(assessment_id);
CREATE INDEX idx_contracts_status ON contracts(status);
CREATE INDEX idx_contracts_contract_number ON contracts(contract_number);
CREATE INDEX idx_contracts_dates ON contracts(start_date, end_date);

-- ============================================
-- 8. SITE CONFIGURATION TABLE
-- ============================================
CREATE TABLE site_configuration (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    config_type VARCHAR(100) NOT NULL,
    config_key VARCHAR(255) NOT NULL,
    config_value TEXT NOT NULL,
    parent_key VARCHAR(255), -- for hierarchical data
    display_order INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE,
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    UNIQUE(config_type, config_key, parent_key)
);

CREATE INDEX idx_config_type ON site_configuration(config_type);
CREATE INDEX idx_config_parent ON site_configuration(parent_key);
CREATE INDEX idx_config_active ON site_configuration(is_active);

-- ============================================
-- 9. NOTIFICATIONS TABLE
-- ============================================
CREATE TABLE notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    assessment_id UUID REFERENCES assessments(id) ON DELETE CASCADE,
    
    -- Notification Details
    notification_type VARCHAR(100) NOT NULL,
    -- new_lead, status_change, report_ready, task_due, etc.
    
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    
    -- Priority
    priority VARCHAR(20) DEFAULT 'normal' CHECK (priority IN ('low', 'normal', 'high', 'urgent')),
    
    -- Status
    is_read BOOLEAN DEFAULT FALSE,
    is_dismissed BOOLEAN DEFAULT FALSE,
    read_at TIMESTAMP,
    dismissed_at TIMESTAMP,
    
    -- Action
    action_url TEXT,
    action_text VARCHAR(100),
    
    -- Delivery Channel
    channels TEXT[] DEFAULT ARRAY['in_app'], -- in_app, email, sms, push
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Metadata
    metadata JSONB DEFAULT '{}'::jsonb
);

CREATE INDEX idx_notifications_user_id ON notifications(user_id);
CREATE INDEX idx_notifications_is_read ON notifications(is_read);
CREATE INDEX idx_notifications_created_at ON notifications(created_at DESC);

-- ============================================
-- 10. TASKS TABLE (Follow-ups, Reminders)
-- ============================================
CREATE TABLE tasks (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    assessment_id UUID REFERENCES assessments(id) ON DELETE CASCADE,
    assigned_to UUID REFERENCES users(id) ON DELETE SET NULL,
    created_by UUID REFERENCES users(id),
    
    -- Task Details
    title VARCHAR(255) NOT NULL,
    description TEXT,
    task_type VARCHAR(100), -- follow_up, call, meeting, document_review, etc.
    
    -- Status
    status VARCHAR(50) DEFAULT 'pending' CHECK (status IN (
        'pending', 'in_progress', 'completed', 'cancelled', 'overdue'
    )),
    priority VARCHAR(20) DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high', 'urgent')),
    
    -- Scheduling
    due_date DATE,
    due_time TIME,
    reminder_before_minutes INTEGER DEFAULT 60,
    
    -- Completion
    completed_at TIMESTAMP,
    completed_by UUID REFERENCES users(id),
    completion_notes TEXT,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Metadata
    metadata JSONB DEFAULT '{}'::jsonb
);

CREATE INDEX idx_tasks_assessment_id ON tasks(assessment_id);
CREATE INDEX idx_tasks_assigned_to ON tasks(assigned_to);
CREATE INDEX idx_tasks_status ON tasks(status);
CREATE INDEX idx_tasks_due_date ON tasks(due_date);

-- ============================================
-- SEED DATA - INDIAN STATES & DISCOMs
-- ============================================

-- States
INSERT INTO site_configuration (config_type, config_key, config_value, display_order) VALUES
('state', 'AN', 'Andaman and Nicobar Islands', 1),
('state', 'AP', 'Andhra Pradesh', 2),
('state', 'AR', 'Arunachal Pradesh', 3),
('state', 'AS', 'Assam', 4),
('state', 'BR', 'Bihar', 5),
('state', 'CH', 'Chandigarh', 6),
('state', 'CT', 'Chhattisgarh', 7),
('state', 'DL', 'Delhi', 8),
('state', 'GA', 'Goa', 9),
('state', 'GJ', 'Gujarat', 10),
('state', 'HR', 'Haryana', 11),
('state', 'HP', 'Himachal Pradesh', 12),
('state', 'JK', 'Jammu and Kashmir', 13),
('state', 'JH', 'Jharkhand', 14),
('state', 'KA', 'Karnataka', 15),
('state', 'KL', 'Kerala', 16),
('state', 'MP', 'Madhya Pradesh', 17),
('state', 'MH', 'Maharashtra', 18),
('state', 'MN', 'Manipur', 19),
('state', 'ML', 'Meghalaya', 20),
('state', 'MZ', 'Mizoram', 21),
('state', 'NL', 'Nagaland', 22),
('state', 'OR', 'Odisha', 23),
('state', 'PY', 'Puducherry', 24),
('state', 'PB', 'Punjab', 25),
('state', 'RJ', 'Rajasthan', 26),
('state', 'SK', 'Sikkim', 27),
('state', 'TN', 'Tamil Nadu', 28),
('state', 'TG', 'Telangana', 29),
('state', 'TR', 'Tripura', 30),
('state', 'UP', 'Uttar Pradesh', 31),
('state', 'UT', 'Uttarakhand', 32),
('state', 'WB', 'West Bengal', 33);

-- DISCOMs (Major ones - add more as needed)
INSERT INTO site_configuration (config_type, config_key, config_value, parent_key, display_order) VALUES
-- Maharashtra
('discom', 'MSEDCL', 'Maharashtra State Electricity Distribution Co. Ltd.', 'MH', 1),
('discom', 'BEST', 'Brihanmumbai Electric Supply and Transport', 'MH', 2),
('discom', 'Adani_Electricity_Mumbai', 'Adani Electricity Mumbai Limited', 'MH', 3),
('discom', 'Tata_Power_Mumbai', 'Tata Power - Mumbai', 'MH', 4),

-- Karnataka
('discom', 'BESCOM', 'Bangalore Electricity Supply Company', 'KA', 1),
('discom', 'GESCOM', 'Gulbarga Electricity Supply Company', 'KA', 2),
('discom', 'HESCOM', 'Hubli Electricity Supply Company', 'KA', 3),
('discom', 'MESCOM', 'Mangalore Electricity Supply Company', 'KA', 4),
('discom', 'CESC', 'Chamundeshwari Electricity Supply Corp', 'KA', 5),

-- Tamil Nadu
('discom', 'TANGEDCO', 'Tamil Nadu Generation and Distribution Corporation', 'TN', 1),

-- Delhi
('discom', 'BSES_Rajdhani', 'BSES Rajdhani Power Limited', 'DL', 1),
('discom', 'BSES_Yamuna', 'BSES Yamuna Power Limited', 'DL', 2),
('discom', 'Tata_Power_DDL', 'Tata Power Delhi Distribution Limited', 'DL', 3),

-- Gujarat
('discom', 'DGVCL', 'Dakshin Gujarat Vij Company Limited', 'GJ', 1),
('discom', 'MGVCL', 'Madhya Gujarat Vij Company Limited', 'GJ', 2),
('discom', 'PGVCL', 'Paschim Gujarat Vij Company Limited', 'GJ', 3),
('discom', 'UGVCL', 'Uttar Gujarat Vij Company Limited', 'GJ', 4),
('discom', 'Torrent_Power', 'Torrent Power Limited', 'GJ', 5),

-- Telangana
('discom', 'TSSPDCL', 'Telangana State Southern Power Distribution Company Ltd', 'TG', 1),
('discom', 'TSNPDCL', 'Telangana State Northern Power Distribution Company Ltd', 'TG', 2),

-- Andhra Pradesh
('discom', 'APEPDCL', 'Eastern Power Distribution Company of AP', 'AP', 1),
('discom', 'APSPDCL', 'Southern Power Distribution Company of AP', 'AP', 2),

-- Rajasthan
('discom', 'JVVNL', 'Jaipur Vidyut Vitran Nigam Limited', 'RJ', 1),
('discom', 'AVVNL', 'Ajmer Vidyut Vitran Nigam Limited', 'RJ', 2),
('discom', 'JdVVNL', 'Jodhpur Vidyut Vitran Nigam Limited', 'RJ', 3),

-- Uttar Pradesh
('discom', 'PVVNL', 'Purvanchal Vidyut Vitran Nigam Limited', 'UP', 1),
('discom', 'MVVNL', 'Madhyanchal Vidyut Vitran Nigam Limited', 'UP', 2),
('discom', 'DVVNL', 'Dakshinanchal Vidyut Vitran Nigam Limited', 'UP', 3),
('discom', 'PaVVNL', 'Paschimanchal Vidyut Vitran Nigam Limited', 'UP', 4);

-- Add "Other" option for all states
INSERT INTO site_configuration (config_type, config_key, config_value, parent_key, display_order)
SELECT 'discom', 'OTHER', 'Other / Not Listed', config_key, 999
FROM site_configuration WHERE config_type = 'state';

-- ============================================
-- CREATE DEFAULT ADMIN USER
-- ============================================
-- Password: Admin@123 (you should change this immediately after deployment)
-- This is a bcrypt hash with 10 salt rounds
INSERT INTO users (email, password_hash, full_name, role, is_verified, is_active) VALUES
('admin@acsenergy.com', '$2b$10$rKvVfZQxRy5P6k4yHDX7oeqHH.vQYKHXxP7YYvPZTgPCRpyKqKFHC', 'ACS Admin', 'super_admin', TRUE, TRUE);

-- ============================================
-- AUTO-UPDATE TRIGGERS
-- ============================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply trigger to tables
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_assessments_updated_at BEFORE UPDATE ON assessments
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_contracts_updated_at BEFORE UPDATE ON contracts
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_site_configuration_updated_at BEFORE UPDATE ON site_configuration
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_tasks_updated_at BEFORE UPDATE ON tasks
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- USEFUL VIEWS
-- ============================================

-- Lead Summary View
CREATE OR REPLACE VIEW lead_summary AS
SELECT 
    a.id,
    a.contact_name,
    a.contact_email,
    a.contact_phone,
    a.company_name,
    a.state,
    a.discom,
    a.status,
    a.stage,
    a.priority,
    a.estimated_monthly_savings,
    a.estimated_annual_savings,
    a.contract_value_8yr,
    u.full_name as assigned_to_name,
    a.created_at,
    a.submitted_at,
    a.last_contacted_at
FROM assessments a
LEFT JOIN users u ON a.assigned_to = u.id
WHERE a.status != 'draft';

-- Performance Dashboard View
CREATE OR REPLACE VIEW dashboard_metrics AS
SELECT 
    COUNT(*) FILTER (WHERE created_at >= CURRENT_DATE - INTERVAL '30 days') as leads_last_30_days,
    COUNT(*) FILTER (WHERE status = 'converted') as total_conversions,
    COUNT(*) FILTER (WHERE status = 'converted' AND converted_at >= CURRENT_DATE - INTERVAL '30 days') as conversions_last_30_days,
    ROUND(AVG(estimated_monthly_savings), 2) as avg_monthly_savings,
    ROUND(AVG(savings_percentage), 2) as avg_savings_percentage,
    SUM(contract_value_8yr) FILTER (WHERE status = 'converted') as total_contract_value
FROM assessments
WHERE status != 'draft';

-- ============================================
-- DATABASE SETUP COMPLETE
-- ============================================

-- Grant permissions (adjust based on your user)
-- GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO your_app_user;
-- GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO your_app_user;
