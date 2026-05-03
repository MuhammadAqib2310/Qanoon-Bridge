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

// ── GET /api/cases/[id]/comments ──────────────────────────────────────────────
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = getUserFromToken(req);
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { id: caseId } = await params;

  // Verify case belongs to tenant
  const { data: caseRow } = await supabase
    .from('cases')
    .select('id, submitted_by, assigned_lawyer')
    .eq('id', caseId)
    .eq('tenant_id', user.tenantId)
    .single();

  if (!caseRow) return NextResponse.json({ error: 'Case not found' }, { status: 404 });

  // Citizens can only see their own case comments
  if (user.role === 'citizen' && caseRow.submitted_by !== user.userId) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  let query = supabase
    .from('case_comments')
    .select(`
      id, content, is_internal, created_at,
      author:author_id(id, full_name, role)
    `)
    .eq('case_id', caseId)
    .order('created_at', { ascending: true });

  // Citizens cannot see internal comments
  if (user.role === 'citizen') {
    query = query.eq('is_internal', false);
  }

  const { data: comments, error } = await query;
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  const result = (comments || []).map((c: any) => ({
    id: c.id,
    content: c.content,
    is_internal: c.is_internal,
    created_at: c.created_at,
    author_id: c.author?.id,
    author_name: c.author?.full_name ?? 'Unknown',
    author_role: c.author?.role ?? 'citizen',
  }));

  return NextResponse.json({ comments: result });
}

// ── POST /api/cases/[id]/comments ─────────────────────────────────────────────
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = getUserFromToken(req);
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { id: caseId } = await params;

  // Verify case belongs to tenant
  const { data: caseRow } = await supabase
    .from('cases')
    .select('id, submitted_by, assigned_lawyer, status')
    .eq('id', caseId)
    .eq('tenant_id', user.tenantId)
    .single();

  if (!caseRow) return NextResponse.json({ error: 'Case not found' }, { status: 404 });

  // Citizens can only comment on their own cases
  if (user.role === 'citizen' && caseRow.submitted_by !== user.userId) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  // Lawyers can only comment on their assigned cases
  if (user.role === 'lawyer' && caseRow.assigned_lawyer !== user.userId) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  // Closed/rejected cases cannot receive new comments
  if (['closed', 'rejected'].includes(caseRow.status)) {
    return NextResponse.json({ error: 'Cannot comment on a closed or rejected case' }, { status: 400 });
  }

  const body = await req.json();
  const { content, is_internal } = body;

  if (!content?.trim()) {
    return NextResponse.json({ error: 'Comment content is required' }, { status: 400 });
  }

  // Only admins/lawyers can post internal comments
  const canPostInternal = ['admin', 'super_admin', 'lawyer'].includes(user.role);
  const isInternal = canPostInternal && !!is_internal;

  const { data: comment, error } = await supabase
    .from('case_comments')
    .insert({
      case_id: caseId,
      tenant_id: user.tenantId,
      author_id: user.userId,
      content: content.trim(),
      is_internal: isInternal,
    })
    .select(`
      id, content, is_internal, created_at,
      author:author_id(id, full_name, role)
    `)
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  // Notify the other party about the new comment
  let notifyUserId: string | null = null;
  if (user.role === 'citizen') {
    notifyUserId = caseRow.assigned_lawyer ?? null;
  } else if (user.role === 'lawyer' && !isInternal) {
    notifyUserId = caseRow.submitted_by;
  }

  if (notifyUserId) {
    await supabase.from('notifications').insert({
      tenant_id: user.tenantId,
      user_id: notifyUserId,
      title: 'New Case Comment',
      message: `A new comment was added to case ${String(caseId).slice(0, 8).toUpperCase()}.`,
      type: 'comment',
      link: `/dashboard/${user.role === 'citizen' ? 'lawyer' : 'citizen'}/cases`,
    });
  }

  const result = {
    id: (comment as any).id,
    content: (comment as any).content,
    is_internal: (comment as any).is_internal,
    created_at: (comment as any).created_at,
    author_id: (comment as any).author?.id,
    author_name: (comment as any).author?.full_name ?? 'Unknown',
    author_role: (comment as any).author?.role ?? 'citizen',
  };

  return NextResponse.json({ comment: result }, { status: 201 });
}
