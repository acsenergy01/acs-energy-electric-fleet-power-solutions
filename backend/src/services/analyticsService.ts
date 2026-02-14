import { db } from '../lib/db.js';

export interface OverviewMetrics {
  total_leads: string;
  total_conversions: string;
  leads_last_30_days: string;
  conversions_last_30_days: string;
  avg_monthly_savings: string | null;
  avg_savings_percentage: string | null;
  total_contract_value: string | null;
}

export interface AnalyticsOverviewResult {
  metrics: OverviewMetrics;
  leadsByStatus: { status: string; count: string }[];
  leadsByStage: { stage: string; count: string }[];
  monthlyTrends: { month: Date; total_leads: string; conversions: string }[];
  topStates: {
    state: string;
    lead_count: string;
    conversions: string;
    avg_savings: string | null;
  }[];
}

export async function getAnalyticsOverview(): Promise<AnalyticsOverviewResult> {
  const metricsResult = await db.query<OverviewMetrics>(`
    SELECT
      COUNT(*) FILTER (WHERE status != 'draft')::text as total_leads,
      COUNT(*) FILTER (WHERE status = 'converted')::text as total_conversions,
      COUNT(*) FILTER (WHERE created_at >= CURRENT_DATE - INTERVAL '30 days')::text as leads_last_30_days,
      COUNT(*) FILTER (WHERE status = 'converted' AND converted_at >= CURRENT_DATE - INTERVAL '30 days')::text as conversions_last_30_days,
      ROUND(AVG(estimated_monthly_savings), 2)::text as avg_monthly_savings,
      ROUND(AVG(savings_percentage), 2)::text as avg_savings_percentage,
      SUM(contract_value_8yr) FILTER (WHERE status = 'converted')::text as total_contract_value
    FROM assessments
  `);

  const leadsByStatus = await db.query<{ status: string; count: string }>(`
    SELECT status, COUNT(*)::text as count
    FROM assessments
    WHERE status != 'draft'
    GROUP BY status
    ORDER BY count DESC
  `);

  const leadsByStage = await db.query<{ stage: string; count: string }>(`
    SELECT stage, COUNT(*)::text as count
    FROM assessments
    WHERE status != 'draft'
    GROUP BY stage
    ORDER BY count DESC
  `);

  const monthlyTrends = await db.query<{ month: Date; total_leads: string; conversions: string }>(`
    SELECT
      DATE_TRUNC('month', created_at)::date as month,
      COUNT(*)::text as total_leads,
      COUNT(*) FILTER (WHERE status = 'converted')::text as conversions
    FROM assessments
    WHERE created_at >= CURRENT_DATE - INTERVAL '6 months'
    GROUP BY month
    ORDER BY month DESC
  `);

  const topStates = await db.query<{
    state: string;
    lead_count: string;
    conversions: string;
    avg_savings: string | null;
  }>(`
    SELECT
      state,
      COUNT(*)::text as lead_count,
      COUNT(*) FILTER (WHERE status = 'converted')::text as conversions,
      ROUND(AVG(savings_percentage), 2)::text as avg_savings
    FROM assessments
    WHERE status != 'draft'
    GROUP BY state
    ORDER BY lead_count::int DESC
    LIMIT 10
  `);

  return {
    metrics: metricsResult.rows[0],
    leadsByStatus: leadsByStatus.rows,
    leadsByStage: leadsByStage.rows,
    monthlyTrends: monthlyTrends.rows,
    topStates: topStates.rows,
  };
}
