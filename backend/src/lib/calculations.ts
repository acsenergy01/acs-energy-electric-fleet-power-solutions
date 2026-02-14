import type { AssessmentRow } from '../types/db.js';

export interface SavingsResult {
  currentRate: number;
  projectedRate: number;
  monthlySavings: number;
  annualSavings: number;
  savingsPercentage: number;
  paybackPeriodMonths?: number;
  contractValue8yr?: number;
}

/**
 * Calculate savings projection from assessment data.
 * Aligns with database_schema fields: current_tariff_rate, projected_tariff_rate,
 * estimated_monthly_savings, estimated_annual_savings, savings_percentage, etc.
 */
export function calculateSavings(assessment: Partial<AssessmentRow>): SavingsResult {
  const avgUnits = Number(assessment.avg_monthly_units) || 1;
  const currentTotal = Number(assessment.current_total_bill) ?? 0;
  const currentRate = avgUnits > 0 ? currentTotal / avgUnits : 0;

  // Simplified projection: assume ~25% savings from renewable contract (replace with real tariff logic)
  const projectedRate = currentRate * 0.75;
  const monthlySavings = Math.max(0, (currentRate - projectedRate) * avgUnits);
  const annualSavings = monthlySavings * 12;
  const savingsPercentage =
    currentTotal > 0 ? ((monthlySavings / (currentTotal || 1)) * 100) : 0;
  const contractValue8yr = annualSavings * 8;

  return {
    currentRate: Math.round(currentRate * 10000) / 10000,
    projectedRate: Math.round(projectedRate * 10000) / 10000,
    monthlySavings: Math.round(monthlySavings * 100) / 100,
    annualSavings: Math.round(annualSavings * 100) / 100,
    savingsPercentage: Math.round(savingsPercentage * 100) / 100,
    contractValue8yr: Math.round(contractValue8yr * 100) / 100,
  };
}
