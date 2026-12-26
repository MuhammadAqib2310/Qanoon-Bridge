'use client';

import { useState, useEffect } from 'react';
import { FileText, Search, Filter, Eye, UserCheck } from 'lucide-react';
import { caseService } from '@/services/api';

const statusColors: Record<string, { bg: string; color: string }> = {
  submitted:    { bg: '#EFF6FF', color: '#1D4ED8' },
  under_review: { bg: '#FEF3C7', color: '#D97706' },
  validated:    { bg: '#F0FDF4', color: '#16A34A' },
  assigned:     { bg: '#F0F9FF', color: '#0369A1' },
  in_progress:  { bg: '#FFF7ED', color: '#C2410C' },
  resolved:     { bg: '#F0FDF4', color: '#15803D' },
  closed:       { bg: '#F9FAFB', color: '#6B7280' },
  rejected:     { bg: '#FFF1F2', color: '#E11D48' },
};

const priorityColors: Record<string, string> = {
  low: '#22C55E', medium: '#F59E0B', high: '#EF4444', critical: '#7C3AED',
};

export default function AdminCasesPage() {
  const [cases, setCases] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    const fetchCases = async () => {
      try {
        const res = await caseService.getAll(statusFilter !== 'all' ? { status: statusFilter as any } : {});
        setCases(res.data.cases || []);
      } catch { setCases([]); }
      finally { setLoading(false); }
    };
    fetchCases();
  }, [statusFilter]);

  const filtered = cases.filter(c =>
    c.title?.toLowerCase().includes(search.toLowerCase()) ||
    c.category?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ fontSize: '22px', fontWeight: '800', color: 'var(--text-primary)', margin: '0 0 4px' }}>Case Management</h1>
        <p style={{ fontSize: '13px', color: 'var(--text-secondary)', margin: 0 }}>Review and manage all submitted cases</p>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: '10px', marginBottom: '16px', flexWrap: 'wrap' }}>
        <div style={{ position: 'relative', flex: 1, minWidth: '200px' }}>
          <Search size={14} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
          <input type="text" placeholder="Search cases..." value={search} onChange={e => setSearch(e.target.value)}
            style={{ width: '100%', padding: '8px 10px 8px 32px', borderRadius: '8px', border: '1px solid var(--border)', background: 'var(--surface)', fontSize: '13px', color: 'var(--text-primary)', outline: 'none', boxSizing: 'border-box', fontFamily: 'inherit' }} />
        </div>
        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}
          style={{ padding: '8px 12px', borderRadius: '8px', border: '1px solid var(--border)', background: 'var(--surface)', fontSize: '13px', color: 'var(--text-primary)', cursor: 'pointer', outline: 'none', fontFamily: 'inherit' }}>
          <option value="all">All Status</option>
          <option value="submitted">Submitted</option>
          <option value="under_review">Under Review</option>
          <option value="validated">Validated</option>
          <option value="assigned">Assigned</option>
          <option value="in_progress">In Progress</option>
          <option value="resolved">Resolved</option>
        </select>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '60px', color: 'var(--text-secondary)' }}>Loading cases...</div>
      ) : filtered.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px', color: 'var(--text-secondary)' }}>
          <FileText size={40} style={{ marginBottom: '12px', opacity: 0.3 }} />
          <p>No cases found</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {filtered.map((c: any) => {
            const st = statusColors[c.status] || { bg: '#F9FAFB', color: '#6B7280' };
            return (
              <div key={c.id} style={{ padding: '16px', background: 'var(--surface)', borderRadius: '12px', border: '1px solid var(--border)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px', flexWrap: 'wrap' }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px', flexWrap: 'wrap' }}>
                      <span style={{ fontSize: '13px', fontWeight: '700', color: 'var(--text-primary)' }}>{c.title}</span>
                      <span style={{ fontSize: '10px', fontWeight: '700', padding: '2px 8px', borderRadius: '99px', background: st.bg, color: st.color }}>{c.status?.replace('_', ' ')}</span>
                      <span style={{ fontSize: '10px', fontWeight: '600', padding: '2px 8px', borderRadius: '99px', background: `${priorityColors[c.priority]}15`, color: priorityColors[c.priority] }}>{c.priority}</span>
                    </div>
                    <p style={{ fontSize: '12px', color: 'var(--text-secondary)', margin: '0 0 8px' }}>{c.description?.substring(0, 100)}...</p>
                    <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                      <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>📁 {c.category}</span>
                      <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>📍 {c.location_city}</span>
                      <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>🕐 {new Date(c.submitted_at).toLocaleDateString('en-PK')}</span>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button style={{ display: 'flex', alignItems: 'center', gap: '5px', padding: '7px 12px', borderRadius: '8px', background: '#0F766E', color: 'white', border: 'none', cursor: 'pointer', fontSize: '12px', fontWeight: '600' }}>
                      <Eye size={12} /> View
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
