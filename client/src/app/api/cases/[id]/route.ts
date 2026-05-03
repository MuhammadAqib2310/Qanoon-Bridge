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

// ── GET /api/cases/[id] ───────────────────────────────────────────────────────
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = getUserFromToken(req);
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { id: caseId } = await params;

  const { data: caseRow, error } = await supabase
    .from('cases')
    .select(`
      *,
      submitter:submitted_by(id, full_name, email, phone),
      lawyer:assigned_lawyer(id, full_name, email)
    `)
    .eq('id', caseId)
    .eq('tenant_id', user.tenantId)
    .single();

  if (error || !caseRow) {
    return NextResponse.json({ error: 'Case not found' }, { status: 404 });
  }

  // Citizens can only view their own cases
  if (user.role === 'citizen' && caseRow.submitted_by !== user.userId) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  // Fetch documents
  const { data: documents } = await supabase
    .from('case_documents')
    .select('id, file_name, file_url, file_type, file_size, created_at, uploaded_by')
    .eq('case_id', caseId)
    .order('created_at', { ascending: false });

  // Fetch comments
  const { data: comments } = await supabase
    .from('case_comments')
    .select(`
      id, content, is_internal, created_at,
      author:author_id(id, full_name, role)
    `)
    .eq('case_id', caseId)
    .order('created_at', { ascending: true });

  const result = {
    ...caseRow,
    submitter_name: caseRow.submitter?.full_name ?? null,
    submitter_email: caseRow.submitter?.email ?? null,
    submitter_phone: caseRow.submitter?.phone ?? null,
    lawyer_name: caseRow.lawyer?.full_name ?? null,
    lawyer_email: caseRow.lawyer?.email ?? null,
    documents: documents || [],
    comments: (comments || []).map((c: any) => ({
      id: c.id,
      content: c.content,
      is_internal: c.is_internal,
      created_at: c.created_at,
      author_id: c.author?.id,
      author_name: c.author?.full_name ?? 'Unknown',
      author_role: c.author?.role ?? 'citizen',
    })),
  };

  return NextResponse.json({ case: result });
}

// ── PATCH /api/cases/[id] ─────────────────────────────────────────────────────
export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = getUserFromToken(req);
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { id: caseId } = await params;

  // Fetch existing case
  const { data: caseRow, error: fetchErr } = await supabase
    .from('cases')
    .select('id, submitted_by, assigned_lawyer, status, tenant_id')
    .eq('id', caseId)
    .eq('tenant_id', user.tenantId)
    .single();

  if (fetchErr || !caseRow) {
    return NextResponse.json({ error: 'Case not found' }, { status: 404 });
  }

  const body = await req.json();
  const { status, assigned_lawyer, priority, title, description } = body;

  // Role-based permission checks
  const isAdmin = ['admin', 'super_admin'].includes(user.role);
  const isLawyer = user.role === 'lawyer';
  const isAssignedLawyer = isLawyer && caseRow.assigned_lawyer === user.userId;

  // Lawyers can only update status of their own assigned cases
  if (isLawyer && !isAssignedLawyer) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  // Citizens cannot update cases
  if (user.role === 'citizen') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  // Lawyers can only change status (not assign lawyers or edit title/description)
  const allowedLawyerStatuses = ['in_progress', 'resolved'];
  if (isLawyer && status && !allowedLawyerStatuses.includes(status)) {
    return NextResponse.json({ error: 'Lawyers can only set status to in_progress or resolved' }, { status: 403 });
  }

  // Build update payload
  const updates: Record<string, any> = { updated_at: new Date().toISOString() };

  if (status) updates.status = status;
  if (status === 'resolved') updates.resolved_at = new Date().toISOString();

  if (isAdmin) {
    if (assigned_lawyer !== undefined) updates.assigned_lawyer = assigned_lawyer;
    if (priority) updates.priority = priority;
    if (title) updates.title = title;
    if (description) updates.description = description;
    // Auto-set status to assigned when lawyer is assigned
    if (assigned_lawyer && !status) updates.status = 'assigned';
  }

  const { data: updated, error: updateErr } = await supabase
    .from('cases')
    .update(updates)
    .eq('id', caseId)
    .select()
    .single();

  if (updateErr) return NextResponse.json({ error: updateErr.message }, { status: 500 });

  // Create notification for citizen when status changes
  if (status && caseRow.submitted_by) {
    const statusMessages: Record<string, string> = {
      under_review: 'Your case is now under review.',
      assigned: 'A lawyer has been assigned to your case.',
      in_progress: 'Your case is now in progress.',
      resolved: 'Your case has been resolved.',
      closed: 'Your case has been closed.',
      rejected: 'Your case has been rejected.',
    };
    const msg = statusMessages[status];
    if (msg) {
      await supabase.from('notifications').insert({
        tenant_id: user.tenantId,
        user_id: caseRow.submitted_by,
        title: 'Case Status Updated',
        message: msg,
        type: 'case_update',
        link: `/dashboard/citizen/cases`,
      });
    }
  }

  return NextResponse.json({ case: updated });
}
