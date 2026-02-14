import { config } from '../config/index.js';

export interface SendEmailOptions {
  to: string;
  subject: string;
  template: string;
  data: Record<string, unknown>;
}

/**
 * Stub email service. Wire to nodemailer/SendGrid in production.
 */
export async function sendEmail(options: SendEmailOptions): Promise<{ sent: boolean; error?: string }> {
  if (!config.smtp?.host || !config.smtp?.user) {
    if (config.env === 'development') {
      console.log('[Email stub]', options.to, options.subject, options.template);
      return { sent: true };
    }
    return { sent: false, error: 'Email not configured' };
  }

  // TODO: nodemailer.createTransport(...).sendMail(...)
  console.log('[Email]', options.to, options.subject);
  return { sent: true };
}

export async function sendAssessmentConfirmation(
  email: string,
  assessmentId: string,
  data: { name?: string }
): Promise<{ sent: boolean }> {
  return sendEmail({
    to: email,
    subject: 'ACS Energy – Assessment received',
    template: 'assessment_confirmation',
    data: { ...data, assessmentId },
  }).then((r) => ({ sent: r.sent }));
}

export async function sendReportReady(
  email: string,
  reportUrl: string,
  data: { name?: string; monthlySavings?: number; savingsPercentage?: number }
): Promise<{ sent: boolean }> {
  return sendEmail({
    to: email,
    subject: 'Your ACS Energy Savings Assessment Report',
    template: 'savings_report',
    data: { ...data, reportUrl },
  }).then((r) => ({ sent: r.sent }));
}
