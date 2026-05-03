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

// ── POST /api/lawyers/[id]/rate ───────────────────────────────────────────────
// Citizens can rate a lawyer after a resolved case
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = getUserFromToken(req);
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  if (user.role !== 'citizen') return NextResponse.json({ error: 'Only citizens can rate lawyers' }, { status: 403 });

  const { id: lawyerId } = await params;
  const body = await req.json();
  const { rating, case_id, review } = body;

  if (!rating || rating < 1 || rating > 5) {
    return NextResponse.json({ error: 'Rating must be between 1 and 5' }, { status: 400 });
  }

  // Verify the citizen had a resolved case with this lawyer
  const { data: resolvedCase } = await supabase
    .from('cases')
    .select('id')
    .eq('submitted_by', user.userId)
    .eq('assigned_lawyer', lawyerId)
    .eq('status', 'resolved')
    .eq('tenant_id', user.tenantId)
    .limit(1)
    .single();

  if (!resolvedCase) {
    return NextResponse.json({
      error: 'You can only rate a lawyer after a case has been resolved'
    }, { status: 403 });
  }

  // Get current lawyer profile
  const { data: profile } = await supabase
    .from('lawyer_profiles')
    .select('rating, cases_handled')
    .eq('user_id', lawyerId)
    .single();

  if (!profile) return NextResponse.json({ error: 'Lawyer not found' }, { status: 404 });

  // Recalculate average rating
  const currentRating = profile.rating || 0;
  const casesHandled = profile.cases_handled || 1;
  const newRating = ((currentRating * (casesHandled - 1)) + rating) / casesHandled;

  const { error: updateErr } = await supabase
    .from('lawyer_profiles')
    .update({ rating: Math.round(newRating * 10) / 10 })
    .eq('user_id', lawyerId);

  if (updateErr) return NextResponse.json({ error: updateErr.message }, { status: 500 });

  // Store review as a case comment (internal = false, visible to all)
  if (review?.trim()) {
    const caseId = case_id || resolvedCase.id;
    await supabase.from('case_comments').insert({
      case_id: caseId,
      tenant_id: user.tenantId,
      author_id: user.userId,
      content: `⭐ ${rating}/5 — ${review.trim()}`,
      is_internal: false,
    });
  }

  // Notify the lawyer
  await supabase.from('notifications').insert({
    tenant_id: user.tenantId,
    user_id: lawyerId,
    title: 'New Rating Received',
    message: `You received a ${rating}-star rating from a client.`,
    type: 'rating',
    link: '/dashboard/lawyer/profile',
  });

  return NextResponse.json({ success: true, new_rating: Math.round(newRating * 10) / 10 });
}
