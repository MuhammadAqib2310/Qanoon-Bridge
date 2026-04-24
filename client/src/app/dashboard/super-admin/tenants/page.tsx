'use client';

import { useState } from 'react';
import {
  Database,
  Globe,
  Users,
  Shield,
  Settings,
  Search,
  CheckCircle,
  AlertCircle,
  Plus,
  Activity,
  MapPin
} from 'lucide-react';
import { toast } from 'react-hot-toast';

interface Tenant {
  id: string;
  name: string;
  region: string;
  province: string;
  status: 'Active' | 'Provisioning' | 'Maintenance';
  users: number;
  lawyers: number;
  cases: number;
  dbSchema: string;
  lastSync: string;
}

const statusStyle: Record<string, { background: string; color: string }> = {
  Active: { background: '#dcf5e7', color: '#01411C' },
  Provisioning: { background: '#dbeafe', color: '#1e40af' },
  Maintenance: { background: '#fef9c3', color: '#854d0e' },
};

function getRegionCode(region: string) {
  if (region.length <= 3) return region.toUpperCase();
  const words = region.trim().split(/\s+/);
  if (words.length > 1) return words.map(w => w[0]).join('').slice(0, 3).toUpperCase();
  return region.slice(0, 3).toUpperCase();
}

export default function SuperAdminTenants() {
  const [searchQuery, setSearchQuery] = useState('');

  const tenants: Tenant[] = [
    { id: 'TN-PB', name: 'Punjab Region', region: 'Punjab', province: 'Punjab', status: 'Active', users: 8500, lawyers: 280, cases: 4500, dbSchema: 'tenant_punjab', lastSync: '2 min ago' },
    { id: 'TN-SD', name: 'Sindh Region', region: 'Sindh', province: 'Sindh', status: 'Active', users: 5200, lawyers: 180, cases: 3200, dbSchema: 'tenant_sindh', lastSync: '5 min ago' },
    { id: 'TN-KP', name: 'KPK Region', region: 'KPK', province: 'Khyber Pakhtunkhwa', status: 'Active', users: 2800, lawyers: 95, cases: 1800, dbSchema: 'tenant_kpk', lastSync: '3 min ago' },
    { id: 'TN-BL', name: 'Balochistan Region', region: 'Balochistan', province: 'Balochistan', status: 'Provisioning', users: 900, lawyers: 32, cases: 450, dbSchema: 'tenant_balochistan', lastSync: '8 min ago' },
    { id: 'TN-ICT', name: 'Federal Capital', region: 'ICT', province: 'Islamabad', status: 'Active', users: 3100, lawyers: 120, cases: 1200, dbSchema: 'tenant_ict', lastSync: '1 min ago' },
    { id: 'TN-GB', name: 'Gilgit-Baltistan', region: 'GB', province: 'Gilgit-Baltistan', status: 'Maintenance', users: 340, lawyers: 12, cases: 85, dbSchema: 'tenant_gb', lastSync: '15 min ago' },
  ];

  const filteredTenants = tenants.filter(t =>
    t.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    t.region.toLowerCase().includes(searchQuery.toLowerCase()) ||
    t.id.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const totalUsers = tenants.reduce((sum, t) => sum + t.users, 0);
  const totalLawyers = tenants.reduce((sum, t) => sum + t.lawyers, 0);
  const totalCases = tenants.reduce((sum, t) => sum + t.cases, 0);
  const activeTenants = tenants.filter(t => t.status === 'Active').length;

  return (
    <div style={{ maxWidth: '1200px' }}>
      {/* Header */}
      <div className="page-header">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
            <Database size={14} color="#01411C" />
            <span style={{ fontSize: '11px', fontWeight: '600', color: '#01411C', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Multi-Tenant Infrastructure
            </span>
          </div>
          <h1 className="page-title">Tenant Management</h1>
          <p className="page-subtitle">Manage regional database schemas, isolations, and tenant provisioning</p>
        </div>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <button className="btn-secondary" onClick={() => toast.success('Running health check across all tenants...')}>
            <Activity size={14} />
            Health Check
          </button>
          <button className="btn-primary">
            <Plus size={14} />
            Provision Tenant
          </button>
        </div>
      </div>

      {/* Aggregate Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginBottom: '24px' }}>
        {[
          { label: 'Active Tenants', value: `${activeTenants}/${tenants.length}`, icon: Database },
          { label: 'Total Users', value: totalUsers.toLocaleString(), icon: Users },
          { label: 'Total Lawyers', value: totalLawyers.toLocaleString(), icon: Shield },
          { label: 'Total Cases', value: totalCases.toLocaleString(), icon: Globe },
        ].map((stat) => (
          <div key={stat.label} className="stat-card">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
              <span style={{ fontSize: '12px', color: '#6b7280', fontWeight: '500' }}>{stat.label}</span>
              <div style={{ width: '28px', height: '28px', background: '#f0faf4', borderRadius: '6px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <stat.icon size={14} color="#01411C" />
              </div>
            </div>
            <p style={{ fontSize: '24px', fontWeight: '700', color: '#111827', margin: 0 }}>{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Tenant Table */}
      <div className="crm-card">
        <div style={{ padding: '16px 20px', borderBottom: '1px solid #e5e7eb', display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
          <div style={{ position: 'relative', flex: 1, minWidth: '200px' }}>
            <Search size={14} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} />
            <input
              type="text"
              placeholder="Search tenants by name or region..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{ width: '100%', padding: '8px 10px 8px 32px', borderRadius: '6px', border: '1px solid #e5e7eb', fontSize: '13px', outline: 'none', boxSizing: 'border-box' }}
            />
          </div>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table className="crm-table">
            <thead>
              <tr>
                <th>Tenant</th>
                <th>Province</th>
                <th>Users</th>
                <th>Lawyers</th>
                <th>Cases</th>
                <th>DB Schema</th>
                <th>Status</th>
                <th>Last Sync</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {filteredTenants.map((tenant) => (
                <tr key={tenant.id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <div style={{ width: '32px', height: '32px', background: '#01411C', borderRadius: '6px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '10px', fontWeight: '700', color: 'white', flexShrink: 0 }}>
                        {getRegionCode(tenant.region)}
                      </div>
                      <div>
                        <p style={{ fontSize: '13px', fontWeight: '600', margin: 0 }}>{tenant.name}</p>
                        <p style={{ fontSize: '11px', color: '#9ca3af', margin: 0, fontFamily: 'monospace' }}>{tenant.id}</p>
                      </div>
                    </div>
                  </td>
                  <td>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#6b7280', fontSize: '13px' }}>
                      <MapPin size={11} />
                      {tenant.province}
                    </span>
                  </td>
                  <td style={{ fontWeight: '600' }}>{tenant.users.toLocaleString()}</td>
                  <td style={{ fontWeight: '600' }}>{tenant.lawyers}</td>
                  <td style={{ fontWeight: '600' }}>{tenant.cases.toLocaleString()}</td>
                  <td>
                    <span style={{ fontSize: '11px', fontFamily: 'monospace', padding: '2px 8px', background: '#f9fafb', border: '1px solid #e5e7eb', borderRadius: '4px' }}>
                      {tenant.dbSchema}
                    </span>
                  </td>
                  <td>
                    <span className="badge" style={statusStyle[tenant.status]}>{tenant.status}</span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#6b7280' }}>
                      <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: tenant.status === 'Active' ? '#01411C' : '#fbbf24', flexShrink: 0 }} />
                      <span style={{ fontSize: '11px' }}>{tenant.lastSync}</span>
                    </div>
                  </td>
                  <td>
                    <button
                      onClick={() => toast.success(`Opening ${tenant.name} tenant controls...`)}
                      style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#9ca3af', padding: '4px' }}
                    >
                      <Settings size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div style={{ padding: '12px 20px', borderTop: '1px solid #e5e7eb', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
          <span style={{ fontSize: '12px', color: '#6b7280' }}>{filteredTenants.length} of {tenants.length} tenants</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <CheckCircle size={12} color="#01411C" />
              <span style={{ fontSize: '11px', color: '#01411C', fontWeight: '600' }}>{activeTenants} Active</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <AlertCircle size={12} color="#854d0e" />
              <span style={{ fontSize: '11px', color: '#854d0e', fontWeight: '600' }}>{tenants.length - activeTenants} Other</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
