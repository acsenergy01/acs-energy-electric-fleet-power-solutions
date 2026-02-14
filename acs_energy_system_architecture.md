# ACS Energy Aggregation Platform - System Architecture

## 1. SYSTEM OVERVIEW

### Technology Stack Recommendation

**Frontend:**
- Framework: Next.js 14+ (React with App Router)
- UI Library: Tailwind CSS + shadcn/ui components
- State Management: React Context + React Query
- Form Handling: React Hook Form + Zod validation
- File Upload: React Dropzone
- Charts/Visualizations: Recharts or Chart.js

**Backend:**
- Framework: Node.js with Express.js OR Next.js API Routes
- Alternative: Python (FastAPI) for AI/ML processing
- Authentication: NextAuth.js / JWT
- File Processing: pdf-parse, sharp (for image processing)
- Email: Nodemailer / SendGrid
- Calendar: Google Calendar API / Calendly integration

**Database:**
- Primary: PostgreSQL (relational data, leads, users)
- File Storage: AWS S3 / Google Cloud Storage / Azure Blob
- Cache: Redis (for session management, rate limiting)
- Search: Elasticsearch (optional, for advanced search)

**Infrastructure:**
- Hosting: Vercel / AWS / Google Cloud / Azure
- CDN: Cloudflare / Vercel Edge
- Monitoring: Sentry (errors) + Google Analytics / Mixpanel

---

## 2. SYSTEM ARCHITECTURE DIAGRAM

```
┌─────────────────────────────────────────────────────────────────┐
│                        CLIENT LAYER                              │
├─────────────────────────────────────────────────────────────────┤
│  Public Website    │    Assessment Flow   │   Admin Dashboard   │
│  - Landing Pages   │    - Upload Bill     │   - Lead Management │
│  - How It Works    │    - Site Details    │   - Analytics       │
│  - FAQ             │    - Report Preview  │   - User Management │
└──────────────┬──────────────────────────────────┬───────────────┘
               │                                   │
               ▼                                   ▼
┌──────────────────────────────────────────────────────────────────┐
│                        API GATEWAY LAYER                          │
├──────────────────────────────────────────────────────────────────┤
│  - Rate Limiting (Redis)                                          │
│  - Authentication Middleware (JWT/Session)                        │
│  - Request Validation                                             │
│  - CORS Handling                                                  │
└──────────────┬───────────────────────────────────────────────────┘
               │
               ▼
┌──────────────────────────────────────────────────────────────────┐
│                     APPLICATION LAYER                             │
├──────────────────────────────────────────────────────────────────┤
│                                                                   │
│  ┌─────────────┐  ┌──────────────┐  ┌────────────────┐          │
│  │   Public    │  │  Assessment  │  │     Admin      │          │
│  │  Services   │  │   Services   │  │   Services     │          │
│  └─────────────┘  └──────────────┘  └────────────────┘          │
│                                                                   │
│  ┌─────────────┐  ┌──────────────┐  ┌────────────────┐          │
│  │    Auth     │  │     File     │  │   Reporting    │          │
│  │  Services   │  │   Services   │  │   Services     │          │
│  └─────────────┘  └──────────────┘  └────────────────┘          │
│                                                                   │
│  ┌─────────────┐  ┌──────────────┐  ┌────────────────┐          │
│  │ Calculation │  │    Email     │  │    Calendar    │          │
│  │  Services   │  │   Services   │  │   Services     │          │
│  └─────────────┘  └──────────────┘  └────────────────┘          │
│                                                                   │
└──────────────┬───────────────────────────────────────────────────┘
               │
               ▼
┌──────────────────────────────────────────────────────────────────┐
│                        DATA LAYER                                 │
├──────────────────────────────────────────────────────────────────┤
│                                                                   │
│  ┌──────────────┐  ┌──────────────┐  ┌────────────────┐         │
│  │  PostgreSQL  │  │    Redis     │  │  File Storage  │         │
│  │   Database   │  │    Cache     │  │   (S3/GCS)     │         │
│  └──────────────┘  └──────────────┘  └────────────────┘         │
│                                                                   │
└──────────────────────────────────────────────────────────────────┘
               │
               ▼
┌──────────────────────────────────────────────────────────────────┐
│                    EXTERNAL INTEGRATIONS                          │
├──────────────────────────────────────────────────────────────────┤
│  - Email Service (SendGrid/SES)                                   │
│  - SMS Service (Twilio)                                           │
│  - Calendar (Google Calendar/Calendly)                            │
│  - Payment Gateway (if needed)                                    │
│  - Analytics (Google Analytics, Mixpanel)                         │
└──────────────────────────────────────────────────────────────────┘
```

---

## 3. DATABASE SCHEMA

### 3.1 Users Table
```sql
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255), -- for admin users
    full_name VARCHAR(255),
    phone VARCHAR(20),
    company VARCHAR(255),
    role VARCHAR(50) DEFAULT 'customer', -- customer, admin, energy_desk
    is_verified BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_login TIMESTAMP,
    status VARCHAR(50) DEFAULT 'active' -- active, inactive, blocked
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);
```

### 3.2 Assessments Table (Main Form Submissions)
```sql
CREATE TABLE assessments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id),
    
    -- Contact Info (from lead capture)
    contact_name VARCHAR(255),
    contact_email VARCHAR(255),
    contact_phone VARCHAR(20),
    company_name VARCHAR(255),
    
    -- Location & Connection Details
    state VARCHAR(100) NOT NULL,
    discom VARCHAR(255) NOT NULL,
    consumer_number VARCHAR(100),
    site_name VARCHAR(255),
    site_address TEXT,
    city VARCHAR(100),
    
    -- Technical Details
    connection_type VARCHAR(20), -- LT, HT
    contract_demand_kw DECIMAL(10, 2),
    connected_load_kw DECIMAL(10, 2),
    avg_monthly_units INTEGER,
    num_chargers INTEGER,
    
    -- Current Tariff Info
    current_tariff_rate DECIMAL(10, 4),
    current_monthly_bill DECIMAL(12, 2),
    
    -- Calculated Results
    projected_tariff_rate DECIMAL(10, 4),
    estimated_monthly_savings DECIMAL(12, 2),
    savings_percentage DECIMAL(5, 2),
    payback_period_months INTEGER,
    
    -- Status Tracking
    status VARCHAR(50) DEFAULT 'draft', -- draft, submitted, processing, report_ready, contacted, qualified, converted, rejected
    stage VARCHAR(50) DEFAULT 'assessment', -- assessment, feasibility, proposal, negotiation, contract, implementation
    
    -- Assignment
    assigned_to UUID REFERENCES users(id), -- energy desk member
    
    -- Timestamps
    submitted_at TIMESTAMP,
    report_generated_at TIMESTAMP,
    last_contacted_at TIMESTAMP,
    converted_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Metadata
    source VARCHAR(100), -- website, referral, partner
    utm_source VARCHAR(255),
    utm_medium VARCHAR(255),
    utm_campaign VARCHAR(255),
    notes TEXT
);

CREATE INDEX idx_assessments_status ON assessments(status);
CREATE INDEX idx_assessments_stage ON assessments(stage);
CREATE INDEX idx_assessments_user_id ON assessments(user_id);
CREATE INDEX idx_assessments_created_at ON assessments(created_at);
CREATE INDEX idx_assessments_assigned_to ON assessments(assigned_to);
```

### 3.3 Uploaded Files Table
```sql
CREATE TABLE uploaded_files (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    assessment_id UUID REFERENCES assessments(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id),
    
    file_name VARCHAR(255) NOT NULL,
    file_type VARCHAR(100), -- pdf, jpg, png
    file_size_kb INTEGER,
    file_url TEXT NOT NULL, -- S3/GCS URL
    storage_path TEXT,
    
    -- File Classification
    document_type VARCHAR(100), -- electricity_bill, load_certificate, consent_letter, etc.
    
    -- Processing Status
    is_processed BOOLEAN DEFAULT FALSE,
    processing_status VARCHAR(50), -- pending, processing, completed, failed
    extracted_data JSONB, -- store OCR/parsed data
    
    uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    processed_at TIMESTAMP
);

CREATE INDEX idx_files_assessment_id ON uploaded_files(assessment_id);
CREATE INDEX idx_files_document_type ON uploaded_files(document_type);
```

### 3.4 Reports Table
```sql
CREATE TABLE reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    assessment_id UUID REFERENCES assessments(id) ON DELETE CASCADE,
    
    report_type VARCHAR(100), -- savings_assessment, feasibility, detailed_proposal
    report_version INTEGER DEFAULT 1,
    
    -- Report Data (JSON structure)
    report_data JSONB, -- contains all calculated values, charts data, etc.
    
    -- File References
    pdf_url TEXT, -- generated PDF report
    excel_url TEXT, -- detailed calculations
    
    -- Status
    is_locked BOOLEAN DEFAULT FALSE, -- prevent editing
    generated_by UUID REFERENCES users(id),
    
    generated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    downloaded_at TIMESTAMP,
    download_count INTEGER DEFAULT 0
);

CREATE INDEX idx_reports_assessment_id ON reports(assessment_id);
```

### 3.5 Activity Log Table
```sql
CREATE TABLE activity_log (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    assessment_id UUID REFERENCES assessments(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id),
    
    activity_type VARCHAR(100), -- form_submitted, file_uploaded, report_generated, 
                                 -- status_changed, email_sent, call_scheduled, etc.
    description TEXT,
    metadata JSONB, -- additional context
    
    ip_address VARCHAR(45),
    user_agent TEXT,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_activity_log_assessment_id ON activity_log(assessment_id);
CREATE INDEX idx_activity_log_created_at ON activity_log(created_at);
```

### 3.6 Communication Log Table
```sql
CREATE TABLE communication_log (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    assessment_id UUID REFERENCES assessments(id) ON DELETE CASCADE,
    
    communication_type VARCHAR(50), -- email, call, sms, meeting
    direction VARCHAR(20), -- inbound, outbound
    
    subject VARCHAR(500),
    body TEXT,
    
    sent_by UUID REFERENCES users(id),
    sent_to VARCHAR(255), -- email or phone
    
    status VARCHAR(50), -- sent, delivered, failed, opened, clicked
    
    -- Email tracking
    email_opened_at TIMESTAMP,
    email_clicked_at TIMESTAMP,
    
    sent_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    metadata JSONB
);

CREATE INDEX idx_comm_log_assessment_id ON communication_log(assessment_id);
```

### 3.7 Contracts Table
```sql
CREATE TABLE contracts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    assessment_id UUID REFERENCES assessments(id),
    
    contract_number VARCHAR(100) UNIQUE,
    contract_type VARCHAR(100), -- open_access, captive, group_captive
    
    start_date DATE,
    end_date DATE,
    duration_years INTEGER,
    
    contracted_capacity_kw DECIMAL(10, 2),
    contracted_rate DECIMAL(10, 4),
    
    status VARCHAR(50), -- draft, active, expired, terminated
    
    signed_on DATE,
    contract_pdf_url TEXT,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_contracts_assessment_id ON contracts(assessment_id);
CREATE INDEX idx_contracts_status ON contracts(status);
```

### 3.8 Site Configuration Table (for dropdowns)
```sql
CREATE TABLE site_configuration (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    config_type VARCHAR(100), -- state, discom, tariff_category
    config_key VARCHAR(255),
    config_value TEXT,
    parent_key VARCHAR(255), -- for hierarchical data (discom under state)
    display_order INTEGER,
    is_active BOOLEAN DEFAULT TRUE,
    metadata JSONB,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_config_type ON site_configuration(config_type);
CREATE INDEX idx_config_parent ON site_configuration(parent_key);

-- Example data
INSERT INTO site_configuration (config_type, config_key, config_value) VALUES
('state', 'MH', 'Maharashtra'),
('state', 'KA', 'Karnataka'),
('state', 'TN', 'Tamil Nadu'),
('discom', 'MSEDCL', 'Maharashtra State Electricity Distribution Co. Ltd.', 'MH'),
('discom', 'BESCOM', 'Bangalore Electricity Supply Company', 'KA'),
('discom', 'TANGEDCO', 'Tamil Nadu Generation and Distribution Corporation', 'TN');
```

### 3.9 Notifications Table
```sql
CREATE TABLE notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id),
    assessment_id UUID REFERENCES assessments(id),
    
    notification_type VARCHAR(100), -- new_lead, status_change, report_ready, etc.
    title VARCHAR(255),
    message TEXT,
    
    is_read BOOLEAN DEFAULT FALSE,
    read_at TIMESTAMP,
    
    action_url TEXT,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_notifications_user_id ON notifications(user_id);
CREATE INDEX idx_notifications_is_read ON notifications(is_read);
```

---

## 4. API STRUCTURE

### 4.1 Public API Endpoints (No Auth Required)

#### Assessment APIs
```
POST   /api/public/assessment/start
       Body: { state, discom, consumerNumber, billFile }
       Response: { assessmentId, uploadUrl }

POST   /api/public/assessment/site-details
       Body: { assessmentId, siteName, address, connectionType, etc. }
       Response: { success, message }

GET    /api/public/assessment/:id/preview
       Response: { currentRate, projectedSavings, nextSteps }

POST   /api/public/assessment/:id/unlock-report
       Body: { name, email, phone, company }
       Response: { reportUrl, assessmentId }

POST   /api/public/contact
       Body: { name, email, phone, message }
       Response: { success, ticketId }

GET    /api/public/config/:type
       Params: type = states | discoms
       Response: [ { key, value, metadata } ]
```

#### File Upload
```
POST   /api/public/upload/bill
       Headers: Content-Type: multipart/form-data
       Body: FormData with file
       Response: { fileId, fileUrl, uploadedAt }
```

### 4.2 Authenticated Customer APIs

```
POST   /api/auth/login
       Body: { email, password }
       Response: { token, user }

POST   /api/auth/register
       Body: { email, password, fullName, phone }
       Response: { token, user }

GET    /api/customer/assessments
       Response: [ { id, siteName, status, createdAt } ]

GET    /api/customer/assessments/:id
       Response: { fullAssessmentDetails }

GET    /api/customer/reports/:assessmentId
       Response: { reportUrl, generatedAt }

POST   /api/customer/book-call
       Body: { assessmentId, preferredDate, preferredTime }
       Response: { calendarEventId }
```

### 4.3 Admin/Energy Desk APIs

#### Lead Management
```
GET    /api/admin/leads
       Query: status, stage, fromDate, toDate, assignedTo, page, limit
       Response: { leads: [], totalCount, page, totalPages }

GET    /api/admin/leads/:id
       Response: { fullLeadDetails, timeline, files, communications }

PUT    /api/admin/leads/:id/status
       Body: { status, notes }
       Response: { success, updatedLead }

PUT    /api/admin/leads/:id/assign
       Body: { assignedTo }
       Response: { success }

POST   /api/admin/leads/:id/notes
       Body: { note }
       Response: { success, noteId }
```

#### Report Generation
```
POST   /api/admin/reports/generate
       Body: { assessmentId, reportType }
       Response: { reportId, processingStatus }

GET    /api/admin/reports/:reportId/status
       Response: { status, progress, url }
```

#### Analytics
```
GET    /api/admin/analytics/overview
       Response: { 
         totalLeads, 
         conversionRate, 
         avgSavings,
         leadsBy Status,
         monthlyTrends 
       }

GET    /api/admin/analytics/pipeline
       Response: { stageWiseCount, avgTimeInStage }

GET    /api/admin/analytics/exports
       Query: fromDate, toDate, format (csv|excel)
       Response: File download
```

#### User Management
```
GET    /api/admin/users
       Response: [ { id, email, role, status } ]

POST   /api/admin/users
       Body: { email, role, fullName }
       Response: { userId, temporaryPassword }

PUT    /api/admin/users/:id
       Body: { role, status }
       Response: { success }

DELETE /api/admin/users/:id
       Response: { success }
```

#### Communication
```
POST   /api/admin/communication/email
       Body: { assessmentId, template, customMessage }
       Response: { emailSent, emailId }

GET    /api/admin/communication/:assessmentId/history
       Response: [ { type, subject, sentAt, status } ]
```

---

## 5. APPLICATION SERVICES (Business Logic Layer)

### 5.1 Assessment Service
```javascript
class AssessmentService {
  async createAssessment(data) {
    // Create assessment record
    // Upload bill file
    // Trigger processing
  }
  
  async updateSiteDetails(assessmentId, details) {
    // Validate and update
    // Trigger calculations
  }
  
  async calculateSavings(assessmentId) {
    // Parse bill data
    // Apply tariff logic
    // Calculate projections
    // Store results
  }
  
  async qualifyLead(assessmentId) {
    // Check eligibility criteria
    // Update status
    // Notify energy desk
  }
}
```

### 5.2 File Processing Service
```javascript
class FileProcessingService {
  async uploadFile(file, assessmentId) {
    // Validate file type and size
    // Upload to S3/GCS
    // Create file record
    // Return URL
  }
  
  async processBill(fileId) {
    // Extract text from PDF (using pdf-parse)
    // Parse bill details (consumer number, units, charges)
    // Store extracted data
    // Update assessment with parsed data
  }
  
  async generateSignedUrl(fileId, expiryMinutes = 60) {
    // Generate temporary download URL
  }
}
```

### 5.3 Report Generation Service
```javascript
class ReportGenerationService {
  async generateSavingsReport(assessmentId) {
    // Fetch assessment data
    // Calculate detailed projections
    // Generate PDF using puppeteer or pdfkit
    // Upload to storage
    // Create report record
    // Send notification
  }
  
  async getReportTemplate(reportType) {
    // Return HTML template
  }
}
```

### 5.4 Email Service
```javascript
class EmailService {
  async sendAssessmentConfirmation(email, assessmentId) { }
  async sendReportReady(email, reportUrl) { }
  async sendFollowUp(email, leadData) { }
  async sendCustomEmail(to, subject, body, attachments) { }
  
  async trackEmailOpens(emailId) { }
  async trackEmailClicks(emailId, linkId) { }
}
```

### 5.5 Calculation Engine Service
```javascript
class CalculationEngineService {
  async calculateCurrentRate(billData) {
    // Parse charges (energy, demand, FAC, etc.)
    // Calculate effective ₹/kWh
  }
  
  async projectRenewableRate(state, discom, loadKW) {
    // Fetch renewable tariffs
    // Calculate transmission charges
    // Add banking/wheeling charges
    // Return projected rate
  }
  
  async calculateSavings(current, projected, monthlyUnits) {
    // Calculate absolute and percentage savings
    // Project over 8 years
    // Consider escalation
  }
}
```

---

## 6. ADMIN DASHBOARD FEATURES

### 6.1 Dashboard Layout
```
┌────────────────────────────────────────────────────────────┐
│  SIDEBAR                    MAIN CONTENT AREA              │
│  ┌──────────────┐          ┌──────────────────────────┐  │
│  │ Dashboard    │          │  KPI Cards               │  │
│  │ Leads        │          │  ├─ Total Leads          │  │
│  │ Reports      │          │  ├─ Conversion Rate      │  │
│  │ Analytics    │          │  ├─ Avg Savings          │  │
│  │ Users        │          │  └─ Revenue Pipeline     │  │
│  │ Settings     │          │                          │  │
│  │ Log Out      │          │  Lead Funnel Chart       │  │
│  └──────────────┘          │                          │  │
│                            │  Recent Activities       │  │
│                            │                          │  │
│                            └──────────────────────────┘  │
└────────────────────────────────────────────────────────────┘
```

### 6.2 Lead Management Interface

**Lead List View:**
- Table with columns: Name, Company, State, Status, Stage, Assigned To, Created Date, Actions
- Filters: Status, Stage, Date Range, Assigned To
- Bulk Actions: Assign, Change Status, Export
- Search: By name, company, consumer number

**Lead Detail View:**
```
┌─────────────────────────────────────────────────────────────┐
│ Lead Details                              [Edit] [Convert]  │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│ CONTACT INFO          │ SITE DETAILS       │ ASSESSMENT     │
│ Name: ABC Company     │ State: Maharashtra │ Current: ₹6.8  │
│ Email: abc@email.com  │ DISCOM: MSEDCL     │ Projected: ₹5.2│
│ Phone: +91-9876543210 │ Type: HT           │ Savings: 23.5% │
│                                                              │
├─────────────────────────────────────────────────────────────┤
│ TIMELINE                                                     │
│ ● Form Submitted        - 2 days ago                        │
│ ● Bill Uploaded         - 2 days ago                        │
│ ● Report Generated      - 1 day ago                         │
│ ● Email Sent            - 1 day ago (Opened)                │
│ ● Status: Contacted     - 6 hours ago                       │
│                                                              │
├─────────────────────────────────────────────────────────────┤
│ FILES                                                        │
│ 📄 electricity_bill.pdf        [View] [Download]            │
│ 📊 savings_report.pdf          [View] [Download]            │
│                                                              │
├─────────────────────────────────────────────────────────────┤
│ NOTES & COMMUNICATION                                        │
│ [Add Note]  [Send Email]  [Schedule Call]                   │
│                                                              │
│ Note by Admin - 6 hours ago:                                │
│ "Called customer, interested in 5MW setup..."               │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

### 6.3 Analytics Dashboard

**Metrics to Track:**
1. Lead Volume
   - Total leads by source
   - Daily/Weekly/Monthly trends
   
2. Conversion Funnel
   - Form Started → Submitted → Qualified → Contacted → Converted
   
3. Revenue Pipeline
   - Potential savings value
   - Projected contract value
   
4. Performance Metrics
   - Avg time to first contact
   - Avg conversion time
   - Lead quality score
   
5. Geographic Distribution
   - Leads by state
   - Leads by DISCOM

**Charts:**
- Line chart: Leads over time
- Funnel chart: Conversion pipeline
- Pie chart: Leads by status
- Bar chart: Leads by energy desk member
- Heatmap: Geographic distribution

---

## 7. SECURITY & AUTHENTICATION

### 7.1 Authentication Flow
```
User Registration/Login
  ↓
JWT Token Generated (expires in 24 hours)
  ↓
Token stored in HTTP-only cookie OR localStorage
  ↓
Each API request includes token in Authorization header
  ↓
Middleware validates token
  ↓
Request processed OR 401 Unauthorized
```

### 7.2 Authorization (Role-Based Access Control)
```javascript
const permissions = {
  customer: ['read:own_assessments', 'create:assessment', 'read:own_reports'],
  energy_desk: ['read:all_assessments', 'update:assessments', 'create:reports'],
  admin: ['*'] // all permissions
};
```

### 7.3 Security Best Practices
- Password hashing: bcrypt with salt rounds = 10
- SQL Injection prevention: Parameterized queries
- XSS prevention: Input sanitization, output encoding
- CSRF protection: CSRF tokens
- Rate limiting: 100 requests per 15 minutes per IP
- File upload validation: Type, size, virus scanning
- HTTPS only in production
- Environment variables for sensitive data
- Regular security audits

---

## 8. FILE STORAGE STRATEGY

### 8.1 File Organization
```
/acs-energy-files/
  /bills/
    /{assessmentId}/
      /original_bill.pdf
      /processed_bill.pdf
  /reports/
    /{assessmentId}/
      /savings_report_v1.pdf
      /savings_report_v2.pdf
  /contracts/
    /{contractId}/
      /signed_contract.pdf
  /temp/
    /{sessionId}/
      /temp_upload.pdf (auto-deleted after 24 hours)
```

### 8.2 File Access Control
- Pre-signed URLs with expiration (1 hour for downloads)
- User can only access their own files
- Admin can access all files
- Audit log for file access

---

## 9. WORKFLOW AUTOMATION

### 9.1 Automated Triggers

**When assessment is submitted:**
1. Send confirmation email to customer
2. Create notification for energy desk
3. Start bill processing job
4. Update activity log

**When report is generated:**
1. Send email with report link
2. Update assessment status
3. Schedule follow-up task (after 2 days)
4. Log activity

**When lead is qualified:**
1. Assign to energy desk member (round-robin)
2. Send internal notification
3. Create calendar reminder for follow-up
4. Update pipeline metrics

**When lead is converted:**
1. Create contract record
2. Send celebration email
3. Update analytics
4. Archive assessment

---

## 10. DEPLOYMENT ARCHITECTURE

### 10.1 Recommended Setup (Cloud-Based)

**Option A: Vercel + Supabase (Easiest)**
- Frontend & API: Vercel (Next.js)
- Database: Supabase (PostgreSQL)
- File Storage: Supabase Storage
- Auth: Supabase Auth
- Emails: Resend or SendGrid

**Option B: AWS (Scalable)**
- Frontend: AWS Amplify / S3 + CloudFront
- Backend: AWS Lambda + API Gateway OR EC2
- Database: AWS RDS (PostgreSQL)
- File Storage: AWS S3
- Auth: AWS Cognito
- Emails: AWS SES

**Option C: Self-Hosted**
- Server: Ubuntu 22.04 LTS
- Web Server: Nginx
- Application: PM2 (Node.js process manager)
- Database: PostgreSQL 15
- File Storage: Local disk or MinIO (S3-compatible)

### 10.2 Environment Configuration
```env
# Database
DATABASE_URL=postgresql://user:password@localhost:5432/acs_energy

# File Storage
AWS_ACCESS_KEY_ID=your_key
AWS_SECRET_ACCESS_KEY=your_secret
AWS_BUCKET_NAME=acs-energy-files
AWS_REGION=ap-south-1

# Authentication
JWT_SECRET=your_super_secret_key
JWT_EXPIRY=24h

# Email
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=noreply@acsenergy.com
SMTP_PASS=your_password

# Application
NODE_ENV=production
PORT=3000
FRONTEND_URL=https://acsenergy.com
ADMIN_URL=https://admin.acsenergy.com

# Third-party
GOOGLE_CALENDAR_API_KEY=your_key
ANALYTICS_ID=UA-XXXXXXXXX
```

---

## 11. MONITORING & LOGGING

### 11.1 Application Monitoring
- **Error Tracking:** Sentry
- **Performance:** New Relic / DataDog
- **Uptime:** UptimeRobot
- **Analytics:** Google Analytics + Mixpanel

### 11.2 Logging Strategy
```javascript
// Log levels: ERROR, WARN, INFO, DEBUG
logger.info('Assessment created', { assessmentId, userId });
logger.error('File upload failed', { error, fileId });
logger.warn('Rate limit exceeded', { ip, endpoint });
```

### 11.3 Key Metrics to Track
- API response times
- Database query performance
- File upload success rate
- Conversion funnel drop-offs
- Error rates by endpoint
- User engagement metrics

---

## 12. BACKUP & DISASTER RECOVERY

### 12.1 Database Backups
- **Frequency:** Daily automated backups
- **Retention:** 30 days
- **Storage:** Separate region/cloud provider
- **Testing:** Monthly restore testing

### 12.2 File Backups
- **Strategy:** Versioning enabled on S3
- **Replication:** Cross-region replication
- **Retention:** 90 days

---

## 13. DEVELOPMENT ROADMAP

### Phase 1: MVP (4-6 weeks)
- [ ] Database setup
- [ ] Basic frontend (landing + assessment flow)
- [ ] File upload functionality
- [ ] Basic calculations
- [ ] Email notifications
- [ ] Admin login & lead list

### Phase 2: Enhanced Features (4-6 weeks)
- [ ] Advanced admin dashboard
- [ ] Analytics & reporting
- [ ] Report generation (PDF)
- [ ] Calendar integration
- [ ] Automated workflows
- [ ] Communication log

### Phase 3: Scale & Optimize (4-6 weeks)
- [ ] Performance optimization
- [ ] Advanced search & filters
- [ ] Multi-language support
- [ ] Mobile app (optional)
- [ ] Integration with CRM
- [ ] Advanced analytics

---

## 14. CODE STRUCTURE (Recommended)

```
acs-energy-platform/
├── frontend/
│   ├── app/                  # Next.js App Router
│   │   ├── (public)/
│   │   │   ├── page.tsx     # Home page
│   │   │   ├── how-it-works/
│   │   │   ├── faq/
│   │   │   └── contact/
│   │   ├── assessment/
│   │   │   ├── page.tsx     # Assessment flow
│   │   │   └── [id]/
│   │   ├── admin/
│   │   │   ├── dashboard/
│   │   │   ├── leads/
│   │   │   ├── analytics/
│   │   │   └── settings/
│   │   └── api/             # API routes
│   │       ├── public/
│   │       ├── auth/
│   │       ├── customer/
│   │       └── admin/
│   ├── components/
│   │   ├── ui/              # Reusable UI components
│   │   ├── forms/
│   │   ├── charts/
│   │   └── layout/
│   ├── lib/
│   │   ├── db.ts            # Database connection
│   │   ├── auth.ts
│   │   └── utils.ts
│   └── public/
│
├── backend/ (if separate from Next.js)
│   ├── src/
│   │   ├── controllers/
│   │   ├── services/
│   │   ├── models/
│   │   ├── middleware/
│   │   ├── routes/
│   │   └── utils/
│   ├── config/
│   └── tests/
│
├── database/
│   ├── migrations/
│   ├── seeds/
│   └── schema.sql
│
├── scripts/
│   ├── seed-data.js
│   └── backup.sh
│
└── docs/
    ├── API.md
    ├── DATABASE.md
    └── DEPLOYMENT.md
```

---

## 15. IMMEDIATE NEXT STEPS FOR DEVELOPER

1. **Set up development environment**
   - Install Node.js 18+, PostgreSQL 15+
   - Create GitHub repository
   - Set up project with Next.js

2. **Initialize database**
   - Run schema creation scripts
   - Insert initial configuration data (states, DISCOMs)

3. **Build MVP features in this order:**
   - Landing page
   - Assessment form (steps 1-2)
   - File upload
   - Basic admin login
   - Admin lead list view

4. **Testing checklist:**
   - Form validation
   - File upload (size limits, type validation)
   - Database connections
   - Email sending
   - Authentication flow

---

## 16. COST ESTIMATION (Monthly)

**For 1000 assessments/month:**

| Service | Provider | Estimated Cost |
|---------|----------|----------------|
| Hosting | Vercel Pro | $20 |
| Database | Supabase Pro | $25 |
| File Storage (50GB) | S3 | $1-2 |
| Email (5000/month) | SendGrid | $20 |
| Monitoring | Sentry | Free tier |
| Domain | - | $15/year |

**Total: ~$65-70/month** (scales with usage)

---

This architecture is designed to be:
✅ Scalable (can handle 10,000+ leads/month)
✅ Secure (industry-standard practices)
✅ Maintainable (clean code structure)
✅ Cost-effective (pay as you grow)
✅ Developer-friendly (modern tech stack)
