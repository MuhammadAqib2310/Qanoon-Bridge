import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import jwt from 'jsonwebtoken';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);
const JWT_SECRET = process.env.JWT_SECRET || 'qanoonbridge_jwt_secret_2026_super_secure_key_xK9mP2nL';

function getUserFromToken(req: NextRequest) {
  const auth = req.headers.get('authorization');
  if (!auth?.startsWith('Bearer ')) return null;
  try {
    return jwt.verify(auth.substring(7), JWT_SECRET) as {
      userId: string; tenantId: string; role: string;
    };
  } catch { return null; }
}

// ── GET /api/audit-logs ───────────────────────────────────────────────────────
export async function GET(req: NextRequest) {
  const user = getUserFromToken(req);
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  // Only admins and super_admins can view audit logs
  if (!['admin', 'super_admin'].includes(user.role)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const { searchParams } = new URL(req.url);
  const action    = searchParams.get('action');
  const limit     = Math.min(parseInt(searchParams.get('limit') || '100'), 500);
  const offset    = parseInt(searchParams.get('offset') || '0');
  const startDate = searchParams.get('start_date');
  const endDate   = searchParams.get('end_date');
  const search    = searchParams.get('search');

  let query = supabase
    .from('audit_logs')
    .select(`
      id, action, resource_type, resource_id,
      old_values, new_values, ip_address, user_agent, created_at,
      actor:user_id(id, full_name, email, roles(name))
    `, { count: 'exact' })
    .order('created_at', { ascending: false })
    .range(offset, offset + limit - 1);

  // Super admin sees all tenants; admin sees only their tenant
  if (user.role === 'admin') {
    query = query.eq('tenant_id', user.tenantId);
  }

  if (action) query = query.eq('action', action);
  if (startDate) query = query.gte('created_at', startDate);
  if (endDate) query = query.lte('created_at', endDate);

  const { data: logs, error, count } = await query;
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  // Map severity based on action type
  const severityMap: Record<string, string> = {
    user_registered: 'info',
    login_success: 'info',
    login_failed: 'warning',
    account_locked: 'critical',
    lawyer_verified: 'info',
    lawyer_rejected: 'warning',
    case_created: 'info',
    case_status_updated: 'info',
    case_assigned: 'info',
    document_uploaded: 'info',
    user_suspended: 'critical',
    config_changed: 'warning',
    comment_added: 'info',
  };

  const result = (logs || []).map((log: any) => ({
    id: log.id,
    action: log.action,
    resource_type: log.resource_type,
    resource_id: log.resource_id,
    ip_address: log.ip_address,
    created_at: log.created_at,
    actor_name: log.actor?.full_name ?? 'System',
    actor_email: log.actor?.email ?? null,
    actor_role: log.actor?.roles?.name ?? 'system',
    severity: severityMap[log.action] ?? 'info',
    description: buildDescription(log),
  }));

  // Filter by search if provided (client-side on result set)
  const filtered = search
    ? result.filter(l =>
        l.description.toLowerCase().includes(search.toLowerCase()) ||
        l.actor_name.toLowerCase().includes(search.toLowerCase()) ||
        l.action.toLowerCase().includes(search.toLowerCase())
      )
    : result;

  return NextResponse.json({ logs: filtered, total: count ?? 0 });
}

function buildDescription(log: any): string {
  const actor = log.actor?.full_name ?? 'System';
  const resource = log.resource_type ?? '';
  const id = log.resource_id ? String(log.resource_id).slice(0, 8).toUpperCase() : '';

  const descriptions: Record<string, string> = {
    user_registered: `New user registered — ${log.new_values?.email ?? ''}`,
    login_success: `${actor} signed in successfully`,
    login_failed: `Failed login attempt for ${log.new_values?.email ?? 'unknown'}`,
    account_locked: `Account locked after failed attempts — ${log.new_values?.email ?? ''}`,
    lawyer_verified: `${actor} approved lawyer ${id}`,
    lawyer_rejected: `${actor} rejected lawyer application ${id}`,
    case_created: `${actor} filed case ${id}`,
    case_status_updated: `Case ${id} status changed to ${log.new_values?.status ?? ''}`,
    case_assigned: `Case ${id} assigned to lawyer`,
    document_uploaded: `${actor} uploaded document to case ${id}`,
    user_suspended: `${actor} suspended user ${id}`,
    config_changed: `${actor} updated system configuration`,
    comment_added: `${actor} added comment to case ${id}`,
  };

  return descriptions[log.action] ?? `${actor} performed ${log.action} on ${resource} ${id}`;
}
