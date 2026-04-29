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

// Sample lawyers shown when DB has no verified lawyers yet
const DEMO_LAWYERS = [
  {
    user_id: 'demo-1', full_name: 'Adv. Kamran Malik', email: 'kamran@demo.com', phone: '+92-300-1111111',
    specialization: 'Criminal Law', experience_years: 12, bio: 'Senior criminal lawyer with 12 years of experience in high-profile cases across Punjab courts.',
    service_city: 'Lahore', service_district: 'Lahore', service_province: 'Punjab',
    verification_status: 'verified', rating: 4.8, cases_handled: 145, bar_license_no: 'PBC-2012-001', max_radius_km: 50, is_demo: true,
  },
  {
    user_id: 'demo-2', full_name: 'Adv. Sara Ahmed', email: 'sara@demo.com', phone: '+92-321-2222222',
    specialization: 'Family Law', experience_years: 8, bio: 'Specialist in family disputes, divorce, and child custody cases. Compassionate and results-driven.',
    service_city: 'Karachi', service_district: 'Karachi Central', service_province: 'Sindh',
    verification_status: 'verified', rating: 4.9, cases_handled: 98, bar_license_no: 'SBC-2016-042', max_radius_km: 40, is_demo: true,
  },
  {
    user_id: 'demo-3', full_name: 'Adv. Bilal Chaudhry', email: 'bilal@demo.com', phone: '+92-333-3333333',
    specialization: 'Property Law', experience_years: 15, bio: 'Expert in property disputes, land acquisition, and real estate transactions across Pakistan.',
    service_city: 'Islamabad', service_district: 'Islamabad', service_province: 'ICT',
    verification_status: 'verified', rating: 4.7, cases_handled: 210, bar_license_no: 'ICT-2009-015', max_radius_km: 60, is_demo: true,
  },
  {
    user_id: 'demo-4', full_name: 'Adv. Nadia Hussain', email: 'nadia@demo.com', phone: '+92-345-4444444',
    specialization: 'Corporate Law', experience_years: 10, bio: 'Corporate and commercial law specialist. Handles mergers, contracts, and business disputes.',
    service_city: 'Lahore', service_district: 'Gulberg', service_province: 'Punjab',
    verification_status: 'verified', rating: 4.6, cases_handled: 87, bar_license_no: 'PBC-2014-088', max_radius_km: 45, is_demo: true,
  },
  {
    user_id: 'demo-5', full_name: 'Adv. Tariq Mehmood', email: 'tariq@demo.com', phone: '+92-300-5555555',
    specialization: 'Civil Law', experience_years: 7, bio: 'Civil litigation expert handling contract disputes, tort claims, and civil rights cases.',
    service_city: 'Peshawar', service_district: 'Peshawar', service_province: 'KPK',
    verification_status: 'verified', rating: 4.5, cases_handled: 63, bar_license_no: 'KPK-2017-033', max_radius_km: 35, is_demo: true,
  },
  {
    user_id: 'demo-6', full_name: 'Adv. Zainab Qureshi', email: 'zainab@demo.com', phone: '+92-312-6666666',
    specialization: 'Labor Law', experience_years: 6, bio: 'Labor rights advocate specializing in employment disputes, wrongful termination, and workplace harassment.',
    service_city: 'Karachi', service_district: 'Clifton', service_province: 'Sindh',
    verification_status: 'verified', rating: 4.4, cases_handled: 54, bar_license_no: 'SBC-2018-071', max_radius_km: 30, is_demo: true,
  },
];

export async function GET(req: NextRequest) {
  const user = getUserFromToken(req);
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const city = searchParams.get('city');
  const province = searchParams.get('province');
  const specialization = searchParams.get('specialization');
  const name = searchParams.get('name');
  const page = parseInt(searchParams.get('page') || '1');
  const limit = parseInt(searchParams.get('limit') || '20');

  let query = supabase
    .from('lawyer_profiles')
    .select(`
      *,
      users!lawyer_profiles_user_id_fkey(full_name, email, phone)
    `)
    .eq('tenant_id', user.tenantId)
    .eq('verification_status', 'verified')
    .order('rating', { ascending: false })
    .range((page - 1) * limit, page * limit - 1);

  if (city) query = query.ilike('service_city', `%${city}%`);
  if (province) query = query.ilike('service_province', `%${province}%`);
  if (specialization) query = query.ilike('specialization', `%${specialization}%`);

  const { data: lawyers, error } = await query;
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  // Flatten user fields
  let result = (lawyers || []).map((l: any) => ({
    ...l,
    full_name: l.users?.full_name,
    email: l.users?.email,
    phone: l.users?.phone,
    users: undefined,
    is_demo: false,
  }));

  // Filter by name on the flattened result (since name is in users table)
  if (name) {
    result = result.filter((l: any) =>
      (l.full_name || '').toLowerCase().includes(name.toLowerCase())
    );
  }

  // If no real lawyers exist yet, return demo lawyers (filtered by search params)
  if (result.length === 0 && !city && !province && !specialization && !name) {
    return NextResponse.json({ lawyers: DEMO_LAWYERS, is_demo: true });
  }

  // Apply demo filters too if searching but no real results
  if (result.length === 0) {
    let demo = [...DEMO_LAWYERS];
    if (city) demo = demo.filter(l => l.service_city.toLowerCase().includes(city.toLowerCase()));
    if (province) demo = demo.filter(l => l.service_province.toLowerCase().includes(province.toLowerCase()));
    if (specialization) demo = demo.filter(l => l.specialization.toLowerCase().includes(specialization.toLowerCase()));
    if (name) demo = demo.filter(l => l.full_name.toLowerCase().includes(name.toLowerCase()));
    return NextResponse.json({ lawyers: demo, is_demo: true });
  }

  return NextResponse.json({ lawyers: result, is_demo: false });
}
