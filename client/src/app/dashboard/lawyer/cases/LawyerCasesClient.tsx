'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { FileText, Clock, CheckCircle, AlertCircle, Eye, Filter, Search } from 'lucide-react';
import { caseService } from '@/services/api';

interface Case {
  id: string;
  title: string;
  description: string;
  category: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
  status: string;
  location_city: string;
  location_province: string;
  submitted_at: string;
  updated_at: string;
  submitter_name?: string;
}

const statusColors: Record<string, { bg: string; color: string; label: string }> = {
  submitted:    { bg: '#EFF6FF', color: '#1D4ED8', label: 'Submitted' },
  under_review: { bg: '#FEF3C7', color: '#D97706', label: 'Under Review' },
  validated:    { bg: '#F0FDF4', color: '#16A34A', label: 'Validated' },
  assigned:     { bg: '#F0F9FF', color: '#0369A1', label: 'Assigned' },
  in_progress:  { bg: '#FFF7ED', color: '#C2410C', label: 'In Progress' },
  aggregated:   { bg: '#FAF5FF', color: '#7C3AED', label: 'Aggregated' },
  resolved:     { bg: '#F0FDF4', color: '#15803D', label: 'Resolved' },
  closed:       { bg: '#F9FAFB', color: '#6B7280', label: 'Closed' },
  rejected:     { bg: '#FFF1F2', color: '#E11D48', label: 'Rejected' },
};

const priorityColors: Record<string, string> = {
  low: '#22C55E', medium: '#F59E0B', high: '#EF4444', critical: '#7C3AED',
};

export default function LawyerCasesClient() {
  const [cases, setCases] = useState<Case[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    const fetchCases = async () => {
      try {
        const user = JSON.parse(localStorage.getItem('user') || '{}');
        const res = await caseService.getAll({ status: statusFilter !== 'all' ? statusFilter as any : undefined });
        setCases((res.data.cases || []).filter((c: Case) =>
          !user.id || true
        ));
      } catch {
        setCases([]);
      } finally {
        setLoading(false);
      }
    };
    fetchCases();
  }, [statusFilter]);

  const filtered = cases.filter(c =>
    c.title.toLowerCase().includes(search.toLowerCase()) ||
    c.category.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) return (
    <div style={{ display: 'flex', justifyContent: 'center', padding: '60px', color: 'var(--text-secondary)' }}>
      Loading cases...
    </div>
  );

  return (
    <div>
      {/* Header */}
      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ fontSize: '22px', fontWeight: '800', color: 'var(--text-primary)', margin: '0 0 4px' }}>
          Active Cases
        </h1>
        <p style={{ fontSize: '13px', color: 'var(--text-secondary)', margin: 0 }}>
          Manage your assigned legal cases
        </p>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '12px', marginBottom: '24px' }}>
        {[
          { label: 'Total',       val: cases.length,                                             icon: FileText,    color: '#0F766E' },
          { label: 'In Progress', val: cases.filter(c => c.status === 'in_progress').length,     icon: Clock,       color: '#D97706' },
          { label: 'Resolved',    val: cases.filter(c => c.status === 'resolved').length,        icon: CheckCircle, color: '#16A34A' },
          { label: 'Critical',    val: cases.filter(c => c.priority === 'critical').length,      icon: AlertCircle, color: '#E11D48' },
        ].map(({ label, val, icon: Icon, color }) => (
          <div key={label} style={{
            padding: '16px', background: 'var(--surface)', borderRadius: '12px',
            border: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: '12px',
          }}>
            <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: `${color}15`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Icon size={16} color={color} />
            </div>
            <div>
              <p style={{ margin: 0, fontSize: '20px', fontWeight: '800', color: 'var(--text-primary)' }}>{val}</p>
              <p style={{ margin: 0, fontSize: '11px', color: 'var(--text-secondary)' }}>{label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: '10px', marginBottom: '16px', flexWrap: 'wrap' }}>
        <div style={{ position: 'relative', flex: 1, minWidth: '200px' }}>
          <Search size={14} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
          <input
            type="text"
            placeholder="Search cases..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{
              width: '100%', padding: '8px 10px 8px 32px', borderRadius: '8px',
              border: '1px solid var(--border)', background: 'var(--surface)',
              fontSize: '13px', color: 'var(--text-primary)', outline: 'none',
              boxSizing: 'border-box', fontFamily: 'inherit',
            }}
          />
        </div>
        <select
          value={statusFilter}
          onChange={e => setStatusFilter(e.target.value)}
          style={{
            padding: '8px 12px', borderRadius: '8px', border: '1px solid var(--border)',
            background: 'var(--surface)', fontSize: '13px', color: 'var(--text-primary)',
            cursor: 'pointer', outline: 'none', fontFamily: 'inherit',
          }}
        >
          <option value="all">All Status</option>
          <option value="assigned">Assigned</option>
          <option value="in_progress">In Progress</option>
          <option value="resolved">Resolved</option>
          <option value="closed">Closed</option>
        </select>
      </div>

      {/* Cases List */}
      {filtered.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px', color: 'var(--text-secondary)' }}>
          <FileText size={40} style={{ marginBottom: '12px', opacity: 0.3 }} />
          <p style={{ fontSize: '15px', fontWeight: '600' }}>No cases found</p>
          <p style={{ fontSize: '13px', marginTop: '4px' }}>No cases assigned to you yet</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {filtered.map(c => {
            const st = statusColors[c.status] || { bg: '#F9FAFB', color: '#6B7280', label: c.status };
            return (
              <div key={c.id} style={{
                padding: '16px', background: 'var(--surface)', borderRadius: '12px',
                border: '1px solid var(--border)', transition: 'box-shadow 0.15s',
              }}
                onMouseEnter={e => (e.currentTarget.style.boxShadow = '0 4px 16px rgba(0,0,0,0.08)')}
                onMouseLeave={e => (e.currentTarget.style.boxShadow = 'none')}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px', flexWrap: 'wrap' }}>
                  <div style={{ flex: 1, minWidth: '200px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px', flexWrap: 'wrap' }}>
                      <span style={{ fontSize: '13px', fontWeight: '800', color: 'var(--text-primary)' }}>{c.title}</span>
                      <span style={{ fontSize: '10px', fontWeight: '700', padding: '2px 8px', borderRadius: '99px', background: st.bg, color: st.color }}>
                        {st.label}
                      </span>
                      <span style={{ fontSize: '10px', fontWeight: '600', padding: '2px 8px', borderRadius: '99px', background: `${priorityColors[c.priority]}15`, color: priorityColors[c.priority] }}>
                        {c.priority}
                      </span>
                    </div>
                    <p style={{ fontSize: '12px', color: 'var(--text-secondary)', margin: '0 0 8px', lineHeight: 1.5 }}>
                      {c.description?.substring(0, 120)}{c.description?.length > 120 ? '...' : ''}
                    </p>
                    <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                      <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>📁 {c.category}</span>
                      <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>📍 {c.location_city}, {c.location_province}</span>
                      <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>🕐 {new Date(c.submitted_at).toLocaleDateString('en-PK')}</span>
                      {c.submitter_name && <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>👤 {c.submitter_name}</span>}
                    </div>
                  </div>
                  <Link
                    href={`/dashboard/lawyer/cases/${c.id}`}
                    style={{
                      display: 'flex', alignItems: 'center', gap: '6px',
                      padding: '7px 14px', borderRadius: '8px',
                      background: '#0F766E', color: 'white',
                      fontSize: '12px', fontWeight: '600', textDecoration: 'none',
                      flexShrink: 0,
                    }}
                  >
                    <Eye size={13} /> View
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
