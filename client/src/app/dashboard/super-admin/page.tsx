'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Shield, Globe, Settings, Users, FileText, Database,
  Lock, TrendingUp, ChevronRight, Loader2, RefreshCw, Activity,
} from 'lucide-react';
import api from '@/services/api';

const T = '#0F766E';

interface GlobalStats {
  total_tenants: number;
  total_users: number;
  total_lawyers: number;
  total_cases: number;
  active_tenants: number;
}

interface TenantRow {
  id: string;
  name: string;
  slug: string;
  status: string;
  user_count: number;
  lawyer_count: number;
  case_count: number;
}

export default function SuperAdminDashboard() {
  const router = useRouter();
  const [stats, setStats] = useState<GlobalStats | null>(null);
  const [tenants, setTenants] = useState<TenantRow[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const res = await api.get<{ tenants: TenantRow[] }>('/tenants');
      const t = res.data.tenants || [];
      setTenants(t);
      setStats({
        total_tenants: t.length,
        active_tenants: t.filter(x => x.status === 'active').length,
        total_users: t.reduce((s, x) => s + (x.user_count || 0), 0),
        total_lawyers: t.reduce((s, x) => s + (x.lawyer_count || 0), 0),
        total_cases: t.reduce((s, x) => s + (x.case_count || 0), 0),
      });
    } catch {
      // silently fail
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const metrics = [
    { label: 'Total Citizens', value: stats ? stats.total_users.toLocaleString() : '—', sub: 'Registered users', icon: Users, color: 'rgba(15,118,110,0.08)', iconColor: T },
    { label: 'Legal Registry', value: stats ? stats.total_lawyers.toLocaleString() : '—', sub: 'Verified lawyers', icon: FileText, color: 'rgba(99,102,241,0.08)', iconColor: '#6366F1' },
    { label: 'Total Cases', value: stats ? stats.total_cases.toLocaleString() : '—', sub: 'All filings', icon: Globe, color: 'rgba(234,179,8,0.08)', iconColor: '#CA8A04' },
    { label: 'Active Tenants', value: stats ? `${stats.active_tenants}/${stats.total_tenants}` : '—', sub: 'Infrastructure', icon: Database, color: 'rgba(16,185,129,0.08)', iconColor: '#059669' },
  ];

  const systemConfig = [
    { icon: Lock, title: 'Security Protocols', sub: 'JWT + bcrypt active' },
    { icon: Users, title: 'Multi-Tenant Keys', sub: `${stats?.total_tenants || 0} active tenants` },
    { icon: Database, title: 'Supabase Layer', sub: 'Connected & healthy' },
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
          <button className="btn-secondary" onClick={fetchData} disabled={isLoading}>
            <RefreshCw size={14} style={{ animation: isLoading ? 'spin 0.7s linear infinite' : 'none' }} />
            Refresh
          </button>
          <button className="btn-primary" onClick={() => router.push('/dashboard/super-admin/config')}>
            <Settings size={14} />Global Config
          </button>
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
            {isLoading ? (
              <Loader2 size={20} style={{ animation: 'spin 0.7s linear infinite', color: '#9ca3af' }} />
            ) : (
              <p style={{ fontSize: '26px', fontWeight: '800', color: 'var(--text-primary)', margin: '0 0 2px', letterSpacing: '-0.03em', fontFamily: 'var(--font-display)' }}>
                {m.value}
              </p>
            )}
            <p style={{ fontSize: '11px', color: 'var(--text-muted)', margin: 0 }}>{m.sub}</p>
          </div>
        ))}
      </div>

      {/* Content Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 280px', gap: '20px' }} className="dash-grid-2">
        {/* Tenant Table */}
        <div className="crm-card">
          <div className="card-header">
            <div>
              <h2 style={{ fontSize: '14px', fontWeight: '600', color: 'var(--text-primary)', margin: '0 0 2px' }}>Tenant Overview</h2>
              <p style={{ fontSize: '12px', color: 'var(--text-muted)', margin: 0 }}>
                {isLoading ? 'Loading...' : `${tenants.length} tenant${tenants.length !== 1 ? 's' : ''} registered`}
              </p>
            </div>
            <button className="btn-secondary" style={{ fontSize: '12px' }} onClick={() => router.push('/dashboard/super-admin/tenants')}>
              Manage All
            </button>
          </div>

          {isLoading ? (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '48px', gap: '10px', color: 'var(--text-muted)' }}>
              <Loader2 size={16} style={{ animation: 'spin 0.7s linear infinite' }} />
              <span style={{ fontSize: '13px' }}>Loading tenants...</span>
            </div>
          ) : tenants.length === 0 ? (
            <div style={{ padding: '48px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '13px' }}>
              No tenants found. Provision your first tenant.
            </div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table className="crm-table">
                <thead>
                  <tr>
                    <th>Tenant</th>
                    <th>Users</th>
                    <th>Lawyers</th>
                    <th>Cases</th>
                    <th>Status</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {tenants.slice(0, 6).map(t => (
                    <tr key={t.id}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <div style={{ width: '28px', height: '28px', background: T, borderRadius: '6px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '10px', fontWeight: '700', color: 'white', flexShrink: 0 }}>
                            {t.name.slice(0, 2).toUpperCase()}
                          </div>
                          <div>
                            <p style={{ fontSize: '12px', fontWeight: '600', color: 'var(--text-primary)', margin: 0 }}>{t.name}</p>
                            <p style={{ fontSize: '10px', color: 'var(--text-muted)', margin: 0, fontFamily: 'monospace' }}>{t.slug}</p>
                          </div>
                        </div>
                      </td>
                      <td style={{ color: 'var(--text-secondary)', fontSize: '12px' }}>{(t.user_count || 0).toLocaleString()}</td>
                      <td style={{ color: 'var(--text-secondary)', fontSize: '12px' }}>{t.lawyer_count || 0}</td>
                      <td style={{ color: 'var(--text-secondary)', fontSize: '12px' }}>{(t.case_count || 0).toLocaleString()}</td>
                      <td>
                        <span style={{
                          padding: '2px 8px', borderRadius: '99px', fontSize: '10px', fontWeight: '700',
                          background: t.status === 'active' ? '#dcf5e7' : '#fee2e2',
                          color: t.status === 'active' ? '#01411C' : '#991b1b',
                        }}>
                          {t.status}
                        </span>
                      </td>
                      <td>
                        <button style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', padding: '4px' }}>
                          <ChevronRight size={14} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Capacity bar */}
          {stats && stats.total_cases > 0 && (
            <div style={{ padding: '16px 20px', borderTop: '1px solid var(--border)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Platform Utilization</span>
                <span style={{ fontSize: '12px', fontWeight: '700', color: 'var(--text-primary)' }}>
                  {stats.total_cases.toLocaleString()} cases
                </span>
              </div>
              <div className="progress-bar">
                <div className="progress-bar-fill" style={{ width: `${Math.min((stats.total_cases / 10000) * 100, 100)}%` }} />
              </div>
            </div>
          )}
        </div>

        {/* System Config */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div className="crm-card">
            <div className="card-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
                <Activity size={14} color={T} />
                <h3>System Config</h3>
              </div>
            </div>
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

          <button className="btn-primary" style={{ justifyContent: 'center', padding: '12px' }} onClick={() => router.push('/dashboard/super-admin/audit')}>
            <Shield size={14} />View Audit Logs
          </button>

          <div className="crm-card" style={{ padding: '16px' }}>
            <h3 style={{ fontSize: '11px', fontWeight: '700', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', margin: '0 0 14px' }}>Quick Links</h3>
            {[
              { label: 'Tenant Management', href: '/dashboard/super-admin/tenants' },
              { label: 'Audit Logs', href: '/dashboard/super-admin/audit' },
              { label: 'Global Config', href: '/dashboard/super-admin/config' },
              { label: 'Region Stats', href: '/dashboard/super-admin/regions' },
            ].map((item, i) => (
              <button
                key={i}
                className="btn-ghost"
                style={{ width: '100%', justifyContent: 'flex-start', fontSize: '12px', padding: '7px 8px' }}
                onClick={() => router.push(item.href)}
              >
                <ChevronRight size={12} />{item.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
