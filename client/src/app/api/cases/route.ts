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
    return jwt.verify(auth.substring(7), JWT_SECRET) as { userId: string; tenantId: string; role: string };
  } catch { return null; }
}

export async function GET(req: NextRequest) {
  const user = getUserFromToken(req);
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const status = searchParams.get('status');
  const category = searchParams.get('category');

  let query = supabase
    .from('cases')
    .select('*, submitter:submitted_by(full_name, email), lawyer:assigned_lawyer(full_name)')
    .eq('tenant_id', user.tenantId)
    .order('submitted_at', { ascending: false });

  if (status) query = query.eq('status', status);
  if (category) query = query.eq('category', category);

  const { data: cases, error } = await query;
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ cases: cases || [] });
}

export async function POST(req: NextRequest) {
  const user = getUserFromToken(req);
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await req.json();
  const { title, description, category, sub_category, priority, location_city, location_district, location_province } = body;

  if (!title || !description || !category) {
    return NextResponse.json({ error: 'title, description, and category are required' }, { status: 400 });
  }

  const { data: newCase, error } = await supabase.from('cases').insert({
    tenant_id: user.tenantId,
    submitted_by: user.userId,
    title, description, category, sub_category,
    priority: priority || 'medium',
    status: 'submitted',
    location_city, location_district, location_province,
  }).select().single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ case: newCase }, { status: 201 });
}
