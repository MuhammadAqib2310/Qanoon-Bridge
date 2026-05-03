'use client';

import { useState, useEffect } from 'react';
import { FileText, Plus, Search, ChevronRight, X, Clock, Loader2, RefreshCw, MapPin, Paperclip, MessageSquare, Send, User } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { caseService, commentService } from '@/services/api';
import type { CaseComment } from '@/services/api';
import type { Case } from '@/types';
import CaseTimeline from '@/components/CaseTimeline';
import CaseDocuments from '@/components/CaseDocuments';

const statusStyle: Record<string, { background: string; color: string }> = {
  resolved:     { background: '#F0FDFA', color: '#0F766E' },
  assigned:     { background: '#EFF6FF', color: '#1D4ED8' },
  submitted:    { background: '#FEFCE8', color: '#854D0E' },
  under_review: { background: '#FEFCE8', color: '#854D0E' },
  in_progress:  { background: '#F5F3FF', color: '#6D28D9' },
  closed:       { background: '#F9FAFB', color: '#6B7280' },
  rejected:     { background: '#FFF1F2', color: '#BE123C' },
};

interface CaseWithLawyer extends Case {
  lawyer_name?: string;
}

export default function CitizenCases() {
  const [cases, setCases] = useState<CaseWithLawyer[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCaseId, setSelectedCaseId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'timeline' | 'documents' | 'comments'>('timeline');

  // Comments state
  const [comments, setComments] = useState<CaseComment[]>([]);
  const [commentsLoading, setCommentsLoading] = useState(false);
  const [newComment, setNewComment] = useState('');
  const [isPostingComment, setIsPostingComment] = useState(false);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: '',
    priority: 'medium',
    city: '',
    district: '',
    province: '',
  });

  const fetchCases = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const res = await caseService.getMy();
      setCases(res.data.cases || []);
    } catch {
      setError('Failed to load cases. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const fetchComments = async (caseId: string) => {
    try {
      setCommentsLoading(true);
      const res = await commentService.getByCase(caseId);
      setComments(res.data.comments || []);
    } catch {
      toast.error('Failed to load comments');
    } finally {
      setCommentsLoading(false);
    }
  };

  const handlePostComment = async () => {
    if (!newComment.trim() || !selectedCaseId) return;
    setIsPostingComment(true);
    try {
      await commentService.create(selectedCaseId, newComment.trim());
      setNewComment('');
      toast.success('Comment added');
      fetchComments(selectedCaseId);
    } catch {
      toast.error('Failed to post comment');
    } finally {
      setIsPostingComment(false);
    }
  };

  useEffect(() => { fetchCases(); }, []);

  useEffect(() => {
    if (selectedCaseId && activeTab === 'comments') {
      fetchComments(selectedCaseId);
    }
  }, [selectedCaseId, activeTab]);

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title || !formData.description || !formData.category) {
      toast.error('Please fill in all required fields');
      return;
    }
    setIsSubmitting(true);
    try {
      await caseService.create({
        title: formData.title,
        description: formData.description,
        category: formData.category,
        priority: formData.priority as Case['priority'],
        location_city: formData.city,
        location_district: formData.district,
        location_province: formData.province,
      });
      toast.success('Case filed successfully! You will be notified once reviewed.');
      setShowForm(false);
      setFormData({ title: '', description: '', category: '', priority: 'medium', city: '', district: '', province: '' });
      fetchCases();
    } catch (err: any) {
      toast.error(err?.response?.data?.error || 'Failed to file case. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatDate = (d: string) =>
    d ? new Date(d).toLocaleDateString('en-PK', { year: 'numeric', month: 'short', day: 'numeric' }) : '—';

  const formatStatus = (s: string) =>
    s.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());

  const filteredCases = cases.filter(c =>
    c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.id.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const selectedCase = cases.find(c => c.id === selectedCaseId);

  return (
    <div style={{ maxWidth: '1200px' }}>
      <div className="page-header" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h1 className="page-title">My Legal Cases</h1>
          <p className="page-subtitle">Track and manage your legal submissions and evidence</p>
        </div>
        <button className="btn-primary" onClick={() => setShowForm(true)}>
          <Plus size={14} />
          File New Case
        </button>
      </div>

      {/* Case Filing Modal */}
      {showForm && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 1000,
          display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px',
        }}>
          <div style={{
            background: 'white', borderRadius: '16px', padding: '32px', width: '100%', maxWidth: '560px',
            boxShadow: '0 20px 60px rgba(0,0,0,0.2)', maxHeight: '90vh', overflowY: 'auto',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
              <div>
                <h2 style={{ fontSize: '18px', fontWeight: '700', color: '#111827', margin: 0 }}>File New Case</h2>
                <p style={{ fontSize: '13px', color: '#6b7280', margin: '4px 0 0' }}>Submit your legal matter for review</p>
              </div>
              <button onClick={() => setShowForm(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#9ca3af', padding: '4px' }}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleFormSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label style={{ fontSize: '12px', fontWeight: '600', color: '#374151', display: 'block', marginBottom: '6px' }}>
                  Case Title <span style={{ color: '#ef4444' }}>*</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. Property Dispute - Gulberg III"
                  value={formData.title}
                  onChange={e => setFormData(p => ({ ...p, title: e.target.value }))}
                  style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #e5e7eb', fontSize: '13px', outline: 'none', boxSizing: 'border-box' }}
                />
              </div>

              <div>
                <label style={{ fontSize: '12px', fontWeight: '600', color: '#374151', display: 'block', marginBottom: '6px' }}>
                  Description <span style={{ color: '#ef4444' }}>*</span>
                </label>
                <textarea
                  placeholder="Describe your legal issue in detail..."
                  value={formData.description}
                  onChange={e => setFormData(p => ({ ...p, description: e.target.value }))}
                  rows={4}
                  style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #e5e7eb', fontSize: '13px', resize: 'vertical', outline: 'none', fontFamily: 'inherit', boxSizing: 'border-box' }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ fontSize: '12px', fontWeight: '600', color: '#374151', display: 'block', marginBottom: '6px' }}>
                    Category <span style={{ color: '#ef4444' }}>*</span>
                  </label>
                  <select
                    value={formData.category}
                    onChange={e => setFormData(p => ({ ...p, category: e.target.value }))}
                    style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #e5e7eb', fontSize: '13px', outline: 'none', background: 'white', boxSizing: 'border-box' }}
                  >
                    <option value="">Select category...</option>
                    <option value="Criminal">Criminal</option>
                    <option value="Civil">Civil</option>
                    <option value="Family">Family</option>
                    <option value="Labor">Labor</option>
                    <option value="Property">Property</option>
                    <option value="Corporate">Corporate</option>
                    <option value="Cyber">Cyber</option>
                    <option value="Consumer">Consumer Rights</option>
                  </select>
                </div>
                <div>
                  <label style={{ fontSize: '12px', fontWeight: '600', color: '#374151', display: 'block', marginBottom: '6px' }}>Priority</label>
                  <select
                    value={formData.priority}
                    onChange={e => setFormData(p => ({ ...p, priority: e.target.value }))}
                    style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #e5e7eb', fontSize: '13px', outline: 'none', background: 'white', boxSizing: 'border-box' }}
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="critical">Critical</option>
                  </select>
                </div>
              </div>

              <div>
                <label style={{ fontSize: '12px', fontWeight: '600', color: '#374151', display: 'block', marginBottom: '6px' }}>Location</label>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px' }}>
                  <input type="text" placeholder="City" value={formData.city} onChange={e => setFormData(p => ({ ...p, city: e.target.value }))} style={{ padding: '10px 12px', borderRadius: '8px', border: '1px solid #e5e7eb', fontSize: '13px', outline: 'none' }} />
                  <input type="text" placeholder="District" value={formData.district} onChange={e => setFormData(p => ({ ...p, district: e.target.value }))} style={{ padding: '10px 12px', borderRadius: '8px', border: '1px solid #e5e7eb', fontSize: '13px', outline: 'none' }} />
                  <input type="text" placeholder="Province" value={formData.province} onChange={e => setFormData(p => ({ ...p, province: e.target.value }))} style={{ padding: '10px 12px', borderRadius: '8px', border: '1px solid #e5e7eb', fontSize: '13px', outline: 'none' }} />
                </div>
              </div>

              <div style={{ display: 'flex', gap: '10px', marginTop: '8px' }}>
                <button type="button" className="btn-secondary" style={{ flex: 1, justifyContent: 'center' }} onClick={() => setShowForm(false)}>Cancel</button>
                <button type="submit" className="btn-primary" style={{ flex: 1, justifyContent: 'center' }} disabled={isSubmitting}>
                  {isSubmitting ? <><Loader2 size={13} className="animate-spin" />Submitting...</> : <><FileText size={14} />Submit Case</>}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Case Progress Tracker */}
      {selectedCase && (
        <div className="crm-card" style={{ padding: '20px', marginBottom: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '4px' }}>
            <h3 style={{ fontSize: '14px', fontWeight: '700', color: 'var(--text-primary)', margin: 0 }}>Case Progress Tracker</h3>
            <button style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#9ca3af', fontSize: '12px' }} onClick={() => setSelectedCaseId(null)}>
              <X size={14} />
            </button>
          </div>
          <p style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '20px' }}>
            {String(selectedCase.id).slice(0, 8).toUpperCase()} — {selectedCase.title}
          </p>
          <CaseTimeline status={selectedCase.status} />
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: '24px' }}>
        <div className="crm-card">
          <div style={{ padding: '16px 20px', borderBottom: '1px solid #e5e7eb', display: 'flex', gap: '12px' }}>
            <div style={{ position: 'relative', flex: 1 }}>
              <Search size={14} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} />
              <input
                type="text"
                placeholder="Search cases..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                style={{ width: '100%', padding: '8px 10px 8px 32px', borderRadius: '6px', border: '1px solid #e5e7eb', fontSize: '13px', outline: 'none' }}
              />
            </div>
            <button className="btn-secondary" onClick={fetchCases} disabled={isLoading}>
              <RefreshCw size={14} />
            </button>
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
          ) : filteredCases.length === 0 ? (
            <div style={{ padding: '60px 20px', textAlign: 'center' }}>
              <FileText size={32} color="#d1d5db" style={{ marginBottom: '12px' }} />
              <p style={{ fontSize: '14px', fontWeight: '600', color: '#6b7280', margin: '0 0 4px' }}>
                {cases.length === 0 ? 'No cases filed yet' : 'No cases match your search'}
              </p>
              {cases.length === 0 && (
                <button className="btn-primary" style={{ marginTop: '16px' }} onClick={() => setShowForm(true)}>
                  <Plus size={13} />File First Case
                </button>
              )}
            </div>
          ) : (
            <table className="crm-table">
              <thead>
                <tr>
                  <th>Case ID</th>
                  <th>Title &amp; Lawyer</th>
                  <th>Location</th>
                  <th>Filed Date</th>
                  <th>Status</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {filteredCases.map((c) => (
                  <tr key={c.id} style={{ cursor: 'pointer' }} onClick={() => setSelectedCaseId(c.id === selectedCaseId ? null : c.id)}>
                    <td>
                      <span style={{ fontFamily: 'monospace', fontWeight: '600', color: '#0F766E' }}>
                        {String(c.id).slice(0, 8).toUpperCase()}
                      </span>
                    </td>
                    <td>
                      <p style={{ fontWeight: '600', margin: 0 }}>{c.title}</p>
                      <p style={{ fontSize: '11px', color: '#6b7280', margin: 0 }}>
                        {c.lawyer_name ? `Adv. ${c.lawyer_name}` : 'Pending assignment'}
                      </p>
                    </td>
                    <td>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#6b7280', fontSize: '12px' }}>
                        <MapPin size={11} />
                        {c.location_city || c.location_district || '—'}
                      </span>
                    </td>
                    <td style={{ color: '#6b7280', fontSize: '12px' }}>{formatDate(c.submitted_at)}</td>
                    <td>
                      <span className="badge" style={statusStyle[c.status] || { background: '#f3f4f6', color: '#6b7280' }}>
                        {formatStatus(c.status)}
                      </span>
                    </td>
                    <td>
                      <button style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#9ca3af' }}>
                        <ChevronRight size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Right Panel — Case Detail (Timeline + Documents) */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>

          {/* Case Summary stats */}
          <div className="crm-card" style={{ padding: '16px' }}>
            <h3 style={{ fontSize: '12px', fontWeight: '600', color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '12px' }}>
              Case Summary
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {[
                { label: 'Total Filed', value: cases.length },
                { label: 'Under Review', value: cases.filter(c => ['submitted', 'under_review'].includes(c.status)).length },
                { label: 'Assigned', value: cases.filter(c => ['assigned', 'in_progress'].includes(c.status)).length },
                { label: 'Resolved', value: cases.filter(c => c.status === 'resolved').length },
              ].map(item => (
                <div key={item.label} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #f3f4f6' }}>
                  <span style={{ fontSize: '12px', color: '#6b7280' }}>{item.label}</span>
                  <span style={{ fontSize: '13px', fontWeight: '700', color: '#111827' }}>{item.value}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Case detail panel — shown when a case is selected */}
          {selectedCase ? (
            <div className="crm-card" style={{ padding: '0', overflow: 'hidden' }}>
              {/* Header */}
              <div style={{ padding: '16px 20px', borderBottom: '1px solid #e5e7eb', background: '#fafafa' }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '8px' }}>
                  <div style={{ minWidth: 0 }}>
                    <p style={{ fontSize: '10px', fontWeight: '700', color: '#0F766E', fontFamily: 'monospace', margin: '0 0 2px', letterSpacing: '0.05em' }}>
                      #{String(selectedCase.id).slice(0, 8).toUpperCase()}
                    </p>
                    <p style={{ fontSize: '13px', fontWeight: '700', color: '#111827', margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {selectedCase.title}
                    </p>
                  </div>
                  <button
                    onClick={() => setSelectedCaseId(null)}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#9ca3af', padding: '2px', flexShrink: 0 }}
                  >
                    <X size={16} />
                  </button>
                </div>
              </div>

              {/* Tabs */}
              <div style={{ display: 'flex', borderBottom: '1px solid #e5e7eb' }}>
                {(['timeline', 'documents', 'comments'] as const).map(tab => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    style={{
                      flex: 1, padding: '10px 8px', border: 'none', cursor: 'pointer',
                      fontSize: '12px', fontWeight: '600',
                      background: activeTab === tab ? 'white' : '#fafafa',
                      color: activeTab === tab ? '#0F766E' : '#6b7280',
                      borderBottom: activeTab === tab ? '2px solid #0F766E' : '2px solid transparent',
                      display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '5px',
                      transition: 'all 0.15s',
                    }}
                  >
                    {tab === 'timeline' ? <Clock size={12} /> : tab === 'documents' ? <Paperclip size={12} /> : <MessageSquare size={12} />}
                    {tab === 'timeline' ? 'Timeline' : tab === 'documents' ? 'Documents' : 'Comments'}
                    {tab === 'comments' && comments.length > 0 && (
                      <span style={{ background: '#0F766E', color: 'white', borderRadius: '99px', fontSize: '9px', padding: '1px 5px', fontWeight: '700' }}>
                        {comments.length}
                      </span>
                    )}
                  </button>
                ))}
              </div>

              {/* Tab content */}
              <div style={{ padding: '16px' }}>
                {activeTab === 'timeline' ? (
                  <CaseTimeline status={selectedCase.status} />
                ) : activeTab === 'documents' ? (
                  <CaseDocuments
                    caseId={selectedCase.id}
                    caseStatus={selectedCase.status}
                    canUpload={true}
                  />
                ) : (
                  /* Comments Tab */
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    {commentsLoading ? (
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px', gap: '8px', color: '#9ca3af' }}>
                        <Loader2 size={14} style={{ animation: 'spin 0.7s linear infinite' }} />
                        <span style={{ fontSize: '12px' }}>Loading comments...</span>
                      </div>
                    ) : comments.length === 0 ? (
                      <div style={{ padding: '24px', textAlign: 'center', background: '#f9fafb', borderRadius: '8px' }}>
                        <MessageSquare size={24} color="#d1d5db" style={{ marginBottom: '8px' }} />
                        <p style={{ fontSize: '12px', color: '#9ca3af', margin: 0 }}>No comments yet. Start the conversation.</p>
                      </div>
                    ) : (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '240px', overflowY: 'auto' }}>
                        {comments.map(c => (
                          <div key={c.id} style={{
                            padding: '10px 12px', borderRadius: '8px',
                            background: c.author_role === 'citizen' ? '#f0fdf4' : '#eff6ff',
                            border: `1px solid ${c.author_role === 'citizen' ? '#bbf7d0' : '#bfdbfe'}`,
                          }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '4px' }}>
                              <User size={11} color={c.author_role === 'citizen' ? '#0F766E' : '#1D4ED8'} />
                              <span style={{ fontSize: '11px', fontWeight: '700', color: c.author_role === 'citizen' ? '#0F766E' : '#1D4ED8' }}>
                                {c.author_name}
                              </span>
                              <span style={{ fontSize: '10px', color: '#9ca3af', marginLeft: 'auto' }}>
                                {new Date(c.created_at).toLocaleDateString('en-PK', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                              </span>
                            </div>
                            <p style={{ fontSize: '12px', color: '#374151', margin: 0, lineHeight: '1.5' }}>{c.content}</p>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Comment input */}
                    {!['closed', 'rejected'].includes(selectedCase.status) && (
                      <div style={{ display: 'flex', gap: '8px', alignItems: 'flex-end' }}>
                        <textarea
                          value={newComment}
                          onChange={e => setNewComment(e.target.value)}
                          onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handlePostComment(); } }}
                          placeholder="Write a comment... (Enter to send)"
                          rows={2}
                          style={{
                            flex: 1, padding: '8px 10px', borderRadius: '8px',
                            border: '1px solid #e5e7eb', fontSize: '12px',
                            resize: 'none', outline: 'none', fontFamily: 'inherit',
                          }}
                        />
                        <button
                          onClick={handlePostComment}
                          disabled={isPostingComment || !newComment.trim()}
                          style={{
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            width: '36px', height: '36px', borderRadius: '8px', border: 'none',
                            background: newComment.trim() ? '#0F766E' : '#e5e7eb',
                            color: newComment.trim() ? 'white' : '#9ca3af',
                            cursor: newComment.trim() ? 'pointer' : 'not-allowed',
                            flexShrink: 0,
                          }}
                        >
                          {isPostingComment ? <Loader2 size={14} style={{ animation: 'spin 0.7s linear infinite' }} /> : <Send size={14} />}
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="crm-card" style={{ padding: '32px 20px', textAlign: 'center' }}>
              <Paperclip size={28} color="#d1d5db" style={{ marginBottom: '10px' }} />
              <p style={{ fontSize: '13px', fontWeight: '600', color: '#9ca3af', margin: '0 0 4px' }}>
                Select a case
              </p>
              <p style={{ fontSize: '12px', color: '#d1d5db', margin: 0 }}>
                Click any case to view its timeline and upload documents
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
