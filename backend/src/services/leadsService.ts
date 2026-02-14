import { db } from '../lib/db.js';
import type { AssessmentRow } from '../types/db.js';

export interface ListLeadsQuery {
  status?: string;
  stage?: string;
  assignedTo?: string;
  fromDate?: string;
  toDate?: string;
  page?: number;
  limit?: number;
}

export interface LeadListItem extends AssessmentRow {
  assigned_to_name: string | null;
  file_count: string;
  communication_count: string;
}

export interface ListLeadsResult {
  leads: LeadListItem[];
  pagination: {
    page: number;
    limit: number;
    totalCount: number;
    totalPages: number;
  };
}

export async function listLeads(query: ListLeadsQuery): Promise<ListLeadsResult> {
  const page = Math.max(1, query.page ?? 1);
  const limit = Math.min(100, Math.max(1, query.limit ?? 20));
  const offset = (page - 1) * limit;

  const conditions: string[] = ["a.status != 'draft'"];
  const params: unknown[] = [];
  let paramCount = 0;

  if (query.status) {
    paramCount++;
    conditions.push(`a.status = $${paramCount}`);
    params.push(query.status);
  }
  if (query.stage) {
    paramCount++;
    conditions.push(`a.stage = $${paramCount}`);
    params.push(query.stage);
  }
  if (query.assignedTo) {
    paramCount++;
    conditions.push(`a.assigned_to = $${paramCount}`);
    params.push(query.assignedTo);
  }
  if (query.fromDate) {
    paramCount++;
    conditions.push(`a.created_at >= $${paramCount}::timestamp`);
    params.push(query.fromDate);
  }
  if (query.toDate) {
    paramCount++;
    conditions.push(`a.created_at <= $${paramCount}::timestamp`);
    params.push(query.toDate);
  }

  const whereClause = conditions.join(' AND ');

  const countResult = await db.query<{ count: string }>(
    `SELECT COUNT(*) FROM assessments a WHERE ${whereClause}`,
    params
  );
  const totalCount = parseInt(countResult.rows[0].count, 10);

  const leadsResult = await db.query<LeadListItem>(
    `SELECT
       a.*,
       u.full_name as assigned_to_name,
       (SELECT COUNT(*)::text FROM uploaded_files WHERE assessment_id = a.id) as file_count,
       (SELECT COUNT(*)::text FROM communication_log WHERE assessment_id = a.id) as communication_count
     FROM assessments a
     LEFT JOIN users u ON a.assigned_to = u.id
     WHERE ${whereClause}
     ORDER BY a.created_at DESC
     LIMIT $${paramCount + 1} OFFSET $${paramCount + 2}`,
    [...params, limit, offset]
  );

  return {
    leads: leadsResult.rows,
    pagination: {
      page,
      limit,
      totalCount,
      totalPages: Math.ceil(totalCount / limit),
    },
  };
}

export interface LeadDetailResult {
  assessment: AssessmentRow & { assigned_to_name: string | null; assigned_to_email: string | null };
  files: unknown[];
  activities: unknown[];
  communications: unknown[];
  reports: unknown[];
}

export async function getLeadById(id: string): Promise<LeadDetailResult | null> {
  const assessmentResult = await db.query<
    AssessmentRow & { assigned_to_name: string | null; assigned_to_email: string | null }
  >(
    `SELECT a.*, u.full_name as assigned_to_name, u.email as assigned_to_email
     FROM assessments a
     LEFT JOIN users u ON a.assigned_to = u.id
     WHERE a.id = $1`,
    [id]
  );
  if (assessmentResult.rows.length === 0) return null;

  const [files, activities, communications, reports] = await Promise.all([
    db.query('SELECT * FROM uploaded_files WHERE assessment_id = $1 ORDER BY uploaded_at DESC', [id]),
    db.query(
      `SELECT al.*, u.full_name as user_name
       FROM activity_log al
       LEFT JOIN users u ON al.user_id = u.id
       WHERE al.assessment_id = $1
       ORDER BY al.created_at DESC
       LIMIT 50`,
      [id]
    ),
    db.query('SELECT * FROM communication_log WHERE assessment_id = $1 ORDER BY sent_at DESC', [id]),
    db.query('SELECT * FROM reports WHERE assessment_id = $1 ORDER BY generated_at DESC', [id]),
  ]);

  return {
    assessment: assessmentResult.rows[0],
    files: files.rows,
    activities: activities.rows,
    communications: communications.rows,
    reports: reports.rows,
  };
}

export interface UpdateLeadInput {
  status?: string;
  stage?: string;
  priority?: string;
  assigned_to?: string | null;
  notes?: string;
  internal_notes?: string;
}

export async function updateLead(
  id: string,
  updates: UpdateLeadInput,
  userId: string
): Promise<boolean> {
  const allowed = ['status', 'stage', 'priority', 'assigned_to', 'notes', 'internal_notes'];
  const setClauses: string[] = [];
  const values: unknown[] = [];
  let paramCount = 0;

  for (const [key, value] of Object.entries(updates)) {
    if (!allowed.includes(key)) continue;
    paramCount++;
    setClauses.push(`${key} = $${paramCount}`);
    values.push(value);
  }

  if (setClauses.length === 0) return false;

  paramCount++;
  setClauses.push('updated_at = CURRENT_TIMESTAMP');
  values.push(id);

  const result = await db.query(
    `UPDATE assessments SET ${setClauses.join(', ')} WHERE id = $${paramCount}`,
    values
  );

  if (result.rowCount && result.rowCount > 0) {
    await db.query(
      `INSERT INTO activity_log (assessment_id, user_id, activity_type, description, metadata)
       VALUES ($1, $2, 'lead_updated', 'Lead details updated', $3)`,
      [id, userId, JSON.stringify(updates)]
    );
  }

  return (result.rowCount ?? 0) > 0;
}
