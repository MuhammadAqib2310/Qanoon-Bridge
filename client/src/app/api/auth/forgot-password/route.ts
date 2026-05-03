import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import crypto from 'crypto';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function POST(req: NextRequest) {
  try {
    const { email } = await req.json();
    if (!email) return NextResponse.json({ error: 'Email is required' }, { status: 400 });

    // Check if user exists
    const { data: user } = await supabase
      .from('users')
      .select('id, email, full_name')
      .eq('email', email)
      .single();

    // Always return success to prevent email enumeration
    if (!user) {
      return NextResponse.json({ message: 'If this email exists, a reset link has been sent.' });
    }

    // Generate reset token (valid 1 hour)
    const token = crypto.randomBytes(32).toString('hex');
    const expires = new Date(Date.now() + 60 * 60 * 1000).toISOString();

    await supabase.from('users').update({
      password_reset_token: token,
      password_reset_token_expires: expires,
    }).eq('id', user.id);

    // In production: send email with reset link
    // For now: log the token (SMTP not configured)
    console.log(`[Password Reset] Token for ${email}: ${token}`);
    console.log(`[Password Reset] Link: ${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/reset-password?token=${token}`);

    // Audit log
    await supabase.from('audit_logs').insert({
      user_id: user.id,
      action: 'password_reset_requested',
      resource_type: 'user',
      resource_id: user.id,
      ip_address: req.headers.get('x-forwarded-for') || 'web',
    });

    return NextResponse.json({ message: 'If this email exists, a reset link has been sent.' });
  } catch (err) {
    console.error('Forgot password error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
