'use client';

import { Shield, Globe, Settings, Users, FileText, Database, Lock, TrendingUp, ChevronRight } from 'lucide-react';

const T = '#0F766E';
const G = '#D4AF37';

const metrics = [
  { label: 'Total Citizens', value: '1.2M', sub: 'Registered Population', icon: Users, color: 'rgba(15,118,110,0.08)', iconColor: T },
  { label: 'Legal Registry', value: '45K', sub: 'Lawyer Hub', icon: FileText, color: 'rgba(99,102,241,0.08)', iconColor: '#6366F1' },
  { label: 'Case Aggregation', value: '8.9M', sub: 'Total Filings', icon: Globe, color: 'rgba(234,179,8,0.08)', iconColor: '#CA8A04' },
  { label: 'Active Regions', value: '12', sub: 'Infrastructure', icon: Database, color: 'rgba(16,185,129,0.08)', iconColor: '#059669' },
];

export default function SuperAdminDashboard() {
  const regions = [
    { name: 'Punjab', cases: '4,500', lawyers: '1,200', growth: '+12%' },
    { name: 'Sindh', cases: '3,200', lawyers: '800', growth: '+8%' },
    { name: 'KPK', cases: '1,800', lawyers: '450', growth: '+5%' },
    { name: 'Balochistan', cases: '450', lawyers: '120', growth: '+2%' },
  ];

  const systemConfig = [
    { icon: Lock, title: 'Security Protocols', sub: 'Latest audit passed' },
    { icon: Users, title: 'Multi-Tenant Keys', sub: '45 active tenants' },
    { icon: Database, title: 'PostGIS Layer', sub: 'Geo-data optimized' },
  ];

  return (
    <div style={{ maxWidth: '1200px' }}>
      <div className="page-header">
        <div>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '4px 12px', borderRadius: '99px', marginBottom: '8px', background: `rgba(15,118,110,0.08)`, border: `1px solid rgba(15,118,110,0.2)` }}>
            <Shield size={12} color={T} />
            <span style={{ fontSize: '10.5px', fontWeight: '700', color: T, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Platform Master Control</span>
          </div>
          <h1 className="page-title">National Dashboard</h1>
          <p className="page-subtitle">System-wide overview across all regions and tenants</p>
        </div>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <button className="btn-secondary"><TrendingUp size={14} />Analytics</button>
          <button className="btn-primary"><Settings size={14} />Global Config</button>
        </div>
      </div>

      {/* Metrics */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginBottom: '24px' }} className="dash-grid-4">
        {metrics.map((m) => (
          <div key={m.label} className="stat-card">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
              <span style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: '500' }}>{m.label}</span>
              <div style={{ width: '30px', height: '30px', background: m.color, borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <m.icon size={14} color={m.iconColor} />
              </div>
            </div>
            <p style={{ fontSize: '26px', fontWeight: '800', color: 'var(--text-primary)', margin: '0 0 2px', letterSpacing: '-0.03em', fontFamily: 'var(--font-display)' }}>{m.value}</p>
            <p style={{ fontSize: '11px', color: 'var(--text-muted)', margin: 0 }}>{m.sub}</p>
          </div>
        ))}
      </div>

      {/* Content Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 280px', gap: '20px' }} className="dash-grid-2">
        {/* Regional Table */}
        <div className="crm-card">
          <div className="card-header">
            <div>
              <h2 style={{ fontSize: '14px', fontWeight: '600', color: 'var(--text-primary)', margin: '0 0 2px' }}>National Region Monitoring</h2>
              <p style={{ fontSize: '12px', color: 'var(--text-muted)', margin: 0 }}>4 provinces reporting</p>
            </div>
            <button className="btn-secondary" style={{ fontSize: '12px' }}><Globe size={13} />All Regions</button>
          </div>
          <div style={{ overflowX: 'auto' }}>
            <table className="crm-table">
              <thead><tr><th>Province</th><th>Total Cases</th><th>Counsel Strength</th><th>Growth</th><th></th></tr></thead>
              <tbody>
                {regions.map((region) => (
                  <tr key={region.name}>
                    <td style={{ fontWeight: '600', color: 'var(--text-primary)' }}>{region.name}</td>
                    <td style={{ color: 'var(--text-secondary)' }}>{region.cases}</td>
                    <td style={{ color: 'var(--text-secondary)' }}>{region.lawyers}</td>
                    <td>
                      <span style={{ padding: '3px 10px', background: 'var(--primary-subtle)', border: '1px solid var(--primary-border)', borderRadius: '99px', fontSize: '11px', fontWeight: '700', color: T }}>
                        {region.growth}
                      </span>
                    </td>
                    <td><button style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', padding: '4px' }}><ChevronRight size={14} /></button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div style={{ padding: '16px 20px', borderTop: '1px solid var(--border)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
              <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Compute Capacity</span>
              <span style={{ fontSize: '12px', fontWeight: '700', color: 'var(--text-primary)' }}>88% Utilized</span>
            </div>
            <div className="progress-bar"><div className="progress-bar-fill" style={{ width: '88%' }} /></div>
          </div>
        </div>

        {/* System Config */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div className="crm-card">
            <div className="card-header"><h3>System Config</h3></div>
            <div style={{ padding: '4px 0' }}>
              {systemConfig.map((item, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '11px 16px', borderBottom: i < systemConfig.length - 1 ? '1px solid var(--border)' : 'none', cursor: 'pointer' }}>
                  <div style={{ width: '30px', height: '30px', background: `rgba(15,118,110,0.08)`, borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, border: `1px solid rgba(15,118,110,0.15)` }}>
                    <item.icon size={13} color={T} />
                  </div>
                  <div>
                    <p style={{ fontSize: '12px', fontWeight: '600', color: 'var(--text-primary)', margin: '0 0 1px' }}>{item.title}</p>
                    <p style={{ fontSize: '11px', color: 'var(--text-muted)', margin: 0 }}>{item.sub}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <button className="btn-primary" style={{ justifyContent: 'center', padding: '12px' }}>
            <Shield size={14} />Global System Audit
          </button>

          <div className="crm-card" style={{ padding: '16px' }}>
            <h3 style={{ fontSize: '11px', fontWeight: '700', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', margin: '0 0 14px' }}>Platform Status</h3>
            {[{ label: 'Uptime', value: '99.9%' }, { label: 'Active Sessions', value: '1,247' }, { label: 'API Requests/min', value: '3,400' }].map((item, i) => (
              <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '9px 0', borderBottom: i < 2 ? '1px solid var(--border)' : 'none' }}>
                <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{item.label}</span>
                <span style={{ fontSize: '12px', fontWeight: '700', color: 'var(--text-primary)' }}>{item.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
