import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import jwt from 'jsonwebtoken';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);
const JWT_SECRET = process.env.JWT_SECRET || 'qanoonbridge_jwt_secret_2026_super_secure_key_xK9mP2nL';
const BUCKET = 'case-documents';

function getUserFromToken(req: NextRequest) {
  const auth = req.headers.get('authorization');
  if (!auth?.startsWith('Bearer ')) return null;
  try {
    return jwt.verify(auth.substring(7), JWT_SECRET) as {
      userId: string; tenantId: string; role: string;
    };
  } catch { return null; }
}

// ── DELETE /api/cases/[id]/documents/[docId] ──────────────────────────────────
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string; docId: string }> }
) {
  const user = getUserFromToken(req);
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { id: caseId, docId } = await params;

  // Fetch the document
  const { data: doc, error: docErr } = await supabase
    .from('case_documents')
    .select('*')
    .eq('id', docId)
    .eq('case_id', caseId)
    .eq('tenant_id', user.tenantId)
    .single();

  if (docErr || !doc) {
    return NextResponse.json({ error: 'Document not found' }, { status: 404 });
  }

  // Only the uploader or admin/super_admin can delete
  const isAdmin = ['admin', 'super_admin'].includes(user.role);
  if (!isAdmin && doc.uploaded_by !== user.userId) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  // Extract storage path from the public URL
  // URL format: .../storage/v1/object/public/case-documents/<path>
  const urlParts = doc.file_url.split(`/storage/v1/object/public/${BUCKET}/`);
  if (urlParts.length === 2) {
    await supabase.storage.from(BUCKET).remove([urlParts[1]]);
  }

  // Delete DB record
  const { error: deleteErr } = await supabase
    .from('case_documents')
    .delete()
    .eq('id', docId);

  if (deleteErr) return NextResponse.json({ error: deleteErr.message }, { status: 500 });

  return NextResponse.json({ success: true });
}
