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

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = getUserFromToken(req);
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { id } = await params;

  const { data: lawyer, error } = await supabase
    .from('lawyer_profiles')
    .select(`*, users!lawyer_profiles_user_id_fkey(full_name, email, phone)`)
    .eq('user_id', id)
    .single();

  if (error || !lawyer) return NextResponse.json({ error: 'Lawyer not found' }, { status: 404 });

  const { data: serviceAreas } = await supabase
    .from('lawyer_service_areas')
    .select('*')
    .eq('lawyer_id', id);

  return NextResponse.json({
    lawyer: {
      ...lawyer,
      full_name: (lawyer as any).users?.full_name,
      email: (lawyer as any).users?.email,
      phone: (lawyer as any).users?.phone,
      users: undefined,
      service_areas: serviceAreas || [],
    },
  });
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = getUserFromToken(req);
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { id } = await params;

  // Only the lawyer themselves or admin can update
  if (user.userId !== id && !['admin', 'super_admin'].includes(user.role)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const body = await req.json();
  const {
    bio, specialization, experience_years,
    service_city, service_district, service_province, max_radius_km,
  } = body;

  const { data: updated, error } = await supabase
    .from('lawyer_profiles')
    .update({
      bio, specialization, experience_years,
      service_city, service_district, service_province, max_radius_km,
      updated_at: new Date().toISOString(),
    })
    .eq('user_id', id)
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ lawyer: updated });
}
