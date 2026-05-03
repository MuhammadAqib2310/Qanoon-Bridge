'use client';

import { useState, useEffect } from 'react';
import {
  Database, Globe, Users, Shield, Settings, Search,
  CheckCircle, AlertCircle, Plus, Activity, MapPin,
  Loader2, RefreshCw, X, Edit2, Trash2,
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import api from '@/services/api';

interface Tenant {
  id: string;
  name: string;
  slug: string;
  domain?: string;
  plan: string;
  status: string;
  settings: Record<string, unknown>;
  created_at: string;
  user_count: number;
  case_count: number;
  lawyer_count: number;
}

const statusStyle: Record<string, { background: string; color: string }> = {
  active:     { background: '#dcf5e7', color: '#01411C' },
  trial:      { background: '#dbeafe', color: '#1e40af' },
  suspended:  { background: '#fee2e2', color: '#991b1b' },
};

const planStyle: Record<string, { background: string; color: string }> = {
  free:    { background: '#f3f4f6', color: '#374151' },
  basic:   { background: '#eff6ff', color: '#1d4ed8' },
  premium: { background: '#fef9c3', color: '#854d0e' },
};

export default function SuperAdminTenants() {
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const [editingTenant, setEditingTenant] = useState<Tenant | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [form, setForm] = useState({ name: '', slug: '', domain: '', plan: 'basic' });

  const fetchTenants = async () => {
    setIsLoading(true);
    try {
      const res = await api.get<{ tenants: Tenant[] }>('/tenants');
      setTenants(res.data.tenants || []);
    } catch {
      toast.error('Failed to load tenants');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { fetchTenants(); }, []);

  const filteredTenants = tenants.filter(t =>
    t.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    t.slug.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (t.domain || '').toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleCreate = async () => {
    if (!form.name || !form.slug) {
      toast.error('Name and slug are required');
      return;
    }
    setIsSubmitting(true);
    try {
      await api.post('/tenants', form);
      toast.success('Tenant provisioned successfully');
      setShowCreate(false);
      setForm({ name: '', slug: '', domain: '', plan: 'basic' });
      fetchTenants();
    } catch (err: any) {
      toast.error(err?.response?.data?.error || 'Failed to create tenant');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleStatusToggle = async (tenant: Tenant) => {
    const newStatus = tenant.status === 'active' ? 'suspended' : 'active';
    try {
      await api.patch(`/tenants/${tenant.id}`, { status: newStatus });
      setTenants(prev => prev.map(t => t.id === tenant.id ? { ...t, status: newStatus } : t));
      toast.success(`Tenant ${newStatus === 'active' ? 'activated' : 'suspended'}`);
    } catch {
      toast.error('Failed to update tenant status');
    }
  };

  const handleDelete = async (tenant: Tenant) => {
    if (!confirm(`Delete tenant "${tenant.name}"? This cannot be undone.`)) return;
    try {
      await api.delete(`/tenants/${tenant.id}`);
      setTenants(prev => prev.filter(t => t.id !== tenant.id));
      toast.success('Tenant deleted');
    } catch (err: any) {
      toast.error(err?.response?.data?.error || 'Failed to delete tenant');
    }
  };

  const totalUsers   = tenants.reduce((s, t) => s + (t.user_count || 0), 0);
  const totalLawyers = tenants.reduce((s, t) => s + (t.lawyer_count || 0), 0);
  const totalCases   = tenants.reduce((s, t) => s + (t.case_count || 0), 0);
  const activeTenants = tenants.filter(t => t.status === 'active').length;

  return (
    <div style={{ maxWidth: '1200px' }}>
      <div className="page-header">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
            <Database size={14} color="#0F766E" />
            <span style={{ fontSize: '11px', fontWeight: '600', color: '#0F766E', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Multi-Tenant Infrastructure
            </span>
          </div>
          <h1 className="page-title">Tenant Management</h1>
          <p className="page-subtitle">Manage regional tenants, plans, and provisioning</p>
        </div>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <button className="btn-secondary" onClick={fetchTenants} disabled={isLoading}>
            <RefreshCw size={14} style={{ animation: isLoading ? 'spin 0.7s linear infinite' : 'none' }} />
            Refresh
          </button>
          <button className="btn-primary" onClick={() => setShowCreate(true)}>
            <Plus size={14} />Provision Tenant
          </button>
        </div>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginBottom: '24px' }} className="dash-grid-4">
        {[
          { label: 'Active Tenants', value: `${activeTenants}/${tenants.length}`, icon: Database },
          { label: 'Total Users',    value: totalUsers.toLocaleString(),   icon: Users },
          { label: 'Total Lawyers',  value: totalLawyers.toLocaleString(), icon: Shield },
          { label: 'Total Cases',    value: totalCases.toLocaleString(),   icon: Globe },
        ].map(stat => (
          <div key={stat.label} className="stat-card" style={{ padding: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
              <span style={{ fontSize: '11px', color: '#6b7280', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{stat.label}</span>
              <div style={{ width: '26px', height: '26px', background: 'rgba(15,118,110,0.08)', borderRadius: '6px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <stat.icon size={13} color="#0F766E" />
              </div>
            </div>
            <p style={{ fontSize: '24px', fontWeight: '800', color: '#111827', margin: 0, letterSpacing: '-0.03em' }}>
              {isLoading ? '—' : stat.value}
            </p>
          </div>
        ))}
      </div>

      {/* Table */}
      <div className="crm-card">
        <div style={{ padding: '16px 20px', borderBottom: '1px solid #e5e7eb', display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
          <div style={{ position: 'relative', flex: 1, minWidth: '200px' }}>
            <Search size={14} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} />
            <input
              type="text"
              placeholder="Search tenants..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              style={{ width: '100%', padding: '8px 10px 8px 32px', borderRadius: '6px', border: '1px solid #e5e7eb', fontSize: '13px', outline: 'none', boxSizing: 'border-box' }}
            />
          </div>
        </div>

        {isLoading ? (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '60px', gap: '10px', color: '#6b7280' }}>
            <Loader2 size={18} style={{ animation: 'spin 0.7s linear infinite' }} />
            <span style={{ fontSize: '13px' }}>Loading tenants...</span>
          </div>
        ) : filteredTenants.length === 0 ? (
          <div style={{ padding: '60px', textAlign: 'center' }}>
            <Database size={32} color="#d1d5db" style={{ marginBottom: '12px' }} />
            <p style={{ fontSize: '14px', fontWeight: '600', color: '#6b7280', margin: 0 }}>No tenants found</p>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="crm-table">
              <thead>
                <tr>
                  <th>Tenant</th>
                  <th>Slug / Domain</th>
                  <th>Plan</th>
                  <th>Users</th>
                  <th>Lawyers</th>
                  <th>Cases</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredTenants.map(tenant => (
                  <tr key={tenant.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <div style={{ width: '32px', height: '32px', background: '#0F766E', borderRadius: '7px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '11px', fontWeight: '700', color: 'white', flexShrink: 0 }}>
                          {tenant.name.slice(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <p style={{ fontSize: '13px', fontWeight: '600', margin: 0 }}>{tenant.name}</p>
                          <p style={{ fontSize: '10px', color: '#9ca3af', margin: 0 }}>
                            {new Date(tenant.created_at).toLocaleDateString('en-PK', { year: 'numeric', month: 'short' })}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td>
                      <p style={{ fontSize: '12px', fontFamily: 'monospace', fontWeight: '600', color: '#0F766E', margin: 0 }}>{tenant.slug}</p>
                      {tenant.domain && <p style={{ fontSize: '11px', color: '#9ca3af', margin: 0 }}>{tenant.domain}</p>}
                    </td>
                    <td>
                      <span className="badge" style={planStyle[tenant.plan] || planStyle.basic}>
                        {tenant.plan?.toUpperCase()}
                      </span>
                    </td>
                    <td style={{ fontWeight: '600', fontSize: '13px' }}>{(tenant.user_count || 0).toLocaleString()}</td>
                    <td style={{ fontWeight: '600', fontSize: '13px' }}>{tenant.lawyer_count || 0}</td>
                    <td style={{ fontWeight: '600', fontSize: '13px' }}>{(tenant.case_count || 0).toLocaleString()}</td>
                    <td>
                      <span className="badge" style={statusStyle[tenant.status] || statusStyle.active}>
                        {tenant.status}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '6px' }}>
                        <button
                          onClick={() => handleStatusToggle(tenant)}
                          title={tenant.status === 'active' ? 'Suspend' : 'Activate'}
                          style={{
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            width: '28px', height: '28px', borderRadius: '6px', border: 'none',
                            background: tenant.status === 'active' ? '#FFF7ED' : 'rgba(15,118,110,0.08)',
                            color: tenant.status === 'active' ? '#9A3412' : '#0F766E',
                            cursor: 'pointer',
                          }}
                        >
                          {tenant.status === 'active' ? <AlertCircle size={13} /> : <CheckCircle size={13} />}
                        </button>
                        <button
                          onClick={() => handleDelete(tenant)}
                          title="Delete tenant"
                          style={{
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            width: '28px', height: '28px', borderRadius: '6px', border: 'none',
                            background: 'rgba(220,38,38,0.06)', color: '#DC2626',
                            cursor: 'pointer',
                          }}
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div style={{ padding: '12px 20px', borderTop: '1px solid #e5e7eb', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
          <span style={{ fontSize: '12px', color: '#6b7280' }}>{filteredTenants.length} of {tenants.length} tenants</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <CheckCircle size={12} color="#0F766E" />
              <span style={{ fontSize: '11px', color: '#0F766E', fontWeight: '600' }}>{activeTenants} Active</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <AlertCircle size={12} color="#854d0e" />
              <span style={{ fontSize: '11px', color: '#854d0e', fontWeight: '600' }}>{tenants.length - activeTenants} Other</span>
            </div>
          </div>
        </div>
      </div>

      {/* Create Tenant Modal */}
      {showCreate && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
          <div style={{ background: 'white', borderRadius: '16px', padding: '28px', width: '100%', maxWidth: '440px', boxShadow: '0 20px 60px rgba(0,0,0,0.2)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
              <h2 style={{ fontSize: '16px', fontWeight: '700', margin: 0 }}>Provision New Tenant</h2>
              <button onClick={() => setShowCreate(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#9ca3af' }}>
                <X size={18} />
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {[
                { label: 'Tenant Name *', key: 'name', placeholder: 'e.g. Punjab Region' },
                { label: 'Slug *', key: 'slug', placeholder: 'e.g. punjab (lowercase, no spaces)' },
                { label: 'Domain (optional)', key: 'domain', placeholder: 'e.g. punjab.qanoonbridge.pk' },
              ].map(field => (
                <div key={field.key}>
                  <label style={{ fontSize: '12px', fontWeight: '600', color: '#374151', display: 'block', marginBottom: '6px' }}>{field.label}</label>
                  <input
                    type="text"
                    placeholder={field.placeholder}
                    value={(form as any)[field.key]}
                    onChange={e => setForm(p => ({ ...p, [field.key]: e.target.value }))}
                    style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #e5e7eb', fontSize: '13px', outline: 'none', boxSizing: 'border-box' }}
                  />
                </div>
              ))}
              <div>
                <label style={{ fontSize: '12px', fontWeight: '600', color: '#374151', display: 'block', marginBottom: '6px' }}>Plan</label>
                <select
                  value={form.plan}
                  onChange={e => setForm(p => ({ ...p, plan: e.target.value }))}
                  style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #e5e7eb', fontSize: '13px', outline: 'none', background: 'white' }}
                >
                  <option value="free">Free</option>
                  <option value="basic">Basic</option>
                  <option value="premium">Premium</option>
                </select>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
              <button className="btn-secondary" style={{ flex: 1, justifyContent: 'center' }} onClick={() => setShowCreate(false)}>Cancel</button>
              <button className="btn-primary" style={{ flex: 1, justifyContent: 'center' }} onClick={handleCreate} disabled={isSubmitting}>
                {isSubmitting ? <Loader2 size={14} style={{ animation: 'spin 0.7s linear infinite' }} /> : <Plus size={14} />}
                {isSubmitting ? 'Creating...' : 'Create Tenant'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
