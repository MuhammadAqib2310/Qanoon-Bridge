'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import {
  Upload, FileText, FileImage, File, Trash2, Download,
  Loader2, AlertCircle, Plus, X, CheckCircle,
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import { documentService } from '@/services/api';
import type { CaseDocument } from '@/types';

const T = '#0F766E';

interface CaseDocumentsProps {
  caseId: string;
  caseStatus: string;
  /** If false, hides the upload section (e.g. for lawyers viewing a case) */
  canUpload?: boolean;
}

const ALLOWED_EXTENSIONS = '.pdf,.jpg,.jpeg,.png,.webp,.doc,.docx';
const MAX_MB = 10;

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function formatDate(d: string) {
  return new Date(d).toLocaleDateString('en-PK', {
    year: 'numeric', month: 'short', day: 'numeric',
  });
}

function getFileIcon(fileType?: string) {
  if (!fileType) return <File size={18} color="#6b7280" />;
  if (fileType.startsWith('image/')) return <FileImage size={18} color="#7C3AED" />;
  if (fileType === 'application/pdf') return <FileText size={18} color="#DC2626" />;
  return <File size={18} color="#6b7280" />;
}

function getFileTypeBadge(fileType?: string) {
  if (!fileType) return { label: 'FILE', bg: '#F3F4F6', color: '#6B7280' };
  if (fileType.startsWith('image/')) return { label: 'IMAGE', bg: '#F5F3FF', color: '#7C3AED' };
  if (fileType === 'application/pdf') return { label: 'PDF', bg: '#FFF1F2', color: '#DC2626' };
  if (fileType.includes('word')) return { label: 'DOCX', bg: '#EFF6FF', color: '#1D4ED8' };
  return { label: 'FILE', bg: '#F3F4F6', color: '#6B7280' };
}

export default function CaseDocuments({ caseId, caseStatus, canUpload = true }: CaseDocumentsProps) {
  const [documents, setDocuments] = useState<CaseDocument[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const [pendingFiles, setPendingFiles] = useState<File[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const isReadOnly = ['closed', 'rejected'].includes(caseStatus);

  const fetchDocuments = useCallback(async () => {
    try {
      setIsLoading(true);
      const res = await documentService.getByCase(caseId);
      setDocuments(res.data.documents || []);
    } catch {
      toast.error('Failed to load documents');
    } finally {
      setIsLoading(false);
    }
  }, [caseId]);

  useEffect(() => { fetchDocuments(); }, [fetchDocuments]);

  const validateFile = (file: File): string | null => {
    if (file.size > MAX_MB * 1024 * 1024) return `"${file.name}" exceeds ${MAX_MB} MB limit`;
    const allowed = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp',
      'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
    if (!allowed.includes(file.type)) return `"${file.name}" — unsupported file type`;
    return null;
  };

  const addFiles = (files: FileList | File[]) => {
    const arr = Array.from(files);
    const errors: string[] = [];
    const valid: File[] = [];
    arr.forEach(f => {
      const err = validateFile(f);
      if (err) errors.push(err);
      else valid.push(f);
    });
    if (errors.length) errors.forEach(e => toast.error(e));
    if (valid.length) setPendingFiles(prev => [...prev, ...valid]);
  };

  const removePending = (index: number) => {
    setPendingFiles(prev => prev.filter((_, i) => i !== index));
  };

  const uploadAll = async () => {
    if (!pendingFiles.length) return;
    setIsUploading(true);
    let successCount = 0;
    for (const file of pendingFiles) {
      try {
        const fd = new FormData();
        fd.append('file', file);
        await documentService.upload(caseId, fd);
        successCount++;
      } catch (err: any) {
        const msg = err?.response?.data?.error || `Failed to upload "${file.name}"`;
        toast.error(msg);
      }
    }
    setIsUploading(false);
    setPendingFiles([]);
    if (successCount > 0) {
      toast.success(`${successCount} file${successCount > 1 ? 's' : ''} uploaded successfully`);
      fetchDocuments();
    }
  };

  const handleDelete = async (doc: CaseDocument) => {
    if (!confirm(`Delete "${doc.file_name}"? This cannot be undone.`)) return;
    setDeletingId(doc.id);
    try {
      await documentService.delete(caseId, doc.id);
      setDocuments(prev => prev.filter(d => d.id !== doc.id));
      toast.success('Document deleted');
    } catch {
      toast.error('Failed to delete document');
    } finally {
      setDeletingId(null);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>

      {/* ── Upload Zone ─────────────────────────────────────────────────────── */}
      {canUpload && !isReadOnly && (
        <div>
          <div
            onDragOver={e => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            style={{
              border: `2px dashed ${dragOver ? T : '#d1d5db'}`,
              borderRadius: '10px',
              padding: '28px 20px',
              textAlign: 'center',
              background: dragOver ? 'rgba(15,118,110,0.04)' : '#fafafa',
              cursor: 'pointer',
              transition: 'all 0.2s',
            }}
          >
            <input
              ref={fileInputRef}
              type="file"
              hidden
              multiple
              accept={ALLOWED_EXTENSIONS}
              onChange={e => e.target.files && addFiles(e.target.files)}
            />
            <div style={{
              width: '44px', height: '44px', borderRadius: '10px',
              background: 'rgba(15,118,110,0.08)', display: 'flex',
              alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px',
            }}>
              <Upload size={20} color={T} />
            </div>
            <p style={{ fontSize: '13px', fontWeight: '600', color: '#374151', margin: '0 0 4px' }}>
              Drag & drop files here, or click to browse
            </p>
            <p style={{ fontSize: '11px', color: '#9ca3af', margin: 0 }}>
              PDF, JPG, PNG, WEBP, DOCX — up to {MAX_MB} MB each
            </p>
          </div>

          {/* Pending files queue */}
          {pendingFiles.length > 0 && (
            <div style={{ marginTop: '12px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <p style={{ fontSize: '11px', fontWeight: '600', color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.05em', margin: 0 }}>
                Ready to upload ({pendingFiles.length})
              </p>
              {pendingFiles.map((f, i) => (
                <div key={i} style={{
                  display: 'flex', alignItems: 'center', gap: '10px',
                  padding: '8px 12px', borderRadius: '8px',
                  background: '#f0fdf4', border: '1px solid #bbf7d0',
                }}>
                  {getFileIcon(f.type)}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{ fontSize: '12px', fontWeight: '600', color: '#111827', margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{f.name}</p>
                    <p style={{ fontSize: '11px', color: '#6b7280', margin: 0 }}>{formatBytes(f.size)}</p>
                  </div>
                  <button
                    onClick={e => { e.stopPropagation(); removePending(i); }}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#9ca3af', padding: '2px', flexShrink: 0 }}
                  >
                    <X size={14} />
                  </button>
                </div>
              ))}
              <button
                onClick={uploadAll}
                disabled={isUploading}
                style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
                  padding: '10px 16px', borderRadius: '8px', border: 'none', cursor: isUploading ? 'not-allowed' : 'pointer',
                  background: isUploading ? '#d1d5db' : `linear-gradient(135deg, ${T} 0%, #0D9488 100%)`,
                  color: 'white', fontSize: '13px', fontWeight: '600',
                  boxShadow: isUploading ? 'none' : `0 2px 8px rgba(15,118,110,0.3)`,
                  transition: 'all 0.2s',
                }}
              >
                {isUploading
                  ? <><Loader2 size={14} style={{ animation: 'spin 0.7s linear infinite' }} />Uploading...</>
                  : <><Upload size={14} />Upload {pendingFiles.length} File{pendingFiles.length > 1 ? 's' : ''}</>
                }
              </button>
            </div>
          )}
        </div>
      )}

      {isReadOnly && canUpload && (
        <div style={{
          display: 'flex', alignItems: 'center', gap: '8px',
          padding: '10px 14px', borderRadius: '8px',
          background: '#FFF7ED', border: '1px solid #FED7AA',
        }}>
          <AlertCircle size={14} color="#EA580C" />
          <span style={{ fontSize: '12px', color: '#9A3412' }}>
            This case is {caseStatus}. Document uploads are disabled.
          </span>
        </div>
      )}

      {/* ── Document List ────────────────────────────────────────────────────── */}
      <div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
          <p style={{ fontSize: '12px', fontWeight: '600', color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.05em', margin: 0 }}>
            Uploaded Documents ({documents.length})
          </p>
          {!isLoading && documents.length > 0 && (
            <button
              onClick={fetchDocuments}
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#9ca3af', fontSize: '11px', display: 'flex', alignItems: 'center', gap: '4px' }}
            >
              Refresh
            </button>
          )}
        </div>

        {isLoading ? (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '32px', gap: '8px', color: '#9ca3af' }}>
            <Loader2 size={16} style={{ animation: 'spin 0.7s linear infinite' }} />
            <span style={{ fontSize: '12px' }}>Loading documents...</span>
          </div>
        ) : documents.length === 0 ? (
          <div style={{ padding: '32px 20px', textAlign: 'center', background: '#f9fafb', borderRadius: '8px', border: '1px solid #f3f4f6' }}>
            <File size={28} color="#d1d5db" style={{ marginBottom: '8px' }} />
            <p style={{ fontSize: '13px', color: '#9ca3af', margin: 0 }}>No documents uploaded yet</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {documents.map(doc => {
              const badge = getFileTypeBadge(doc.file_type);
              return (
                <div key={doc.id} style={{
                  display: 'flex', alignItems: 'center', gap: '12px',
                  padding: '12px 14px', borderRadius: '8px',
                  background: 'white', border: '1px solid #e5e7eb',
                  transition: 'box-shadow 0.15s',
                }}>
                  {/* Icon */}
                  <div style={{
                    width: '36px', height: '36px', borderRadius: '8px',
                    background: badge.bg, display: 'flex', alignItems: 'center',
                    justifyContent: 'center', flexShrink: 0,
                  }}>
                    {getFileIcon(doc.file_type)}
                  </div>

                  {/* Info */}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '2px' }}>
                      <p style={{ fontSize: '13px', fontWeight: '600', color: '#111827', margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {doc.file_name}
                      </p>
                      <span style={{
                        fontSize: '9px', fontWeight: '700', padding: '1px 5px',
                        borderRadius: '4px', background: badge.bg, color: badge.color,
                        letterSpacing: '0.04em', flexShrink: 0,
                      }}>
                        {badge.label}
                      </span>
                    </div>
                    <p style={{ fontSize: '11px', color: '#9ca3af', margin: 0 }}>
                      {doc.file_size ? formatBytes(doc.file_size) : ''}{doc.file_size ? ' · ' : ''}
                      {doc.uploader_name ? `by ${doc.uploader_name} · ` : ''}
                      {formatDate(doc.created_at)}
                    </p>
                  </div>

                  {/* Actions */}
                  <div style={{ display: 'flex', gap: '4px', flexShrink: 0 }}>
                    <a
                      href={doc.file_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      title="Download / View"
                      style={{
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        width: '30px', height: '30px', borderRadius: '6px',
                        background: 'rgba(15,118,110,0.08)', color: T,
                        textDecoration: 'none', transition: 'background 0.15s',
                      }}
                    >
                      <Download size={13} />
                    </a>
                    <button
                      onClick={() => handleDelete(doc)}
                      disabled={deletingId === doc.id}
                      title="Delete document"
                      style={{
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        width: '30px', height: '30px', borderRadius: '6px',
                        background: 'rgba(220,38,38,0.06)', color: '#DC2626',
                        border: 'none', cursor: deletingId === doc.id ? 'not-allowed' : 'pointer',
                        transition: 'background 0.15s',
                      }}
                    >
                      {deletingId === doc.id
                        ? <Loader2 size={12} style={{ animation: 'spin 0.7s linear infinite' }} />
                        : <Trash2 size={13} />
                      }
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
