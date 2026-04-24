import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import bcrypt from 'bcryptjs';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { email, password, full_name, phone, cnic, role, bar_license_no, specialization, experience_years, bio, service_city, service_district, service_province } = body;

    if (!email || !password || !full_name || !role) {
      return NextResponse.json({ error: 'email, password, full_name, and role are required' }, { status: 400 });
    }

    // Get default tenant
    const { data: tenant } = await supabase.from('tenants').select('id').eq('slug', 'default').single();
    if (!tenant) return NextResponse.json({ error: 'Default tenant not found. Run migrations first.' }, { status: 500 });

    // Check existing user
    const { data: existing } = await supabase.from('users').select('id').eq('email', email).eq('tenant_id', tenant.id).single();
    if (existing) return NextResponse.json({ error: 'User with this email already exists' }, { status: 409 });

    // Get role record
    const { data: roleRecord } = await supabase.from('roles').select('id').eq('name', role).single();
    if (!roleRecord) return NextResponse.json({ error: 'Invalid role' }, { status: 400 });

    // Hash password
    const password_hash = await bcrypt.hash(password, 12);

    // Create user
    const { data: newUser, error: userError } = await supabase.from('users').insert({
      tenant_id: tenant.id,
      email,
      password_hash,
      full_name,
      phone,
      cnic,
      role_id: roleRecord.id,
      is_verified: false,
      is_active: true,
      failed_login_attempts: 0,
    }).select('id, email, full_name').single();

    if (userError || !newUser) {
      console.error('User creation error:', userError);
      return NextResponse.json({ error: 'Failed to create user' }, { status: 500 });
    }

    // If lawyer, create profile
    if (role === 'lawyer') {
      await supabase.from('lawyer_profiles').insert({
        user_id: newUser.id,
        tenant_id: tenant.id,
        bar_license_no,
        specialization,
        experience_years: experience_years || 0,
        bio,
        service_city,
        service_district,
        service_province,
        verification_status: 'pending',
      });
    }

    // Audit log
    await supabase.from('audit_logs').insert({
      tenant_id: tenant.id,
      user_id: newUser.id,
      action: 'user_registered',
      resource_type: 'user',
      resource_id: newUser.id,
      new_values: { email, role },
      ip_address: 'web',
    });

    return NextResponse.json({
      message: 'Registration successful. An administrator will verify your account.',
      user: { id: newUser.id, email: newUser.email, full_name: newUser.full_name, role },
    }, { status: 201 });

  } catch (err: any) {
    console.error('Register error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
