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

// ── GET /api/tenants ──────────────────────────────────────────────────────────
export async function GET(req: NextRequest) {
  const user = getUserFromToken(req);
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  if (user.role !== 'super_admin') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const { data: tenants, error } = await supabase
    .from('tenants')
    .select('*')
    .order('created_at', { ascending: true });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  // Enrich with user/case counts
  const enriched = await Promise.all((tenants || []).map(async (t) => {
    const [usersRes, casesRes, lawyersRes] = await Promise.all([
      supabase.from('users').select('id', { count: 'exact', head: true }).eq('tenant_id', t.id),
      supabase.from('cases').select('id', { count: 'exact', head: true }).eq('tenant_id', t.id),
      supabase.from('lawyer_profiles').select('user_id', { count: 'exact', head: true })
        .eq('tenant_id', t.id).eq('verification_status', 'verified'),
    ]);
    return {
      ...t,
      user_count: usersRes.count ?? 0,
      case_count: casesRes.count ?? 0,
      lawyer_count: lawyersRes.count ?? 0,
    };
  }));

  return NextResponse.json({ tenants: enriched });
}

// ── POST /api/tenants ─────────────────────────────────────────────────────────
export async function POST(req: NextRequest) {
  const user = getUserFromToken(req);
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  if (user.role !== 'super_admin') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const body = await req.json();
  const { name, slug, domain, plan } = body;

  if (!name || !slug) {
    return NextResponse.json({ error: 'name and slug are required' }, { status: 400 });
  }

  // Check slug uniqueness
  const { data: existing } = await supabase
    .from('tenants').select('id').eq('slug', slug).single();
  if (existing) return NextResponse.json({ error: 'Slug already in use' }, { status: 409 });

  const { data: tenant, error } = await supabase
    .from('tenants')
    .insert({
      name,
      slug,
      domain: domain || null,
      plan: plan || 'basic',
      status: 'active',
      settings: {},
    })
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  // Audit log
  await supabase.from('audit_logs').insert({
    tenant_id: user.tenantId,
    user_id: user.userId,
    action: 'tenant_created',
    resource_type: 'tenant',
    resource_id: tenant.id,
    new_values: { name, slug },
  });

  return NextResponse.json({ tenant }, { status: 201 });
}
