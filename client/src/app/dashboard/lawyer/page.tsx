'use client';

import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { FileText, MapPin, ChevronRight, CheckCircle, Scale, Plus, Star, TrendingUp, Briefcase, Globe } from 'lucide-react';

const T = '#0F766E';

const urgencyStyle: Record<string, { background: string; color: string }> = {
  Critical: { background: '#FFF1F2', color: '#BE123C' },
  High:     { background: '#FEFCE8', color: '#92400E' },
  Medium:   { background: '#EFF6FF', color: '#1D4ED8' },
};

export default function LawyerDashboard() {
  const { user } = useAuth();
  const router = useRouter();

  const caseload = [
    { id: 'LD-4029', title: 'Cyber Fraud (Batched Filing)', urgency: 'High', location: 'Rawalpindi', date: '26 Mar 2026' },
    { id: 'LD-4102', title: 'Labor Rights Collective', urgency: 'Medium', location: 'Multan', date: '24 Mar 2026' },
    { id: 'LD-4221', title: 'Workplace Harassment Case', urgency: 'Critical', location: 'Islamabad', date: '28 Mar 2026' },
  ];

  const stats = [
    { label: 'Assigned Cases', value: '14', icon: Briefcase, color: 'rgba(15,118,110,0.08)', iconColor: T },
    { label: 'Districts Covered', value: '3', icon: Globe, color: 'rgba(99,102,241,0.08)', iconColor: '#6366F1' },
    { label: 'Platform Rating', value: '4.9', icon: Star, color: 'rgba(234,179,8,0.08)', iconColor: '#CA8A04' },
    { label: 'Win Rate', value: '87%', icon: TrendingUp, color: 'rgba(16,185,129,0.08)', iconColor: '#059669' },
  ];

  return (
    <div style={{ maxWidth: '1200px' }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">{user?.full_name || 'Lawyer'}</h1>
          <p className="page-subtitle">Verified Legal Practitioner · Punjab Bar Council</p>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button className="btn-secondary" onClick={() => router.push('/dashboard/lawyer/coverage')}><MapPin size={14} />Area Coverage</button>
          <button className="btn-primary"><Plus size={14} />Browse Cases</button>
        </div>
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
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 280px', gap: '20px' }} className="dash-grid-2">
        {/* Case Table */}
        <div className="crm-card">
          <div className="card-header">
            <div>
              <h2 style={{ fontSize: '14px', fontWeight: '600', color: 'var(--text-primary)', margin: '0 0 2px' }}>Active Docket</h2>
              <p style={{ fontSize: '12px', color: 'var(--text-muted)', margin: 0 }}>{caseload.length} cases assigned</p>
            </div>
            <button className="btn-secondary" style={{ fontSize: '12px' }}>View All Cases</button>
          </div>
          <div style={{ overflowX: 'auto' }}>
            <table className="crm-table">
              <thead><tr><th>Case ID</th><th>Title</th><th>Urgency</th><th>Location</th><th>Filed</th><th></th></tr></thead>
              <tbody>
                {caseload.map((item) => (
                  <tr key={item.id}>
                    <td><span className="mono-id">{item.id}</span></td>
                    <td style={{ fontWeight: '500', color: 'var(--text-primary)' }}>{item.title}</td>
                    <td><span className="badge" style={urgencyStyle[item.urgency] || {}}>{item.urgency}</span></td>
                    <td><span style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--text-muted)' }}><MapPin size={11} />{item.location}</span></td>
                    <td style={{ color: 'var(--text-muted)', fontSize: '12px' }}>{item.date}</td>
                    <td>
                      <div style={{ display: 'flex', gap: '4px' }}>
                        <button className="btn-ghost" style={{ fontSize: '11px', padding: '4px 10px' }}>View</button>
                        <button style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', padding: '4px' }}><ChevronRight size={14} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right Panel */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {/* Verification Status */}
          <div className="crm-card">
            <div className="card-header"><h3>Verification Status</h3></div>
            <div style={{ padding: '12px 16px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {[{ label: 'License Credential', status: 'Validated' }, { label: 'Firm Compliance', status: 'Verified' }, { label: 'Security Clearance', status: 'Approved' }].map((item, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '9px 12px', background: 'var(--primary-subtle)', borderRadius: '8px', border: '1px solid var(--primary-border)' }}>
                  <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>{item.label}</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                    <CheckCircle size={13} color={T} />
                    <span style={{ fontSize: '11px', fontWeight: '700', color: T }}>{item.status}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Jurisdiction */}
          <div className="crm-card">
            <div className="card-header"><h3>Jurisdiction Coverage</h3></div>
            <div style={{ padding: '16px' }}>
              <div style={{ marginBottom: '14px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '7px' }}>
                  <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Coverage Strength</span>
                  <span style={{ fontSize: '12px', fontWeight: '700', color: T }}>88%</span>
                </div>
                <div className="progress-bar"><div className="progress-bar-fill" style={{ width: '88%' }} /></div>
              </div>
              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                {['Rawalpindi', 'Multan', 'Islamabad'].map((tag) => (
                  <span key={tag} className="tag-chip">{tag}</span>
                ))}
              </div>
            </div>
          </div>

          <button className="btn-primary" style={{ justifyContent: 'center', padding: '12px' }}>
            <Scale size={14} />Generate Case Report
          </button>
        </div>
      </div>
    </div>
  );
}
