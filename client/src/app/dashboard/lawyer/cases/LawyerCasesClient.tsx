'use client';

import { useState, useMemo, useEffect } from 'react';
import {
  Scale,
  Search,
  ChevronRight,
  Upload,
  Clock,
  FileText,
  Plus,
  ArrowLeft,
  Calendar,
  User,
  MapPin,
  ExternalLink,
  Loader2,
  RefreshCw,
  CheckCircle,
  XCircle,
  PlayCircle,
  MessageSquare,
  Send,
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import { useAuth } from '@/context/AuthContext';
import api from '@/services/api';
import { caseService, commentService } from '@/services/api';
import type { CaseComment } from '@/services/api';
import type { Case } from '@/types';

interface CaseWithDetails extends Case {
  submitter_name?: string;
  submitter_email?: string;
  documents?: { id: string; file_name: string; file_url: string }[];
  comments?: CaseComment[];
}

const statusStyle: Record<string, { background: string; color: string }> = {
  in_progress:  { background: '#EFF6FF', color: '#1D4ED8' },
  assigned:     { background: '#EFF6FF', color: '#1D4ED8' },
  submitted:    { background: '#FEFCE8', color: '#854D0E' },
  under_review: { background: '#FEFCE8', color: '#854D0E' },
  resolved:     { background: '#F0FDFA', color: '#0F766E' },
  closed:       { background: '#F9FAFB', color: '#6B7280' },
  rejected:     { background: '#FFF1F2', color: '#BE123C' },
};

const priorityStyle: Record<string, { background: string; color: string }> = {
  critical: { background: '#FFF1F2', color: '#BE123C' },
  high:     { background: '#FEFCE8', color: '#92400E' },
  medium:   { background: '#EFF6FF', color: '#1D4ED8' },
  low:      { background: '#F0FDFA', color: '#0F766E' },
};

export default function LawyerCasesClient() {
  const { user } = useAuth();
  const [cases, setCases] = useState<CaseWithDetails[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedCaseId, setSelectedCaseId] = useState<string | null>(null);
  const [selectedCaseDetail, setSelectedCaseDetail] = useState<CaseWithDetails | null>(null);
  const [isLoadingDetail, setIsLoadingDetail] = useState(false);
  const [newComment, setNewComment] = useState('');
  const [isSubmittingComment, setIsSubmittingComment] = useState(false);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);

  const fetchCases = async () => {
    if (!user) return;
    try {
      setIsLoading(true);
      setError(null);
      const res = await api.get<{ cases: CaseWithDetails[] }>(`/lawyers/${user.id}/cases`);
      setCases(res.data.cases || []);
    } catch (err: any) {
      console.error('Failed to fetch lawyer cases:', err);
      setError('Failed to load cases. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const fetchCaseDetail = async (caseId: string) => {
    try {
      setIsLoadingDetail(true);
      const res = await api.get<{ case: CaseWithDetails }>(`/cases/${caseId}`);
      setSelectedCaseDetail(res.data.case);
    } catch (err) {
      toast.error('Failed to load case details');
    } finally {
      setIsLoadingDetail(false);
    }
  };

  useEffect(() => { fetchCases(); }, [user]);

  useEffect(() => {
    if (selectedCaseId) fetchCaseDetail(selectedCaseId);
    else setSelectedCaseDetail(null);
  }, [selectedCaseId]);

  const filteredCases = useMemo(() => {
    return cases.filter(c => {
      const matchesSearch =
        c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (c.submitter_name || '').toLowerCase().includes(searchQuery.toLowerCase());
      const matchesStatus = statusFilter === 'All' || c.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [cases, searchQuery, statusFilter]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
    }
  };

  const submitFiling = async () => {
    if (!selectedFile || !selectedCaseId) return;
    setIsUploading(true);
    try {
      // In production: upload to Supabase Storage, then save document record
      // For now, simulate upload
      await new Promise(r => setTimeout(r, 1500));
      toast.success('Legal filing submitted to registry');
      setSelectedFile(null);
    } catch {
      toast.error('Upload failed. Please try again.');
    } finally {
      setIsUploading(false);
    }
  };

  const submitComment = async () => {
    if (!newComment.trim() || !selectedCaseId) return;
    setIsSubmittingComment(true);
    try {
      await commentService.create(selectedCaseId, newComment.trim());
      toast.success('Comment added');
      setNewComment('');
      fetchCaseDetail(selectedCaseId);
    } catch {
      toast.error('Failed to add comment');
    } finally {
      setIsSubmittingComment(false);
    }
  };

  const updateCaseStatus = async (newStatus: Case['status']) => {
    if (!selectedCaseId) return;
    setIsUpdatingStatus(true);
    try {
      await caseService.update(selectedCaseId, { status: newStatus });
      toast.success(`Case marked as ${newStatus.replace(/_/g, ' ')}`);
      fetchCaseDetail(selectedCaseId);
      fetchCases();
    } catch {
      toast.error('Failed to update case status');
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  const formatDate = (d: string) =>
    d ? new Date(d).toLocaleDateString('en-PK', { year: 'numeric', month: 'short', day: 'numeric' }) : '—';

  const formatStatus = (s: string) =>
    s.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());

  // ── Case Detail View ──────────────────────────────────────────────────────
  if (selectedCaseId) {
    return (
      <div style={{ maxWidth: '1000px' }}>
        <button
          onClick={() => setSelectedCaseId(null)}
          style={{
            display: 'flex', alignItems: 'center', gap: '8px',
            background: 'none', border: 'none', color: '#6b7280',
            cursor: 'pointer', marginBottom: '20px', fontSize: '14px',
          }}
        >
          <ArrowLeft size={16} />
          Back to Docket
        </button>

        {isLoadingDetail ? (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '60px', gap: '10px', color: '#6b7280' }}>
            <Loader2 size={18} className="animate-spin" />
            <span>Loading case details...</span>
          </div>
        ) : selectedCaseDetail ? (
          <>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                  <span style={{ fontSize: '12px', fontWeight: '700', color: '#0F766E', fontFamily: 'monospace' }}>
                    {String(selectedCaseDetail.id).slice(0, 8).toUpperCase()}
                  </span>
                  <span className="badge" style={statusStyle[selectedCaseDetail.status] || {}}>
                    {formatStatus(selectedCaseDetail.status)}
                  </span>
                  <span className="badge" style={priorityStyle[selectedCaseDetail.priority] || {}}>
                    {selectedCaseDetail.priority?.toUpperCase()}
                  </span>
                </div>
                <h1 style={{ fontSize: '20px', fontWeight: '700', color: '#111827', margin: 0 }}>
                  {selectedCaseDetail.title}
                </h1>
              </div>
              {/* Status Action Buttons */}
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                {selectedCaseDetail.status === 'assigned' && (
                  <button
                    className="btn-primary"
                    onClick={() => updateCaseStatus('in_progress')}
                    disabled={isUpdatingStatus}
                    style={{ fontSize: '12px', padding: '8px 14px' }}
                  >
                    {isUpdatingStatus ? <Loader2 size={13} className="animate-spin" /> : <PlayCircle size={13} />}
                    Start Working
                  </button>
                )}
                {['assigned', 'in_progress'].includes(selectedCaseDetail.status) && (
                  <button
                    onClick={() => updateCaseStatus('resolved')}
                    disabled={isUpdatingStatus}
                    style={{
                      display: 'flex', alignItems: 'center', gap: '6px',
                      padding: '8px 14px', borderRadius: '8px', border: 'none',
                      background: '#F0FDFA', color: '#0F766E', fontSize: '12px',
                      fontWeight: '600', cursor: 'pointer', border: '1px solid #99F6E4',
                    }}
                  >
                    {isUpdatingStatus ? <Loader2 size={13} className="animate-spin" /> : <CheckCircle size={13} />}
                    Mark Resolved
                  </button>
                )}
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: '24px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                {/* Description */}
                <div className="crm-card" style={{ padding: '24px' }}>
                  <h3 style={{ fontSize: '15px', fontWeight: '700', marginBottom: '16px' }}>Case Description</h3>
                  <p style={{ fontSize: '14px', color: '#374151', lineHeight: '1.6', margin: 0 }}>
                    {selectedCaseDetail.description}
                  </p>
                </div>

                {/* Documents */}
                <div className="crm-card">
                  <div style={{ padding: '16px 20px', borderBottom: '1px solid #e5e7eb' }}>
                    <h3 style={{ fontSize: '15px', fontWeight: '700', margin: 0 }}>Case Documents</h3>
                  </div>
                  <div style={{ padding: '8px 0' }}>
                    {(selectedCaseDetail.documents || []).length > 0 ? (
                      selectedCaseDetail.documents!.map((doc, idx) => (
                        <div key={doc.id} style={{
                          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                          padding: '12px 20px',
                          borderBottom: idx < selectedCaseDetail.documents!.length - 1 ? '1px solid #f3f4f6' : 'none',
                        }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                            <FileText size={18} color="#6b7280" />
                            <span style={{ fontSize: '14px', color: '#374151' }}>{doc.file_name}</span>
                          </div>
                          {doc.file_url && (
                            <a href={doc.file_url} target="_blank" rel="noopener noreferrer"
                              style={{ background: 'none', border: 'none', color: '#0F766E', cursor: 'pointer' }}>
                              <ExternalLink size={16} />
                            </a>
                          )}
                        </div>
                      ))
                    ) : (
                      <div style={{ padding: '24px', textAlign: 'center', color: '#9ca3af', fontSize: '13px' }}>
                        No documents uploaded yet
                      </div>
                    )}
                  </div>
                </div>

                {/* Comments */}
                <div className="crm-card">
                  <div style={{ padding: '16px 20px', borderBottom: '1px solid #e5e7eb' }}>
                    <h3 style={{ fontSize: '15px', fontWeight: '700', margin: 0 }}>Case Notes</h3>
                  </div>
                  <div style={{ padding: '16px 20px' }}>
                    {(selectedCaseDetail.comments || []).map((comment) => (
                      <div key={comment.id} style={{
                        padding: '12px', background: '#f9fafb', borderRadius: '8px',
                        marginBottom: '10px', border: '1px solid #f3f4f6',
                      }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                          <span style={{ fontSize: '12px', fontWeight: '600', color: '#374151' }}>{comment.author_name}</span>
                          <span style={{ fontSize: '11px', color: '#9ca3af' }}>
                            {formatDate(comment.created_at)}
                          </span>
                        </div>
                        <p style={{ fontSize: '13px', color: '#374151', margin: 0, lineHeight: '1.5' }}>{comment.content}</p>
                      </div>
                    ))}
                    <div style={{ marginTop: '12px' }}>
                      <textarea
                        value={newComment}
                        onChange={e => setNewComment(e.target.value)}
                        placeholder="Add a case note..."
                        rows={3}
                        style={{
                          width: '100%', padding: '10px 12px', borderRadius: '8px',
                          border: '1px solid #e5e7eb', fontSize: '13px', resize: 'vertical',
                          outline: 'none', fontFamily: 'inherit', boxSizing: 'border-box',
                        }}
                      />
                      <button
                        className="btn-primary"
                        style={{ marginTop: '8px' }}
                        onClick={submitComment}
                        disabled={isSubmittingComment || !newComment.trim()}
                      >
                        {isSubmittingComment ? <Loader2 size={13} className="animate-spin" /> : <Plus size={13} />}
                        Add Note
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Sidebar */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                <div className="crm-card" style={{ padding: '20px' }}>
                  <h3 style={{ fontSize: '14px', fontWeight: '700', marginBottom: '16px' }}>Case Details</h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    {[
                      { icon: User, label: 'Client', value: selectedCaseDetail.submitter_name || '—' },
                      { icon: Calendar, label: 'Filed', value: formatDate(selectedCaseDetail.submitted_at) },
                      { icon: MapPin, label: 'Location', value: [selectedCaseDetail.location_city, selectedCaseDetail.location_district].filter(Boolean).join(', ') || '—' },
                      { icon: Scale, label: 'Category', value: selectedCaseDetail.category },
                    ].map(({ icon: Icon, label, value }) => (
                      <div key={label} style={{ display: 'flex', gap: '12px' }}>
                        <Icon size={18} color="#9ca3af" />
                        <div>
                          <p style={{ fontSize: '11px', color: '#6b7280', margin: 0 }}>{label}</p>
                          <p style={{ fontSize: '13px', fontWeight: '600', margin: 0 }}>{value}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* File Upload */}
                <div className="crm-card" style={{ padding: '20px', background: '#f8fafc' }}>
                  <h4 style={{ fontSize: '13px', fontWeight: '700', marginBottom: '12px' }}>Submit Filing</h4>
                  <div
                    style={{
                      border: '1px dashed #0F766E', borderRadius: '6px', padding: '16px',
                      textAlign: 'center', background: 'white', cursor: 'pointer',
                    }}
                    onClick={() => document.getElementById('case-file-input')?.click()}
                  >
                    <input id="case-file-input" type="file" hidden onChange={handleFileUpload} accept=".pdf,.doc,.docx" />
                    <Upload size={20} color="#0F766E" style={{ opacity: 0.5, marginBottom: '4px' }} />
                    <p style={{ fontSize: '12px', fontWeight: '600', margin: 0 }}>
                      {selectedFile ? selectedFile.name : 'Choose File (PDF only)'}
                    </p>
                  </div>
                  {selectedFile && (
                    <button
                      className="btn-primary"
                      style={{ width: '100%', marginTop: '12px', justifyContent: 'center' }}
                      onClick={submitFiling}
                      disabled={isUploading}
                    >
                      {isUploading ? <><Loader2 size={13} className="animate-spin" />Uploading...</> : 'Submit Filing'}
                    </button>
                  )}
                </div>
              </div>
            </div>
          </>
        ) : null}
      </div>
    );
  }

  // ── Cases List View ───────────────────────────────────────────────────────
  return (
    <div style={{ maxWidth: '1200px' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
        <div>
          <h1 style={{ fontSize: '20px', fontWeight: '700', color: '#111827', margin: '0 0 4px' }}>Active Legal Docket</h1>
          <p style={{ fontSize: '13px', color: '#6b7280', margin: 0 }}>
            {isLoading ? 'Loading...' : `${cases.length} case${cases.length !== 1 ? 's' : ''} assigned`}
          </p>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button className="btn-secondary" onClick={fetchCases} disabled={isLoading}>
            <RefreshCw size={14} />
            Refresh
          </button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: '24px' }}>
        <div className="crm-card">
          <div style={{ padding: '16px 20px', borderBottom: '1px solid #e5e7eb', display: 'flex', gap: '12px' }}>
            <div style={{ position: 'relative', flex: 1 }}>
              <Search size={14} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} />
              <input
                type="text"
                placeholder="Search docket..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{ width: '100%', padding: '8px 10px 8px 32px', borderRadius: '6px', border: '1px solid #e5e7eb', fontSize: '13px', outline: 'none' }}
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              style={{ padding: '8px 12px', borderRadius: '6px', border: '1px solid #e5e7eb', fontSize: '13px', background: 'white' }}
            >
              <option value="All">All Status</option>
              <option value="assigned">Assigned</option>
              <option value="in_progress">In Progress</option>
              <option value="under_review">Under Review</option>
              <option value="resolved">Resolved</option>
            </select>
          </div>

          {isLoading ? (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '60px', gap: '10px', color: '#6b7280' }}>
              <Loader2 size={18} className="animate-spin" />
              <span style={{ fontSize: '13px' }}>Loading cases...</span>
            </div>
          ) : error ? (
            <div style={{ padding: '48px', textAlign: 'center' }}>
              <p style={{ fontSize: '14px', color: '#DC2626', margin: '0 0 16px' }}>{error}</p>
              <button className="btn-secondary" onClick={fetchCases}><RefreshCw size={13} />Retry</button>
            </div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table className="crm-table">
                <thead>
                  <tr>
                    <th>Case ID</th>
                    <th>Case &amp; Client</th>
                    <th>Location</th>
                    <th>Filed</th>
                    <th>Status</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {filteredCases.length > 0 ? filteredCases.map((c) => (
                    <tr key={c.id} style={{ cursor: 'pointer' }} onClick={() => setSelectedCaseId(c.id)}>
                      <td>
                        <span style={{ fontFamily: 'monospace', fontWeight: '600', color: '#0F766E' }}>
                          {String(c.id).slice(0, 8).toUpperCase()}
                        </span>
                      </td>
                      <td>
                        <p style={{ fontWeight: '600', margin: 0 }}>{c.title}</p>
                        <p style={{ fontSize: '11px', color: '#6b7280', margin: 0 }}>
                          {c.submitter_name ? `Client: ${c.submitter_name}` : c.category}
                        </p>
                      </td>
                      <td>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#6b7280', fontSize: '12px' }}>
                          <MapPin size={11} />
                          {c.location_city || c.location_district || '—'}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#6b7280', fontSize: '12px' }}>
                          <Clock size={11} />{formatDate(c.submitted_at)}
                        </div>
                      </td>
                      <td>
                        <span className="badge" style={statusStyle[c.status] || {}}>
                          {formatStatus(c.status)}
                        </span>
                      </td>
                      <td>
                        <button style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#9ca3af' }}>
                          <ChevronRight size={16} />
                        </button>
                      </td>
                    </tr>
                  )) : (
                    <tr>
                      <td colSpan={6} style={{ textAlign: 'center', padding: '48px', color: '#6b7280' }}>
                        {cases.length === 0 ? 'No cases assigned yet.' : 'No cases match your search.'}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div className="crm-card" style={{ padding: '20px', background: '#f8fafc' }}>
            <h3 style={{ fontSize: '14px', fontWeight: '700', color: '#111827', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Upload size={16} color="#0F766E" />
              Digital Filing System
            </h3>
            <p style={{ fontSize: '12px', color: '#6b7280', marginBottom: '16px' }}>
              Select a case from the docket to submit legal filings and documents.
            </p>
            <div style={{
              border: '2px dashed rgba(15,118,110,0.2)', borderRadius: '8px', padding: '24px',
              textAlign: 'center', background: 'white', marginBottom: '16px',
            }}>
              <FileText size={24} color="#0F766E" style={{ opacity: 0.4, marginBottom: '8px' }} />
              <p style={{ fontSize: '13px', color: '#9ca3af', margin: 0 }}>Select a case first</p>
            </div>
          </div>

          <div className="crm-card" style={{ padding: '16px' }}>
            <h3 style={{ fontSize: '12px', fontWeight: '600', color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '12px' }}>
              Docket Summary
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {[
                { label: 'Total Assigned', value: cases.length },
                { label: 'In Progress', value: cases.filter(c => c.status === 'in_progress' || c.status === 'assigned').length },
                { label: 'Resolved', value: cases.filter(c => c.status === 'resolved').length },
              ].map(item => (
                <div key={item.label} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #f3f4f6' }}>
                  <span style={{ fontSize: '12px', color: '#6b7280' }}>{item.label}</span>
                  <span style={{ fontSize: '13px', fontWeight: '700', color: '#111827' }}>{item.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
