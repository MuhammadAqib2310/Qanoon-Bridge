'use client';

import {
  Shield,
  Globe,
  Settings,
  Users,
  FileText,
  Database,
  Lock,
  TrendingUp,
  ChevronRight,
} from 'lucide-react';

const metrics = [
  { label: 'Total Citizens', value: '1.2M', sub: 'Registered Population', icon: Users },
  { label: 'Legal Registry', value: '45K', sub: 'Lawyer Hub', icon: FileText },
  { label: 'Case Aggregation', value: '8.9M', sub: 'Total Filings', icon: Globe },
  { label: 'Active Regions', value: '12', sub: 'Infrastructure', icon: Database },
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
      {/* Page Header */}
      <div className="page-header" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
            <Shield size={14} color="#01411C" />
            <span style={{ fontSize: '11px', fontWeight: '600', color: '#01411C', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Platform Master Control
            </span>
          </div>
          <h1 className="page-title">National Dashboard</h1>
          <p className="page-subtitle">System-wide overview across all regions and tenants</p>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button className="btn-secondary">
            <TrendingUp size={14} />
            Analytics
          </button>
          <button className="btn-primary">
            <Settings size={14} />
            Global Config
          </button>
        </div>
      </div>

      {/* Metrics */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginBottom: '24px' }}>
        {metrics.map((m) => (
          <div key={m.label} className="stat-card">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
              <span style={{ fontSize: '12px', color: '#6b7280', fontWeight: '500' }}>{m.label}</span>
              <div style={{
                width: '28px', height: '28px', background: '#f0faf4', borderRadius: '6px',
                display: 'flex', alignItems: 'center', justifyContent: 'center'
              }}>
                <m.icon size={14} color="#01411C" />
              </div>
            </div>
            <p style={{ fontSize: '24px', fontWeight: '700', color: '#111827', margin: '0 0 2px' }}>{m.value}</p>
            <p style={{ fontSize: '11px', color: '#6b7280', margin: 0 }}>{m.sub}</p>
          </div>
        ))}
      </div>

      {/* Content Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 280px', gap: '20px' }}>
        {/* Regional Table */}
        <div className="crm-card">
          <div style={{
            padding: '16px 20px', borderBottom: '1px solid #e5e7eb',
            display: 'flex', alignItems: 'center', justifyContent: 'space-between'
          }}>
            <div>
              <h2 style={{ fontSize: '14px', fontWeight: '600', color: '#111827', margin: '0 0 2px' }}>
                National Region Monitoring
              </h2>
              <p style={{ fontSize: '12px', color: '#6b7280', margin: 0 }}>
                4 provinces reporting
              </p>
            </div>
            <button className="btn-secondary" style={{ fontSize: '12px' }}>
              <Globe size={13} />
              All Regions
            </button>
          </div>
          <div style={{ overflowX: 'auto' }}>
            <table className="crm-table">
              <thead>
                <tr>
                  <th>Province</th>
                  <th>Total Cases</th>
                  <th>Counsel Strength</th>
                  <th>Growth</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {regions.map((region) => (
                  <tr key={region.name}>
                    <td style={{ fontWeight: '600', color: '#111827' }}>{region.name}</td>
                    <td>{region.cases}</td>
                    <td>{region.lawyers}</td>
                    <td>
                      <span style={{
                        padding: '2px 8px', background: '#f0faf4', border: '1px solid #dcf5e7',
                        borderRadius: '4px', fontSize: '11px', fontWeight: '600', color: '#01411C'
                      }}>
                        {region.growth}
                      </span>
                    </td>
                    <td>
                      <button style={{
                        background: 'none', border: 'none', cursor: 'pointer',
                        color: '#9ca3af', padding: '4px'
                      }}>
                        <ChevronRight size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Compute Capacity Bar */}
          <div style={{ padding: '16px 20px', borderTop: '1px solid #e5e7eb' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
              <span style={{ fontSize: '12px', color: '#6b7280' }}>Compute Capacity</span>
              <span style={{ fontSize: '12px', fontWeight: '600', color: '#111827' }}>88% Utilized</span>
            </div>
            <div style={{ height: '4px', background: '#e5e7eb', borderRadius: '4px' }}>
              <div style={{ height: '100%', width: '88%', background: '#01411C', borderRadius: '4px' }} />
            </div>
          </div>
        </div>

        {/* System Config */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div className="crm-card">
            <div style={{ padding: '14px 16px', borderBottom: '1px solid #e5e7eb' }}>
              <h3 style={{ fontSize: '13px', fontWeight: '600', color: '#111827', margin: 0 }}>System Config</h3>
            </div>
            <div style={{ padding: '8px 0' }}>
              {systemConfig.map((item, i) => (
                <div key={i} style={{
                  display: 'flex', alignItems: 'center', gap: '10px',
                  padding: '10px 16px',
                  borderBottom: i < systemConfig.length - 1 ? '1px solid #f3f4f6' : 'none',
                  cursor: 'pointer'
                }}>
                  <div style={{
                    width: '28px', height: '28px', background: '#f0faf4', borderRadius: '6px',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
                  }}>
                    <item.icon size={13} color="#01411C" />
                  </div>
                  <div>
                    <p style={{ fontSize: '12px', fontWeight: '500', color: '#111827', margin: '0 0 1px' }}>
                      {item.title}
                    </p>
                    <p style={{ fontSize: '11px', color: '#6b7280', margin: 0 }}>{item.sub}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Audit button */}
          <button className="btn-primary" style={{ justifyContent: 'center', padding: '12px' }}>
            <Shield size={14} />
            Global System Audit
          </button>

          {/* Quick stats */}
          <div className="crm-card" style={{ padding: '16px' }}>
            <h3 style={{ fontSize: '12px', fontWeight: '600', color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.05em', margin: '0 0 12px' }}>
              Platform Status
            </h3>
            {[
              { label: 'Uptime', value: '99.9%' },
              { label: 'Active Sessions', value: '1,247' },
              { label: 'API Requests/min', value: '3,400' },
            ].map((item, i) => (
              <div key={i} style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                padding: '8px 0',
                borderBottom: i < 2 ? '1px solid #f3f4f6' : 'none'
              }}>
                <span style={{ fontSize: '12px', color: '#6b7280' }}>{item.label}</span>
                <span style={{ fontSize: '12px', fontWeight: '600', color: '#111827' }}>{item.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
