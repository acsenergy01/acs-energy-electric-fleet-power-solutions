# ACS Energy Platform - Developer Quick Start Guide

## 🚀 Getting Started in 30 Minutes

This guide will help you set up the ACS Energy web application from scratch.

---

## Prerequisites

Before you begin, ensure you have:

- [ ] Node.js 18+ installed
- [ ] PostgreSQL 15+ installed and running
- [ ] Git installed
- [ ] Code editor (VS Code recommended)
- [ ] AWS account (for S3 file storage) OR use local storage initially
- [ ] Email service account (SendGrid/Gmail SMTP)

---

## Step 1: Project Setup (5 minutes)

### 1.1 Create Next.js Project
```bash
# Create new Next.js app with TypeScript
npx create-next-app@latest acs-energy-platform --typescript --tailwind --app --eslint

cd acs-energy-platform
```

### 1.2 Install Dependencies
```bash
# Core dependencies
npm install pg bcryptjs jsonwebtoken

# File handling
npm install @aws-sdk/client-s3 multer

# Email
npm install nodemailer

# Validation
npm install zod

# PDF generation
npm install puppeteer

# Dev dependencies
npm install -D @types/bcryptjs @types/jsonwebtoken @types/nodemailer @types/multer
```

### 1.3 Set Up Environment Variables
Create `.env.local` file in root:

```env
# Database
DATABASE_URL=postgresql://username:password@localhost:5432/acs_energy

# Application
NODE_ENV=development
NEXT_PUBLIC_APP_URL=http://localhost:3000

# Authentication
JWT_SECRET=your-super-secret-key-change-this-in-production
JWT_EXPIRY=24h

# AWS S3 (optional - skip if using local storage initially)
AWS_ACCESS_KEY_ID=your_access_key
AWS_SECRET_ACCESS_KEY=your_secret_key
AWS_REGION=ap-south-1
AWS_BUCKET_NAME=acs-energy-files

# Email (use Gmail SMTP for testing)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password

# Optional: Analytics
NEXT_PUBLIC_GA_ID=UA-XXXXXXXXX
```

---

## Step 2: Database Setup (10 minutes)

### 2.1 Create Database
```bash
# Login to PostgreSQL
psql -U postgres

# Create database
CREATE DATABASE acs_energy;

# Exit psql
\q
```

### 2.2 Run Schema Creation
```bash
# Run the schema file provided
psql -U postgres -d acs_energy -f database_schema.sql
```

### 2.3 Verify Database
```bash
psql -U postgres -d acs_energy

# List tables
\dt

# You should see: users, assessments, uploaded_files, reports, etc.

# Check admin user
SELECT email, role FROM users;

# Exit
\q
```

---

## Step 3: Project Structure (5 minutes)

Create the following folder structure:

```
acs-energy-platform/
├── app/
│   ├── (public)/
│   │   ├── page.tsx              # Home page
│   │   ├── how-it-works/
│   │   │   └── page.tsx
│   │   ├── faq/
│   │   │   └── page.tsx
│   │   └── contact/
│   │       └── page.tsx
│   ├── assessment/
│   │   ├── page.tsx              # Assessment flow
│   │   └── [id]/
│   │       └── page.tsx
│   ├── admin/
│   │   ├── layout.tsx
│   │   ├── dashboard/
│   │   │   └── page.tsx
│   │   ├── leads/
│   │   │   ├── page.tsx
│   │   │   └── [id]/
│   │   │       └── page.tsx
│   │   └── analytics/
│   │       └── page.tsx
│   └── api/
│       ├── public/
│       │   └── assessment/
│       │       ├── start/
│       │       │   └── route.ts
│       │       └── site-details/
│       │           └── route.ts
│       ├── auth/
│       │   ├── login/
│       │   │   └── route.ts
│       │   └── register/
│       │       └── route.ts
│       └── admin/
│           ├── leads/
│           │   └── route.ts
│           └── analytics/
│               └── route.ts
├── components/
│   ├── ui/                       # shadcn/ui components
│   ├── forms/
│   │   ├── AssessmentForm.tsx
│   │   └── SiteDetailsForm.tsx
│   ├── admin/
│   │   ├── LeadTable.tsx
│   │   └── Analytics.tsx
│   └── layout/
│       ├── Header.tsx
│       └── Footer.tsx
├── lib/
│   ├── db.ts                     # Database connection
│   ├── auth.ts                   # Authentication helpers
│   ├── email.ts                  # Email service
│   ├── file-storage.ts           # File upload/download
│   ├── calculations.ts           # Savings calculations
│   └── utils.ts                  # General utilities
└── public/
    ├── images/
    └── logo.svg
```

---

## Step 4: Core Files Implementation (10 minutes)

### 4.1 Database Connection (`lib/db.ts`)

```typescript
import { Pool } from 'pg';

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});

export const db = {
  query: (text: string, params?: any[]) => pool.query(text, params),
};

// Test connection
pool.on('connect', () => {
  console.log('✅ Database connected');
});

pool.on('error', (err) => {
  console.error('❌ Database connection error:', err);
});
```

### 4.2 Authentication Helper (`lib/auth.ts`)

```typescript
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { NextRequest } from 'next/server';
import { db } from './db';

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export async function comparePassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export function generateToken(payload: any): string {
  return jwt.sign(payload, process.env.JWT_SECRET!, {
    expiresIn: process.env.JWT_EXPIRY || '24h'
  });
}

export function verifyToken(token: string): any {
  try {
    return jwt.verify(token, process.env.JWT_SECRET!);
  } catch {
    return null;
  }
}

export async function verifyAuth(request: NextRequest) {
  const token = request.headers.get('authorization')?.replace('Bearer ', '') ||
                request.cookies.get('token')?.value;
  
  if (!token) return null;
  
  const decoded = verifyToken(token);
  if (!decoded) return null;
  
  // Get user from database
  const result = await db.query(
    'SELECT id, email, full_name, role FROM users WHERE id = $1 AND is_active = TRUE',
    [decoded.userId]
  );
  
  return result.rows[0] || null;
}
```

### 4.3 Simple File Storage (`lib/file-storage.ts`)

For local development (before S3):

```typescript
import { writeFile, mkdir } from 'fs/promises';
import path from 'path';

export async function uploadFileLocally(
  file: File,
  options: { folder: string; fileName: string }
) {
  const uploadDir = path.join(process.cwd(), 'public', 'uploads', options.folder);
  
  // Create directory if it doesn't exist
  await mkdir(uploadDir, { recursive: true });
  
  const filePath = path.join(uploadDir, options.fileName);
  const buffer = Buffer.from(await file.arrayBuffer());
  
  await writeFile(filePath, buffer);
  
  return {
    url: `/uploads/${options.folder}/${options.fileName}`,
    path: filePath
  };
}

export function validateFile(
  file: File,
  options: { maxSize: number; allowedTypes: string[] }
): { valid: boolean; error?: string } {
  if (file.size > options.maxSize) {
    return {
      valid: false,
      error: `File size exceeds ${options.maxSize / 1024 / 1024}MB limit`
    };
  }
  
  if (!options.allowedTypes.includes(file.type)) {
    return {
      valid: false,
      error: 'Invalid file type. Only PDF, JPG, PNG allowed'
    };
  }
  
  return { valid: true };
}
```

---

## Step 5: Build Your First Page (5 minutes)

### 5.1 Home Page (`app/(public)/page.tsx`)

```typescript
export default function HomePage() {
  return (
    <main className="min-h-screen">
      {/* Hero Section */}
      <section className="container mx-auto px-4 py-20">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-5xl font-bold mb-6">
            Cheaper, cleaner power for electric fleets — without upfront cost.
          </h1>
          <p className="text-xl text-gray-600 mb-8">
            Upload your electricity bill and get a savings plan for structured 
            renewable power contracts (up to 8 years), managed end-to-end by our energy desk.
          </p>
          <div className="flex gap-4 justify-center">
            <a 
              href="/assessment" 
              className="bg-blue-600 text-white px-8 py-3 rounded-lg hover:bg-blue-700"
            >
              Start Assessment
            </a>
            <a 
              href="/contact" 
              className="border border-blue-600 text-blue-600 px-8 py-3 rounded-lg hover:bg-blue-50"
            >
              Talk to Energy Desk
            </a>
          </div>
        </div>
      </section>

      {/* Value Props */}
      <section className="bg-gray-50 py-16">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-white p-6 rounded-lg shadow">
              <h3 className="text-xl font-bold mb-3">8-Year Structured Contracts</h3>
              <p className="text-gray-600">
                Predictable pricing, long-term savings visibility.
              </p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow">
              <h3 className="text-xl font-bold mb-3">No Upfront Cost</h3>
              <p className="text-gray-600">
                We structure supply and operations; you keep capex free.
              </p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow">
              <h3 className="text-xl font-bold mb-3">AI + Human Energy Desk</h3>
              <p className="text-gray-600">
                Automated tariff modeling backed by real regulatory execution.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold mb-6">
            Know your savings before you commit
          </h2>
          <a 
            href="/assessment" 
            className="bg-blue-600 text-white px-8 py-3 rounded-lg hover:bg-blue-700 inline-block"
          >
            Upload Bill & Start
          </a>
        </div>
      </section>
    </main>
  );
}
```

---

## Step 6: Test Your Setup

### 6.1 Start Development Server
```bash
npm run dev
```

Visit: http://localhost:3000

### 6.2 Test Database Connection
Create a test API route: `app/api/test/route.ts`

```typescript
import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET() {
  try {
    const result = await db.query('SELECT NOW()');
    return NextResponse.json({ 
      success: true, 
      time: result.rows[0].now 
    });
  } catch (error) {
    return NextResponse.json({ 
      success: false, 
      error: 'Database connection failed' 
    }, { status: 500 });
  }
}
```

Visit: http://localhost:3000/api/test

---

## Step 7: Implement Core Features (Priority Order)

### Phase 1 - MVP (Week 1-2)
1. ✅ Database setup - DONE
2. 🔨 Landing page
3. 🔨 Assessment form (upload bill + basic details)
4. 🔨 File upload functionality
5. 🔨 Admin login
6. 🔨 Admin lead list view

### Phase 2 - Essential Features (Week 3-4)
1. Complete assessment flow
2. Basic calculations
3. Email notifications
4. Lead detail page
5. Status updates

### Phase 3 - Advanced (Week 5-8)
1. Report generation (PDF)
2. Analytics dashboard
3. Communication tracking
4. Advanced filters
5. Automated workflows

---

## Step 8: UI Components (Using shadcn/ui)

### Install shadcn/ui
```bash
npx shadcn-ui@latest init

# Add components
npx shadcn-ui@latest add button
npx shadcn-ui@latest add input
npx shadcn-ui@latest add card
npx shadcn-ui@latest add table
npx shadcn-ui@latest add dialog
npx shadcn-ui@latest add select
npx shadcn-ui@latest add badge
```

---

## Step 9: Security Checklist

Before going to production:

- [ ] Change default admin password
- [ ] Use strong JWT_SECRET (generate with: `openssl rand -base64 32`)
- [ ] Enable HTTPS only
- [ ] Set up CORS properly
- [ ] Implement rate limiting
- [ ] Add input validation on all forms
- [ ] Sanitize user inputs
- [ ] Use parameterized queries (already done in examples)
- [ ] Set up environment-specific configs
- [ ] Enable database backups
- [ ] Add error monitoring (Sentry)

---

## Step 10: Deployment

### Option A: Vercel (Easiest)
```bash
# Install Vercel CLI
npm i -g vercel

# Login
vercel login

# Deploy
vercel
```

Add environment variables in Vercel dashboard.

### Option B: Docker
Create `Dockerfile`:

```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

EXPOSE 3000

CMD ["npm", "start"]
```

```bash
docker build -t acs-energy-platform .
docker run -p 3000:3000 acs-energy-platform
```

---

## Troubleshooting

### Database Connection Error
```bash
# Check PostgreSQL is running
sudo service postgresql status

# Restart if needed
sudo service postgresql restart

# Verify connection string in .env.local
```

### Port Already in Use
```bash
# Kill process on port 3000
lsof -ti:3000 | xargs kill -9

# Or use different port
PORT=3001 npm run dev
```

### File Upload Not Working
- Check file permissions on `public/uploads/` folder
- Ensure max file size is configured
- Check MIME type validation

---

## Resources

- **Next.js Documentation**: https://nextjs.org/docs
- **PostgreSQL Docs**: https://www.postgresql.org/docs/
- **shadcn/ui Components**: https://ui.shadcn.com/
- **Tailwind CSS**: https://tailwindcss.com/docs

---

## Support

For questions or issues:
1. Check the documentation files provided
2. Review the sample code in `sample_api_routes.ts`
3. Refer to the system architecture in `acs_energy_system_architecture.md`

---

## Next Steps After MVP

1. Set up CI/CD pipeline
2. Add automated testing
3. Implement advanced analytics
4. Create mobile app
5. Add multi-language support
6. Integrate with CRM systems
7. Build partner portal

---

**Happy Coding! 🚀**

Remember: Start simple, test often, and iterate based on user feedback.
