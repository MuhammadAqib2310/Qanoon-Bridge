'use client';

import {
  Users,
  CheckCircle,
  XCircle,
  MapPin,
  Search,
  Settings,
  Activity,
  Database,
  Wifi,
  Lock,
  FileText,
  TrendingUp,
} from 'lucide-react';

const stats = [
  { label: 'Total Citizens', value: '12,045', sub: '+8.2% this month', icon: Users },
  { label: 'Verified Lawyers', value: '450', sub: '+3.1% this month', icon: CheckCircle },
  { label: 'Case Registry', value: '1,023', sub: '+12.5% this month', icon: FileText },
  { label: 'Resolution Rate', value: '94%', sub: '+2.4% this month', icon: TrendingUp },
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
  Criminal: { background: '#fee2e2', color: '#991b1b' },
  Family: { background: '#f3e8ff', color: '#7c3aed' },
  Civil: { background: '#dbeafe', color: '#1e40af' },
};

export default function AdminDashboard() {
  return (
    <div style={{ maxWidth: '1200px' }}>
      {/* Page Header */}
      <div className="page-header" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h1 className="page-title">System Oversight</h1>
          <p className="page-subtitle">Monitor and manage the national legal registry</p>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button className="btn-secondary">
            <Search size={14} />
            Unified Search
          </button>
          <button className="btn-primary">
            <Settings size={14} />
            Tenant Config
          </button>
        </div>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginBottom: '24px' }}>
        {stats.map((stat) => (
          <div key={stat.label} className="stat-card">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
              <span style={{ fontSize: '12px', color: '#6b7280', fontWeight: '500' }}>{stat.label}</span>
              <div style={{
                width: '28px', height: '28px', background: '#f0faf4', borderRadius: '6px',
                display: 'flex', alignItems: 'center', justifyContent: 'center'
              }}>
                <stat.icon size={14} color="#01411C" />
              </div>
            </div>
            <p style={{ fontSize: '24px', fontWeight: '700', color: '#111827', margin: '0 0 4px' }}>{stat.value}</p>
            <p style={{ fontSize: '11px', color: '#01411C', margin: 0 }}>{stat.sub}</p>
          </div>
        ))}
      </div>

      {/* Main Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 280px', gap: '20px' }}>
        {/* Verification Queue Table */}
        <div className="crm-card">
          <div style={{
            padding: '16px 20px', borderBottom: '1px solid #e5e7eb',
            display: 'flex', alignItems: 'center', justifyContent: 'space-between'
          }}>
            <div>
              <h2 style={{ fontSize: '14px', fontWeight: '600', color: '#111827', margin: '0 0 2px' }}>
                Lawyer Verification Queue
              </h2>
              <p style={{ fontSize: '12px', color: '#6b7280', margin: 0 }}>
                3 pending approvals
              </p>
            </div>
            <button className="btn-secondary" style={{ fontSize: '12px' }}>Full Registry</button>
          </div>
          <div style={{ overflowX: 'auto' }}>
            <table className="crm-table">
              <thead>
                <tr>
                  <th>Practitioner</th>
                  <th>Bar ID</th>
                  <th>Jurisdiction</th>
                  <th>Specialty</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {pendingLawyers.map((record) => (
                  <tr key={record.bar}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <div style={{
                          width: '30px', height: '30px', background: '#01411C',
                          borderRadius: '6px', display: 'flex', alignItems: 'center',
                          justifyContent: 'center', color: 'white', fontSize: '11px',
                          fontWeight: '700', flexShrink: 0
                        }}>
                          {record.initials}
                        </div>
                        <div>
                          <p style={{ fontSize: '13px', fontWeight: '500', color: '#111827', margin: '0 0 1px' }}>
                            {record.name}
                          </p>
                          <p style={{ fontSize: '11px', color: '#9ca3af', margin: 0 }}>Advocate</p>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span style={{ fontFamily: 'monospace', fontSize: '12px', color: '#6b7280' }}>
                        {record.bar}
                      </span>
                    </td>
                    <td>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#6b7280' }}>
                        <MapPin size={11} />
                        {record.district}
                      </span>
                    </td>
                    <td>
                      <span className="badge" style={specialtyStyle[record.specialty] || {}}>
                        {record.specialty}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '6px' }}>
                        <button style={{
                          display: 'flex', alignItems: 'center', gap: '4px',
                          padding: '4px 10px', background: '#f0faf4',
                          border: '1px solid #dcf5e7', borderRadius: '4px',
                          fontSize: '11px', fontWeight: '500', color: '#01411C', cursor: 'pointer'
                        }}>
                          <CheckCircle size={12} />
                          Approve
                        </button>
                        <button style={{
                          display: 'flex', alignItems: 'center', gap: '4px',
                          padding: '4px 10px', background: '#fef2f2',
                          border: '1px solid #fecaca', borderRadius: '4px',
                          fontSize: '11px', fontWeight: '500', color: '#dc2626', cursor: 'pointer'
                        }}>
                          <XCircle size={12} />
                          Reject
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
          {/* System Health */}
          <div className="crm-card">
            <div style={{ padding: '14px 16px', borderBottom: '1px solid #e5e7eb', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Activity size={14} color="#01411C" />
              <h3 style={{ fontSize: '13px', fontWeight: '600', color: '#111827', margin: 0 }}>
                System Health
              </h3>
            </div>
            <div style={{ padding: '8px 0' }}>
              {systemHealth.map((item, i) => (
                <div key={item.label} style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  padding: '10px 16px',
                  borderBottom: i < systemHealth.length - 1 ? '1px solid #f3f4f6' : 'none'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <item.icon size={13} color="#6b7280" />
                    <span style={{ fontSize: '12px', color: '#374151' }}>{item.label}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span style={{ fontSize: '12px', fontWeight: '600', color: '#111827' }}>{item.value}</span>
                    <span style={{
                      width: '6px', height: '6px', borderRadius: '50%',
                      background: item.ok ? '#01411C' : '#dc2626', flexShrink: 0
                    }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Districts */}
          <div className="crm-card">
            <div style={{ padding: '14px 16px', borderBottom: '1px solid #e5e7eb' }}>
              <h3 style={{ fontSize: '13px', fontWeight: '600', color: '#111827', margin: 0 }}>Districts</h3>
            </div>
            <div style={{ padding: '14px 16px', display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
              {['Lahore', 'Karachi', 'Islamabad', 'Rawalpindi', 'Multan', 'Peshawar'].map((tag) => (
                <span key={tag} style={{
                  padding: '3px 10px', background: '#f9fafb', border: '1px solid #e5e7eb',
                  borderRadius: '4px', fontSize: '11px', color: '#374151', cursor: 'pointer'
                }}>
                  {tag}
                </span>
              ))}
            </div>
          </div>

          {/* Report */}
          <button className="btn-primary" style={{ justifyContent: 'center', padding: '12px' }}>
            Generate Registry Report
          </button>
        </div>
      </div>
    </div>
  );
}
