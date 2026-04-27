'use client';

import { useAuth } from '@/context/AuthContext';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { caseService } from '@/services/api';
import type { Case } from '@/types';
import Link from 'next/link';
import { FileText, Clock, MapPin, ChevronRight, UserCheck, FileCheck, Plus, Loader2, RefreshCw } from 'lucide-react';

const T = '#0F766E';

const statusStyle: Record<string, { background: string; color: string }> = {
  resolved:     { background: '#F0FDFA', color: '#0F766E' },
  assigned:     { background: '#EFF6FF', color: '#1D4ED8' },
  submitted:    { background: '#FEFCE8', color: '#854D0E' },
  under_review: { background: '#FEFCE8', color: '#854D0E' },
  in_progress:  { background: '#F5F3FF', color: '#6D28D9' },
  closed:       { background: '#F9FAFB', color: '#6B7280' },
  rejected:     { background: '#FFF1F2', color: '#BE123C' },
};

export default function CitizenDashboard() {
  const { user } = useAuth();
  const router = useRouter();
  const [cases, setCases] = useState<Case[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchCases = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await caseService.getMy();
      setCases(response.data.cases || []);
    } catch (err: unknown) {
      console.error('Failed to fetch cases:', err);
      setError('Failed to load cases. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { if (user) fetchCases(); }, [user]);

  const stats = [
    { label: 'Total Submissions', value: cases.length.toString(), icon: FileText, color: 'rgba(15,118,110,0.08)', iconColor: T },
    { label: 'Under Review', value: cases.filter(c => c.status === 'submitted' || c.status === 'under_review').length.toString(), icon: Clock, color: 'rgba(234,179,8,0.08)', iconColor: '#CA8A04' },
    { label: 'Counsel Assigned', value: cases.filter(c => c.status === 'assigned' || c.status === 'in_progress').length.toString(), icon: UserCheck, color: 'rgba(99,102,241,0.08)', iconColor: '#6366F1' },
    { label: 'Resolved', value: cases.filter(c => c.status === 'resolved').length.toString(), icon: FileCheck, color: 'rgba(16,185,129,0.08)', iconColor: '#059669' },
  ];

  const formatDate = (d: string) => d ? new Date(d).toLocaleDateString('en-PK', { year: 'numeric', month: 'short', day: 'numeric' }) : '—';
  const formatStatus = (s: string) => ({ submitted: 'Submitted', under_review: 'Under Review', validated: 'Validated', assigned: 'Assigned', in_progress: 'In Progress', aggregated: 'Aggregated', resolved: 'Resolved', closed: 'Closed', rejected: 'Rejected' }[s] ?? s.charAt(0).toUpperCase() + s.slice(1));

  return (
    <div style={{ maxWidth: '1200px' }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Welcome, {user?.full_name?.split(' ')[0] || 'Citizen'}</h1>
          <p className="page-subtitle">Track your case submissions and legal proceedings</p>
        </div>
        <button className="btn-primary" onClick={() => router.push('/dashboard/citizen/cases')}>
          <Plus size={14} />New Case Filing
        </button>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginBottom: '24px' }} className="dash-grid-4">
        {stats.map((stat) => (
          <div key={stat.label} className="stat-card">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
              <span style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: '500' }}>{stat.label}</span>
              <div style={{ width: '30px', height: '30px', background: stat.color, borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <stat.icon size={14} color={stat.iconColor} />
              </div>
            </div>
            <p style={{ fontSize: '26px', fontWeight: '800', color: 'var(--text-primary)', margin: 0, letterSpacing: '-0.03em', fontFamily: 'var(--font-display)' }}>{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Main Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: '20px' }} className="dash-grid-2">
        {/* Cases Table */}
        <div className="crm-card">
          <div className="card-header">
            <div>
              <h2 style={{ fontSize: '14px', fontWeight: '600', color: 'var(--text-primary)', margin: '0 0 2px' }}>Your Cases</h2>
              <p style={{ fontSize: '12px', color: 'var(--text-muted)', margin: 0 }}>{cases.length} cases on record</p>
            </div>
            <button className="btn-secondary" style={{ fontSize: '12px' }}>View All</button>
          </div>

          <div style={{ overflowX: 'auto' }}>
            {isLoading ? (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '48px', gap: '10px', color: 'var(--text-muted)' }}>
                <Loader2 size={16} className="animate-spin" />
                <span style={{ fontSize: '13px' }}>Loading cases...</span>
              </div>
            ) : error ? (
              <div style={{ padding: '48px', textAlign: 'center' }}>
                <p style={{ fontSize: '14px', color: '#DC2626', margin: '0 0 16px' }}>{error}</p>
                <button className="btn-secondary" onClick={fetchCases} style={{ fontSize: '12px' }}>
                  <RefreshCw size={13} />Retry
                </button>
              </div>
            ) : cases.length === 0 ? (
              <div className="empty-state">
                <div className="empty-state-icon"><FileText size={22} color="var(--text-muted)" /></div>
                <p style={{ fontSize: '14px', fontWeight: '600', color: 'var(--text-primary)', margin: '0 0 6px' }}>No cases filed yet</p>
                <p style={{ fontSize: '13px', color: 'var(--text-muted)', margin: '0 0 20px' }}>Click &quot;New Case Filing&quot; to get started</p>
                <button className="btn-primary" onClick={() => router.push('/dashboard/citizen/cases')}><Plus size={13} />File First Case</button>
              </div>
            ) : (
              <table className="crm-table">
                <thead><tr><th>Case ID</th><th>Title</th><th>Location</th><th>Filed</th><th>Status</th><th></th></tr></thead>
                <tbody>
                  {cases.map((c) => (
                    <tr key={c.id}>
                      <td><span className="mono-id">{String(c.id).slice(0, 8)}</span></td>
                      <td style={{ fontWeight: '500', color: 'var(--text-primary)' }}>{c.title}</td>
                      <td><span style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--text-muted)' }}><MapPin size={11} />{c.location_city || c.location_district || '—'}</span></td>
                      <td style={{ color: 'var(--text-muted)', fontSize: '12px' }}>{formatDate(c.submitted_at)}</td>
                      <td><span className="badge" style={statusStyle[c.status] || { background: 'var(--surface-2)', color: 'var(--text-muted)' }}>{formatStatus(c.status)}</span></td>
                      <td><button style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', padding: '4px' }}><ChevronRight size={14} /></button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {/* Sidebar */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div className="crm-card">
            <div className="card-header"><h3>Local Jurisdiction</h3></div>
            <div style={{ padding: '16px' }}>
              <div style={{ padding: '10px 12px', background: 'var(--primary-subtle)', borderRadius: '8px', border: '1px solid var(--primary-border)', marginBottom: '14px' }}>
                <p style={{ fontSize: '12px', color: T, margin: 0, fontWeight: '600' }}>Verified lawyers available in your area</p>
              </div>
              {[{ label: 'Your Location', value: 'Pakistan' }, { label: 'Area Coverage', value: 'Available' }, { label: 'Legal Support', value: '24/7' }].map((item, i) => (
                <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: i < 2 ? '1px solid var(--border)' : 'none' }}>
                  <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{item.label}</span>
                  <span style={{ fontSize: '12px', fontWeight: '600', color: 'var(--text-primary)' }}>{item.value}</span>
                </div>
              ))}
              <button className="btn-primary" style={{ width: '100%', justifyContent: 'center', marginTop: '14px' }} onClick={() => router.push('/dashboard/citizen/find')}>Find a Lawyer</button>
            </div>
          </div>

          <div className="crm-card">
            <div className="card-header"><h3>Quick Actions</h3></div>
            <div style={{ padding: '12px 16px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {[{ label: 'Submit New Case', href: '/dashboard/citizen/cases' }, { label: 'Upload Documents', href: '/dashboard/citizen/cases' }, { label: 'Contact Support', href: '/contact' }].map(({ label, href }) => (
                <Link key={label} href={href} className="btn-secondary" style={{ justifyContent: 'flex-start', width: '100%' }}>{label}</Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
