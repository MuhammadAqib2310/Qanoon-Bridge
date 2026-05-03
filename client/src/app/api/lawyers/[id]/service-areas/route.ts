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

// ── GET /api/lawyers/[id]/service-areas ───────────────────────────────────────
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = getUserFromToken(req);
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { id: lawyerId } = await params;

  const { data: areas, error } = await supabase
    .from('lawyer_service_areas')
    .select('*')
    .eq('lawyer_id', lawyerId)
    .eq('tenant_id', user.tenantId)
    .order('is_primary', { ascending: false });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  return NextResponse.json({ areas: areas || [] });
}

// ── POST /api/lawyers/[id]/service-areas ──────────────────────────────────────
// Replaces all service areas for the lawyer (full sync)
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = getUserFromToken(req);
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { id: lawyerId } = await params;

  // Only the lawyer themselves or an admin can update service areas
  const isAdmin = ['admin', 'super_admin'].includes(user.role);
  if (!isAdmin && user.userId !== lawyerId) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const body = await req.json();
  const { areas } = body as {
    areas: { city: string; district?: string; province: string; is_primary?: boolean }[];
  };

  if (!Array.isArray(areas)) {
    return NextResponse.json({ error: 'areas must be an array' }, { status: 400 });
  }

  if (areas.length === 0) {
    return NextResponse.json({ error: 'At least one service area is required' }, { status: 400 });
  }

  // Validate each area
  for (const area of areas) {
    if (!area.city?.trim() || !area.province?.trim()) {
      return NextResponse.json({ error: 'Each area must have city and province' }, { status: 400 });
    }
  }

  // Delete existing areas for this lawyer
  const { error: deleteErr } = await supabase
    .from('lawyer_service_areas')
    .delete()
    .eq('lawyer_id', lawyerId)
    .eq('tenant_id', user.tenantId);

  if (deleteErr) return NextResponse.json({ error: deleteErr.message }, { status: 500 });

  // Ensure exactly one primary area
  const hasPrimary = areas.some(a => a.is_primary);
  const newAreas = areas.map((area, idx) => ({
    lawyer_id: lawyerId,
    tenant_id: user.tenantId,
    city: area.city.trim(),
    district: area.district?.trim() || area.city.trim(),
    province: area.province.trim(),
    is_primary: hasPrimary ? !!area.is_primary : idx === 0,
  }));

  const { data: inserted, error: insertErr } = await supabase
    .from('lawyer_service_areas')
    .insert(newAreas)
    .select();

  if (insertErr) return NextResponse.json({ error: insertErr.message }, { status: 500 });

  // Also update the primary service area in lawyer_profiles
  const primary = newAreas.find(a => a.is_primary) || newAreas[0];
  await supabase
    .from('lawyer_profiles')
    .update({
      service_city: primary.city,
      service_district: primary.district,
      service_province: primary.province,
    })
    .eq('user_id', lawyerId)
    .eq('tenant_id', user.tenantId);

  return NextResponse.json({ areas: inserted || [] });
}

// ── DELETE /api/lawyers/[id]/service-areas ────────────────────────────────────
// Delete a specific area by area id (passed as query param ?areaId=...)
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = getUserFromToken(req);
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { id: lawyerId } = await params;

  const isAdmin = ['admin', 'super_admin'].includes(user.role);
  if (!isAdmin && user.userId !== lawyerId) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const { searchParams } = new URL(req.url);
  const areaId = searchParams.get('areaId');

  if (!areaId) {
    return NextResponse.json({ error: 'areaId query param is required' }, { status: 400 });
  }

  const { error } = await supabase
    .from('lawyer_service_areas')
    .delete()
    .eq('id', areaId)
    .eq('lawyer_id', lawyerId)
    .eq('tenant_id', user.tenantId);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  return NextResponse.json({ success: true });
}
