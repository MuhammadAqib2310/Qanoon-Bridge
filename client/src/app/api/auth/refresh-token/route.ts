import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import jwt from 'jsonwebtoken';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

const JWT_SECRET = process.env.JWT_SECRET || 'qanoonbridge_jwt_secret_2026_super_secure_key_xK9mP2nL';
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || 'qanoonbridge_refresh_secret_2026_xR7vQ4wN_secure';

export async function POST(req: NextRequest) {
  try {
    const { refreshToken } = await req.json();
    if (!refreshToken) return NextResponse.json({ error: 'Refresh token required' }, { status: 400 });

    const decoded = jwt.verify(refreshToken, JWT_REFRESH_SECRET) as { userId: string; tenantId: string };

    const { data: user } = await supabase
      .from('users')
      .select('id, email, tenant_id, is_active, roles(name)')
      .eq('id', decoded.userId)
      .single();

    if (!user || !user.is_active) return NextResponse.json({ error: 'Invalid token' }, { status: 401 });

    const roleName = (user.roles as any)?.name || 'citizen';
    const accessToken = jwt.sign(
      { userId: user.id, email: user.email, role: roleName, tenantId: user.tenant_id },
      JWT_SECRET,
      { expiresIn: '15m' }
    );

    return NextResponse.json({ accessToken });
  } catch {
    return NextResponse.json({ error: 'Invalid refresh token' }, { status: 401 });
  }
}
