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

export async function GET(req: NextRequest) {
  const user = getUserFromToken(req);
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const tenantId = user.tenantId;

  const [
    { count: totalCases },
    { count: resolvedCases },
    { count: pendingCases },
    { count: totalUsers },
    { count: verifiedLawyers },
    { count: pendingLawyers },
  ] = await Promise.all([
    supabase.from('cases').select('*', { count: 'exact', head: true }).eq('tenant_id', tenantId),
    supabase.from('cases').select('*', { count: 'exact', head: true }).eq('tenant_id', tenantId).eq('status', 'resolved'),
    supabase.from('cases').select('*', { count: 'exact', head: true }).eq('tenant_id', tenantId).eq('status', 'submitted'),
    supabase.from('users').select('*', { count: 'exact', head: true }).eq('tenant_id', tenantId),
    supabase.from('lawyer_profiles').select('*', { count: 'exact', head: true }).eq('tenant_id', tenantId).eq('verification_status', 'verified'),
    supabase.from('lawyer_profiles').select('*', { count: 'exact', head: true }).eq('tenant_id', tenantId).eq('verification_status', 'pending'),
  ]);

  const tc = totalCases || 0;
  const rc = resolvedCases || 0;

  return NextResponse.json({
    stats: {
      total_cases: tc,
      resolved_cases: rc,
      pending_cases: pendingCases || 0,
      total_users: totalUsers || 0,
      verified_lawyers: verifiedLawyers || 0,
      pending_lawyers: pendingLawyers || 0,
      resolution_rate: tc > 0 ? Math.round((rc / tc) * 100) : 0,
    },
  });
}
