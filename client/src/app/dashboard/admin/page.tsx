'use client';

import { Users, CheckCircle, XCircle, MapPin, Search, Settings, Activity, Database, Wifi, Lock, FileText, TrendingUp } from 'lucide-react';

const T = '#0F766E';

const stats = [
  { label: 'Total Citizens', value: '12,045', sub: '+8.2% this month', icon: Users, color: 'rgba(15,118,110,0.08)', iconColor: T },
  { label: 'Verified Lawyers', value: '450', sub: '+3.1% this month', icon: CheckCircle, color: 'rgba(16,185,129,0.08)', iconColor: '#059669' },
  { label: 'Case Registry', value: '1,023', sub: '+12.5% this month', icon: FileText, color: 'rgba(99,102,241,0.08)', iconColor: '#6366F1' },
  { label: 'Resolution Rate', value: '94%', sub: '+2.4% this month', icon: TrendingUp, color: 'rgba(234,179,8,0.08)', iconColor: '#CA8A04' },
];

const pendingLawyers = [
  { name: 'Sabir Ahmed', district: 'Lahore', bar: 'PBC-1029', specialty: 'Criminal', initials: 'SA' },
  { name: 'Faiza Noor', district: 'Karachi', bar: 'SBC-4021', specialty: 'Family', initials: 'FN' },
  { name: 'Usman Ghani', district: 'Peshawar', bar: 'KBC-5012', specialty: 'Civil', initials: 'UG' },
];

const systemHealth = [
  { label: 'DB Integrity', value: '100%', status: 'Stable', icon: Database, ok: true },
  { label: 'Request Latency', value: '22ms', status: 'Optimal', icon: Wifi, ok: true },
  { label: 'Auth Handlers', value: 'Active', status: 'Secure', icon: Lock, ok: true },
];

const specialtyStyle: Record<string, { background: string; color: string }> = {
  Criminal: { background: '#FFF1F2', color: '#BE123C' },
  Family:   { background: '#F5F3FF', color: '#7C3AED' },
  Civil:    { background: '#EFF6FF', color: '#1D4ED8' },
};

export default function AdminDashboard() {
  return (
    <div style={{ maxWidth: '1200px' }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">System Oversight</h1>
          <p className="page-subtitle">Monitor and manage the national legal registry</p>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button className="btn-secondary"><Search size={14} />Unified Search</button>
          <button className="btn-primary"><Settings size={14} />Tenant Config</button>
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
            <p style={{ fontSize: '26px', fontWeight: '800', color: 'var(--text-primary)', margin: '0 0 4px', letterSpacing: '-0.03em', fontFamily: 'var(--font-display)' }}>{stat.value}</p>
            <p style={{ fontSize: '11px', color: T, margin: 0, fontWeight: '600' }}>{stat.sub}</p>
          </div>
        ))}
      </div>

      {/* Main Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 280px', gap: '20px' }} className="dash-grid-2">
        {/* Verification Queue */}
        <div className="crm-card">
          <div className="card-header">
            <div>
              <h2 style={{ fontSize: '14px', fontWeight: '600', color: 'var(--text-primary)', margin: '0 0 2px' }}>Lawyer Verification Queue</h2>
              <p style={{ fontSize: '12px', color: 'var(--text-muted)', margin: 0 }}>3 pending approvals</p>
            </div>
            <button className="btn-secondary" style={{ fontSize: '12px' }}>Full Registry</button>
          </div>
          <div style={{ overflowX: 'auto' }}>
            <table className="crm-table">
              <thead><tr><th>Practitioner</th><th>Bar ID</th><th>Jurisdiction</th><th>Specialty</th><th>Actions</th></tr></thead>
              <tbody>
                {pendingLawyers.map((record) => (
                  <tr key={record.bar}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <div style={{ width: '32px', height: '32px', background: `linear-gradient(135deg, ${T}, #0D9488)`, borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontSize: '11px', fontWeight: '700', flexShrink: 0 }}>
                          {record.initials}
                        </div>
                        <div>
                          <p style={{ fontSize: '13px', fontWeight: '600', color: 'var(--text-primary)', margin: '0 0 1px' }}>{record.name}</p>
                          <p style={{ fontSize: '11px', color: 'var(--text-muted)', margin: 0 }}>Advocate</p>
                        </div>
                      </div>
                    </td>
                    <td><span className="mono-id">{record.bar}</span></td>
                    <td><span style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--text-muted)' }}><MapPin size={11} />{record.district}</span></td>
                    <td><span className="badge" style={specialtyStyle[record.specialty] || {}}>{record.specialty}</span></td>
                    <td>
                      <div style={{ display: 'flex', gap: '6px' }}>
                        <button style={{ display: 'flex', alignItems: 'center', gap: '4px', padding: '5px 10px', background: 'var(--primary-subtle)', border: '1px solid var(--primary-border)', borderRadius: '6px', fontSize: '11px', fontWeight: '600', color: T, cursor: 'pointer' }}>
                          <CheckCircle size={12} />Approve
                        </button>
                        <button style={{ display: 'flex', alignItems: 'center', gap: '4px', padding: '5px 10px', background: '#FFF1F2', border: '1px solid #FECDD3', borderRadius: '6px', fontSize: '11px', fontWeight: '600', color: '#DC2626', cursor: 'pointer' }}>
                          <XCircle size={12} />Reject
                        </button>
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
          <div className="crm-card">
            <div className="card-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Activity size={14} color={T} />
                <h3>System Health</h3>
              </div>
            </div>
            <div style={{ padding: '4px 0' }}>
              {systemHealth.map((item, i) => (
                <div key={item.label} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '11px 16px', borderBottom: i < systemHealth.length - 1 ? '1px solid var(--border)' : 'none' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <item.icon size={13} color="var(--text-muted)" />
                    <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>{item.label}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
                    <span style={{ fontSize: '12px', fontWeight: '700', color: 'var(--text-primary)' }}>{item.value}</span>
                    <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: item.ok ? '#10B981' : '#DC2626', flexShrink: 0, boxShadow: item.ok ? '0 0 5px rgba(16,185,129,0.5)' : 'none' }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="crm-card">
            <div className="card-header"><h3>Districts</h3></div>
            <div style={{ padding: '14px 16px', display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
              {['Lahore', 'Karachi', 'Islamabad', 'Rawalpindi', 'Multan', 'Peshawar'].map((tag) => (
                <span key={tag} className="tag-chip" style={{ cursor: 'pointer' }}>{tag}</span>
              ))}
            </div>
          </div>

          <button className="btn-primary" style={{ justifyContent: 'center', padding: '12px' }}>Generate Registry Report</button>
        </div>
      </div>
    </div>
  );
}
