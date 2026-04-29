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

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = getUserFromToken(req);
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  if (!['admin', 'super_admin'].includes(user.role)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const { id } = await params;
  const { action } = await req.json();

  if (!['approve', 'reject'].includes(action)) {
    return NextResponse.json({ error: 'action must be approve or reject' }, { status: 400 });
  }

  const status = action === 'approve' ? 'verified' : 'rejected';

  const { data: updated, error } = await supabase
    .from('lawyer_profiles')
    .update({
      verification_status: status,
      verified_by: user.userId,
      verified_at: new Date().toISOString(),
    })
    .eq('user_id', id)
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  // If approved, mark user as verified
  if (action === 'approve') {
    await supabase
      .from('users')
      .update({ is_verified: true, updated_at: new Date().toISOString() })
      .eq('id', id);
  }

  // Audit log
  await supabase.from('audit_logs').insert({
    tenant_id: user.tenantId,
    user_id: user.userId,
    action: action === 'approve' ? 'lawyer_verified' : 'lawyer_rejected',
    resource_type: 'lawyer_profile',
    resource_id: id,
    new_values: { verification_status: status },
    ip_address: 'web',
  });

  return NextResponse.json({ lawyer: updated });
}
