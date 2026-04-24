import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

const JWT_SECRET = process.env.JWT_SECRET || 'qanoonbridge_jwt_secret_2026_super_secure_key_xK9mP2nL';
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || 'qanoonbridge_refresh_secret_2026_xR7vQ4wN_secure';

export async function POST(req: NextRequest) {
  try {
    const { email, password } = await req.json();

    if (!email || !password) {
      return NextResponse.json({ error: 'Email and password are required' }, { status: 400 });
    }

    // Get user with role
    const { data: user, error } = await supabase
      .from('users')
      .select('*, roles(name)')
      .eq('email', email)
      .single();

    if (error || !user) {
      return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
    }

    // Check account locked
    if (user.account_locked_until && new Date(user.account_locked_until) > new Date()) {
      return NextResponse.json({ error: 'Account is locked. Too many failed attempts.' }, { status: 403 });
    }

    // Verify password
    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) {
      // Increment failed attempts
      const attempts = (user.failed_login_attempts || 0) + 1;
      const update: Record<string, unknown> = { failed_login_attempts: attempts };
      if (attempts >= 5) {
        const lockUntil = new Date(Date.now() + 30 * 60 * 1000);
        update.account_locked_until = lockUntil.toISOString();
      }
      await supabase.from('users').update(update).eq('id', user.id);
      return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
    }

    if (!user.is_active) {
      return NextResponse.json({ error: 'Account is inactive' }, { status: 403 });
    }

    const roleName = user.roles?.name || 'citizen';
    const isAdminRole = ['super_admin', 'admin'].includes(roleName);

    if (!user.is_verified && !isAdminRole) {
      return NextResponse.json({ error: 'Account not verified. Contact your administrator.' }, { status: 403 });
    }

    // Reset failed attempts
    await supabase.from('users').update({
      failed_login_attempts: 0,
      account_locked_until: null,
      last_login: new Date().toISOString(),
    }).eq('id', user.id);

    // Generate tokens
    const accessToken = jwt.sign(
      { userId: user.id, email: user.email, role: roleName, tenantId: user.tenant_id },
      JWT_SECRET,
      { expiresIn: '15m' }
    );
    const refreshToken = jwt.sign(
      { userId: user.id, tenantId: user.tenant_id },
      JWT_REFRESH_SECRET,
      { expiresIn: '7d' }
    );

    return NextResponse.json({
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        email: user.email,
        full_name: user.full_name,
        role: roleName,
        is_verified: user.is_verified,
        tenant_id: user.tenant_id,
      },
    });
  } catch (err: any) {
    console.error('Login error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
