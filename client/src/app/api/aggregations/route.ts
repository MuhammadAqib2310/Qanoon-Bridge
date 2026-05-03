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

// ── GET /api/aggregations ─────────────────────────────────────────────────────
export async function GET(req: NextRequest) {
  const user = getUserFromToken(req);
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  if (!['admin', 'super_admin'].includes(user.role)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const { data: aggregations, error } = await supabase
    .from('case_aggregations')
    .select(`*, lead:lead_lawyer(full_name)`)
    .eq('tenant_id', user.tenantId)
    .order('created_at', { ascending: false });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  const result = (aggregations || []).map((a: any) => ({
    ...a,
    lead_lawyer_name: a.lead?.full_name ?? null,
    lead: undefined,
  }));

  return NextResponse.json({ aggregations: result });
}

// ── POST /api/aggregations ────────────────────────────────────────────────────
export async function POST(req: NextRequest) {
  const user = getUserFromToken(req);
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  if (!['admin', 'super_admin'].includes(user.role)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const body = await req.json();
  const { title, category, description, lead_lawyer } = body;

  if (!title || !category) {
    return NextResponse.json({ error: 'title and category are required' }, { status: 400 });
  }

  // Count matching cases for this category
  const { count } = await supabase
    .from('cases')
    .select('id', { count: 'exact', head: true })
    .eq('tenant_id', user.tenantId)
    .eq('category', category);

  const { data: agg, error } = await supabase
    .from('case_aggregations')
    .insert({
      tenant_id: user.tenantId,
      title,
      category,
      description: description || null,
      status: 'active',
      case_count: count || 0,
      lead_lawyer: lead_lawyer || null,
    })
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ aggregation: agg }, { status: 201 });
}
