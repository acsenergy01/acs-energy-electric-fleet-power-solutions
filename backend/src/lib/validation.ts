import { z } from 'zod';

export const assessmentStartSchema = z.object({
  state: z.string().min(1, 'State is required'),
  discom: z.string().min(1, 'DISCOM is required'),
  consumerNumber: z.string().optional(),
});

export const siteDetailsSchema = z.object({
  assessmentId: z.string().uuid('Invalid assessment ID'),
  siteName: z.string().optional(),
  siteAddress: z.string().optional(),
  city: z.string().optional(),
  pincode: z.string().optional(),
  connectionType: z.enum(['LT', 'HT', 'EHT', 'Unknown']).optional(),
  contractDemandKw: z.number().positive().optional().nullable(),
  connectedLoadKw: z.number().positive().optional().nullable(),
  avgMonthlyUnits: z.number().int().positive().optional().nullable(),
  avgMonthlyBill: z.number().positive().optional().nullable(),
  numChargers: z.number().int().min(0).optional().nullable(),
  numBuses: z.number().int().min(0).optional().nullable(),
  fleetType: z.string().optional(),
});

export const unlockReportSchema = z.object({
  assessmentId: z.string().uuid('Invalid assessment ID'),
  name: z.string().min(1, 'Name is required'),
  email: z.string().email('Invalid email'),
  phone: z.string().optional(),
  company: z.string().optional(),
});

export const loginSchema = z.object({
  email: z.string().email('Invalid email'),
  password: z.string().min(1, 'Password is required'),
});

export const registerSchema = z.object({
  email: z.string().email('Invalid email'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  fullName: z.string().optional(),
  phone: z.string().optional(),
  company: z.string().optional(),
});

export const leadUpdateSchema = z.object({
  status: z.string().optional(),
  stage: z.string().optional(),
  priority: z.string().optional(),
  assigned_to: z.string().uuid().optional().nullable(),
  notes: z.string().optional(),
  internal_notes: z.string().optional(),
});

export const fileValidation = {
  maxSize: 10 * 1024 * 1024, // 10MB
  allowedMimeTypes: ['application/pdf', 'image/jpeg', 'image/png'],
};

export function validateFile(file: Express.Multer.File): { valid: boolean; error?: string } {
  if (file.size > fileValidation.maxSize) {
    return {
      valid: false,
      error: `File size exceeds ${fileValidation.maxSize / 1024 / 1024}MB limit`,
    };
  }
  if (!fileValidation.allowedMimeTypes.includes(file.mimetype)) {
    return {
      valid: false,
      error: 'Invalid file type. Only PDF, JPG, PNG allowed',
    };
  }
  return { valid: true };
}
