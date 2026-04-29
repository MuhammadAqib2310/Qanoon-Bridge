import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import jwt from 'jsonwebtoken';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);
const JWT_SECRET = process.env.JWT_SECRET || 'qanoonbridge_jwt_secret_2026_super_secure_key_xK9mP2nL';

const BUCKET = 'case-documents';
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB
const ALLOWED_TYPES = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp', 'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];

function getUserFromToken(req: NextRequest) {
  const auth = req.headers.get('authorization');
  if (!auth?.startsWith('Bearer ')) return null;
  try {
    return jwt.verify(auth.substring(7), JWT_SECRET) as {
      userId: string; tenantId: string; role: string;
    };
  } catch { return null; }
}

// ── GET /api/cases/[id]/documents ─────────────────────────────────────────────
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = getUserFromToken(req);
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { id: caseId } = await params;

  // Verify the case belongs to this tenant
  const { data: caseRow, error: caseErr } = await supabase
    .from('cases')
    .select('id, submitted_by')
    .eq('id', caseId)
    .eq('tenant_id', user.tenantId)
    .single();

  if (caseErr || !caseRow) {
    return NextResponse.json({ error: 'Case not found' }, { status: 404 });
  }

  // Citizens can only see their own case documents
  if (user.role === 'citizen' && caseRow.submitted_by !== user.userId) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const { data: documents, error } = await supabase
    .from('case_documents')
    .select(`
      *,
      uploader:uploaded_by(full_name)
    `)
    .eq('case_id', caseId)
    .order('created_at', { ascending: false });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  const result = (documents || []).map((d: any) => ({
    ...d,
    uploader_name: d.uploader?.full_name ?? null,
    uploader: undefined,
  }));

  return NextResponse.json({ documents: result });
}

// ── POST /api/cases/[id]/documents ────────────────────────────────────────────
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = getUserFromToken(req);
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { id: caseId } = await params;

  // Verify the case belongs to this tenant
  const { data: caseRow, error: caseErr } = await supabase
    .from('cases')
    .select('id, submitted_by, status')
    .eq('id', caseId)
    .eq('tenant_id', user.tenantId)
    .single();

  if (caseErr || !caseRow) {
    return NextResponse.json({ error: 'Case not found' }, { status: 404 });
  }

  // Citizens can only upload to their own cases
  if (user.role === 'citizen' && caseRow.submitted_by !== user.userId) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  // Closed/rejected cases cannot receive new documents
  if (['closed', 'rejected'].includes(caseRow.status)) {
    return NextResponse.json({ error: 'Cannot upload documents to a closed or rejected case' }, { status: 400 });
  }

  let formData: FormData;
  try {
    formData = await req.formData();
  } catch {
    return NextResponse.json({ error: 'Invalid form data' }, { status: 400 });
  }

  const file = formData.get('file') as File | null;
  if (!file) return NextResponse.json({ error: 'No file provided' }, { status: 400 });

  // Validate size
  if (file.size > MAX_FILE_SIZE) {
    return NextResponse.json({ error: 'File exceeds 10 MB limit' }, { status: 400 });
  }

  // Validate type
  if (!ALLOWED_TYPES.includes(file.type)) {
    return NextResponse.json({ error: 'File type not allowed. Use PDF, JPG, PNG, WEBP, or DOCX.' }, { status: 400 });
  }

  // Build a unique storage path: tenant/case/timestamp-filename
  const ext = file.name.split('.').pop();
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
  const storagePath = `${user.tenantId}/${caseId}/${Date.now()}-${safeName}`;

  // Upload to Supabase Storage
  const arrayBuffer = await file.arrayBuffer();
  const { error: uploadError } = await supabase.storage
    .from(BUCKET)
    .upload(storagePath, arrayBuffer, {
      contentType: file.type,
      upsert: false,
    });

  if (uploadError) {
    // If bucket doesn't exist yet, return a helpful error
    if (uploadError.message.includes('Bucket not found') || uploadError.message.includes('bucket')) {
      return NextResponse.json({
        error: 'Storage bucket not configured. Please create a "case-documents" bucket in Supabase Storage.',
      }, { status: 500 });
    }
    return NextResponse.json({ error: uploadError.message }, { status: 500 });
  }

  // Get public URL
  const { data: urlData } = supabase.storage.from(BUCKET).getPublicUrl(storagePath);
  const fileUrl = urlData.publicUrl;

  // Save record to DB
  const { data: doc, error: dbError } = await supabase
    .from('case_documents')
    .insert({
      case_id: caseId,
      tenant_id: user.tenantId,
      uploaded_by: user.userId,
      file_name: file.name,
      file_url: fileUrl,
      file_type: file.type,
      file_size: file.size,
    })
    .select()
    .single();

  if (dbError) {
    // Clean up the uploaded file if DB insert fails
    await supabase.storage.from(BUCKET).remove([storagePath]);
    return NextResponse.json({ error: dbError.message }, { status: 500 });
  }

  return NextResponse.json({ document: doc }, { status: 201 });
}
