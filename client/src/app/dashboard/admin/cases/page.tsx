'use client';

import { useState, useEffect, useMemo } from 'react';
import {
  FileText, Search, RefreshCw, Loader2, MapPin, User,
  ChevronRight, CheckCircle, X, UserCheck, Filter,
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import api, { caseService, lawyerService } from '@/services/api';
import type { Case, LawyerProfile } from '@/types';

interface CaseWithNames extends Case {
  submitter_name?: string;
  lawyer_name?: string;
}

const statusStyle: Record<string, { background: string; color: string }> = {
  submitted:    { background: '#FEFCE8', color: '#854D0E' },
  under_review: { background: '#FEFCE8', color: '#854D0E' },
  assigned:     { background: '#EFF6FF', color: '#1D4ED8' },
  in_progress:  { background: '#F5F3FF', color: '#6D28D9' },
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

export default function AdminCasesPage() {
  const [cases, setCases] = useState<CaseWithNames[]>([]);
  const [lawyers, setLawyers] = useState<LawyerProfile[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('unassigned');
  const [assigningCaseId, setAssigningCaseId] = useState<string | null>(null);
  const [selectedLawyerId, setSelectedLawyerId] = useState<string>('');
  const [isAssigning, setIsAssigning] = useState(false);
  const [selectedCase, setSelectedCase] = useState<CaseWithNames | null>(null);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const [casesRes, lawyersRes] = await Promise.allSettled([
        caseService.getAll(),
        lawyerService.getAll(),
      ]);
      if (casesRes.status === 'fulfilled') setCases(casesRes.value.data.cases || []);
      if (lawyersRes.status === 'fulfilled') setLawyers(lawyersRes.value.data.lawyers || []);
    } catch {
      toast.error('Failed to load data');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const filteredCases = useMemo(() => {
    return cases.filter(c => {
      const matchesSearch =
        c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (c.submitter_name || '').toLowerCase().includes(searchQuery.toLowerCase());

      const matchesStatus =
        statusFilter === 'all' ? true :
        statusFilter === 'unassigned' ? ['submitted', 'under_review'].includes(c.status) :
        c.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [cases, searchQuery, statusFilter]);

  const handleAssign = async () => {
    if (!assigningCaseId || !selectedLawyerId) return;
    setIsAssigning(true);
    try {
      await caseService.update(assigningCaseId, { assigned_lawyer: selectedLawyerId });
      toast.success('Lawyer assigned successfully!');
      setAssigningCaseId(null);
      setSelectedLawyerId('');
      setSelectedCase(null);
      fetchData();
    } catch {
      toast.error('Failed to assign lawyer');
    } finally {
      setIsAssigning(false);
    }
  };

  const handleStatusUpdate = async (caseId: string, status: Case['status']) => {
    try {
      await caseService.update(caseId, { status });
      toast.success(`Case status updated to ${status.replace(/_/g, ' ')}`);
      fetchData();
    } catch {
      toast.error('Failed to update status');
    }
  };

  const formatDate = (d: string) =>
    d ? new Date(d).toLocaleDateString('en-PK', { year: 'numeric', month: 'short', day: 'numeric' }) : '—';

  const formatStatus = (s: string) =>
    s.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());

  const unassignedCount = cases.filter(c => ['submitted', 'under_review'].includes(c.status)).length;

  return (
    <div style={{ maxWidth: '1200px' }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Case Management</h1>
          <p className="page-subtitle">Assign lawyers to cases and manage case status across the registry</p>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button className="btn-secondary" onClick={fetchData} disabled={isLoading}>
            <RefreshCw size={14} style={{ animation: isLoading ? 'spin 0.7s linear infinite' : 'none' }} />
            Refresh
          </button>
        </div>
      </div>

      {/* Stats row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px', marginBottom: '24px' }} className="dash-grid-4">
        {[
          { label: 'Total Cases', value: cases.length, color: '#0F766E' },
          { label: 'Unassigned', value: unassignedCount, color: '#F59E0B' },
          { label: 'In Progress', value: cases.filter(c => ['assigned', 'in_progress'].includes(c.status)).length, color: '#6366F1' },
          { label: 'Resolved', value: cases.filter(c => c.status === 'resolved').length, color: '#10B981' },
        ].map(item => (
          <div key={item.label} className="stat-card" style={{ padding: '16px' }}>
            <p style={{ fontSize: '11px', color: '#6b7280', margin: '0 0 6px', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{item.label}</p>
            <p style={{ fontSize: '28px', fontWeight: '800', color: item.color, margin: 0, letterSpacing: '-0.03em' }}>{item.value}</p>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: '24px' }}>
        {/* Cases Table */}
        <div className="crm-card">
          <div style={{ padding: '16px 20px', borderBottom: '1px solid #e5e7eb', display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
            <div style={{ position: 'relative', flex: 1, minWidth: '180px' }}>
              <Search size={14} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} />
              <input
                type="text"
                placeholder="Search cases..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                style={{ width: '100%', padding: '8px 10px 8px 32px', borderRadius: '6px', border: '1px solid #e5e7eb', fontSize: '13px', outline: 'none', boxSizing: 'border-box' }}
              />
            </div>
            <select
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
              style={{ padding: '8px 12px', borderRadius: '6px', border: '1px solid #e5e7eb', fontSize: '13px', background: 'white' }}
            >
              <option value="unassigned">Unassigned</option>
              <option value="all">All Cases</option>
              <option value="submitted">Submitted</option>
              <option value="under_review">Under Review</option>
              <option value="assigned">Assigned</option>
              <option value="in_progress">In Progress</option>
              <option value="resolved">Resolved</option>
            </select>
          </div>

          {isLoading ? (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '60px', gap: '10px', color: '#6b7280' }}>
              <Loader2 size={18} style={{ animation: 'spin 0.7s linear infinite' }} />
              <span style={{ fontSize: '13px' }}>Loading cases...</span>
            </div>
          ) : filteredCases.length === 0 ? (
            <div style={{ padding: '60px', textAlign: 'center' }}>
              <FileText size={32} color="#d1d5db" style={{ marginBottom: '12px' }} />
              <p style={{ fontSize: '14px', fontWeight: '600', color: '#6b7280', margin: 0 }}>
                {statusFilter === 'unassigned' ? 'No unassigned cases — great work!' : 'No cases match your filter'}
              </p>
            </div>
          ) : (
            <table className="crm-table">
              <thead>
                <tr>
                  <th>Case ID</th>
                  <th>Title & Client</th>
                  <th>Location</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredCases.map(c => (
                  <tr
                    key={c.id}
                    style={{ cursor: 'pointer', background: selectedCase?.id === c.id ? 'rgba(15,118,110,0.04)' : undefined }}
                    onClick={() => setSelectedCase(selectedCase?.id === c.id ? null : c)}
                  >
                    <td>
                      <span style={{ fontFamily: 'monospace', fontWeight: '600', color: '#0F766E', fontSize: '12px' }}>
                        {String(c.id).slice(0, 8).toUpperCase()}
                      </span>
                    </td>
                    <td>
                      <p style={{ fontWeight: '600', margin: 0, fontSize: '13px' }}>{c.title}</p>
                      <p style={{ fontSize: '11px', color: '#6b7280', margin: 0 }}>
                        {c.submitter_name ? `by ${c.submitter_name}` : c.category}
                        {c.lawyer_name ? ` · Adv. ${c.lawyer_name}` : ''}
                      </p>
                    </td>
                    <td>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#6b7280', fontSize: '12px' }}>
                        <MapPin size={11} />{c.location_city || '—'}
                      </span>
                    </td>
                    <td>
                      <span className="badge" style={priorityStyle[c.priority] || {}}>
                        {c.priority?.toUpperCase()}
                      </span>
                    </td>
                    <td>
                      <span className="badge" style={statusStyle[c.status] || {}}>
                        {formatStatus(c.status)}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '6px' }} onClick={e => e.stopPropagation()}>
                        {['submitted', 'under_review'].includes(c.status) && (
                          <button
                            onClick={() => { setAssigningCaseId(c.id); setSelectedCase(c); setSelectedLawyerId(''); }}
                            style={{
                              display: 'flex', alignItems: 'center', gap: '4px',
                              padding: '5px 10px', borderRadius: '6px',
                              background: 'rgba(15,118,110,0.08)', color: '#0F766E',
                              border: '1px solid rgba(15,118,110,0.2)', fontSize: '11px',
                              fontWeight: '600', cursor: 'pointer',
                            }}
                          >
                            <UserCheck size={12} />Assign
                          </button>
                        )}
                        {c.status === 'assigned' && (
                          <button
                            onClick={() => handleStatusUpdate(c.id, 'under_review')}
                            style={{
                              display: 'flex', alignItems: 'center', gap: '4px',
                              padding: '5px 10px', borderRadius: '6px',
                              background: '#FFF7ED', color: '#9A3412',
                              border: '1px solid #FED7AA', fontSize: '11px',
                              fontWeight: '600', cursor: 'pointer',
                            }}
                          >
                            <X size={12} />Unassign
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Right Panel */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {/* Assign Lawyer Panel */}
          {assigningCaseId && selectedCase ? (
            <div className="crm-card" style={{ padding: '20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
                <h3 style={{ fontSize: '14px', fontWeight: '700', margin: 0, color: '#0F766E' }}>
                  Assign Lawyer
                </h3>
                <button
                  onClick={() => { setAssigningCaseId(null); setSelectedLawyerId(''); }}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#9ca3af' }}
                >
                  <X size={16} />
                </button>
              </div>

              <div style={{ padding: '12px', background: '#f9fafb', borderRadius: '8px', marginBottom: '16px' }}>
                <p style={{ fontSize: '11px', color: '#6b7280', margin: '0 0 4px', fontWeight: '600', textTransform: 'uppercase' }}>Case</p>
                <p style={{ fontSize: '13px', fontWeight: '600', color: '#111827', margin: 0 }}>{selectedCase.title}</p>
                <p style={{ fontSize: '11px', color: '#6b7280', margin: '2px 0 0' }}>
                  {selectedCase.category} · {selectedCase.location_city || 'No location'}
                </p>
              </div>

              <div style={{ marginBottom: '16px' }}>
                <label style={{ fontSize: '12px', fontWeight: '600', color: '#374151', display: 'block', marginBottom: '8px' }}>
                  Select Lawyer
                </label>
                <select
                  value={selectedLawyerId}
                  onChange={e => setSelectedLawyerId(e.target.value)}
                  style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #e5e7eb', fontSize: '13px', outline: 'none', background: 'white' }}
                >
                  <option value="">Choose a lawyer...</option>
                  {lawyers
                    .filter(l => l.verification_status === 'verified')
                    .map(l => (
                      <option key={l.id} value={l.id}>
                        Adv. {l.full_name} — {l.specialization || 'General'} ({l.service_city || 'N/A'})
                      </option>
                    ))
                  }
                </select>
                {lawyers.filter(l => l.verification_status === 'verified').length === 0 && (
                  <p style={{ fontSize: '11px', color: '#F59E0B', margin: '6px 0 0' }}>
                    No verified lawyers available. Verify lawyers first.
                  </p>
                )}
              </div>

              <button
                className="btn-primary"
                style={{ width: '100%', justifyContent: 'center' }}
                onClick={handleAssign}
                disabled={isAssigning || !selectedLawyerId}
              >
                {isAssigning ? <Loader2 size={14} style={{ animation: 'spin 0.7s linear infinite' }} /> : <UserCheck size={14} />}
                {isAssigning ? 'Assigning...' : 'Confirm Assignment'}
              </button>
            </div>
          ) : selectedCase ? (
            /* Case Detail Preview */
            <div className="crm-card" style={{ padding: '20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
                <h3 style={{ fontSize: '14px', fontWeight: '700', margin: 0 }}>Case Preview</h3>
                <button onClick={() => setSelectedCase(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#9ca3af' }}>
                  <X size={16} />
                </button>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <div>
                  <p style={{ fontSize: '10px', color: '#9ca3af', margin: '0 0 2px', fontWeight: '600', textTransform: 'uppercase' }}>Title</p>
                  <p style={{ fontSize: '13px', fontWeight: '600', color: '#111827', margin: 0 }}>{selectedCase.title}</p>
                </div>
                <div>
                  <p style={{ fontSize: '10px', color: '#9ca3af', margin: '0 0 2px', fontWeight: '600', textTransform: 'uppercase' }}>Description</p>
                  <p style={{ fontSize: '12px', color: '#374151', margin: 0, lineHeight: '1.5' }}>
                    {selectedCase.description?.slice(0, 150)}{(selectedCase.description?.length || 0) > 150 ? '...' : ''}
                  </p>
                </div>
                {[
                  { label: 'Category', value: selectedCase.category },
                  { label: 'Priority', value: selectedCase.priority?.toUpperCase() },
                  { label: 'Location', value: [selectedCase.location_city, selectedCase.location_province].filter(Boolean).join(', ') || '—' },
                  { label: 'Filed', value: formatDate(selectedCase.submitted_at) },
                  { label: 'Assigned To', value: selectedCase.lawyer_name ? `Adv. ${selectedCase.lawyer_name}` : 'Unassigned' },
                ].map(item => (
                  <div key={item.label} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid #f3f4f6' }}>
                    <span style={{ fontSize: '11px', color: '#6b7280' }}>{item.label}</span>
                    <span style={{ fontSize: '12px', fontWeight: '600', color: '#111827' }}>{item.value}</span>
                  </div>
                ))}
                {['submitted', 'under_review'].includes(selectedCase.status) && (
                  <button
                    className="btn-primary"
                    style={{ marginTop: '8px', justifyContent: 'center' }}
                    onClick={() => setAssigningCaseId(selectedCase.id)}
                  >
                    <UserCheck size={14} />Assign Lawyer
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="crm-card" style={{ padding: '32px 20px', textAlign: 'center' }}>
              <FileText size={28} color="#d1d5db" style={{ marginBottom: '10px' }} />
              <p style={{ fontSize: '13px', fontWeight: '600', color: '#9ca3af', margin: '0 0 4px' }}>Select a case</p>
              <p style={{ fontSize: '12px', color: '#d1d5db', margin: 0 }}>Click any case to preview or assign a lawyer</p>
            </div>
          )}

          {/* Available Lawyers */}
          <div className="crm-card" style={{ padding: '16px' }}>
            <h3 style={{ fontSize: '12px', fontWeight: '700', color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.05em', margin: '0 0 12px' }}>
              Available Lawyers ({lawyers.filter(l => l.verification_status === 'verified').length})
            </h3>
            {lawyers.filter(l => l.verification_status === 'verified').slice(0, 5).map(l => (
              <div key={l.id} style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '8px 0', borderBottom: '1px solid #f3f4f6' }}>
                <div style={{ width: '28px', height: '28px', borderRadius: '7px', background: 'rgba(15,118,110,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '10px', fontWeight: '700', color: '#0F766E', flexShrink: 0 }}>
                  {(l.full_name || 'LA').split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ fontSize: '12px', fontWeight: '600', color: '#111827', margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    Adv. {l.full_name}
                  </p>
                  <p style={{ fontSize: '10px', color: '#6b7280', margin: 0 }}>
                    {l.specialization || 'General'} · {l.service_city || 'N/A'}
                  </p>
                </div>
                <span style={{ fontSize: '10px', fontWeight: '700', color: '#0F766E', background: 'rgba(15,118,110,0.08)', padding: '2px 6px', borderRadius: '4px' }}>
                  ★ {l.rating?.toFixed(1) || '—'}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
