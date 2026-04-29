'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Users, CheckCircle, XCircle, MapPin, Search, Settings, Activity, Database, Wifi, Lock, FileText, TrendingUp, Loader2, RefreshCw } from 'lucide-react';
import { analyticsService, lawyerService } from '@/services/api';
import type { LawyerProfile } from '@/types';
import { toast } from 'react-hot-toast';
import api from '@/services/api';

const T = '#0F766E';

const specialtyStyle: Record<string, { background: string; color: string }> = {
  Criminal:  { background: '#FFF1F2', color: '#BE123C' },
  Family:    { background: '#F5F3FF', color: '#7C3AED' },
  Civil:     { background: '#EFF6FF', color: '#1D4ED8' },
  Corporate: { background: '#F0FDF4', color: '#166534' },
  Labor:     { background: '#FFF7ED', color: '#9A3412' },
  default:   { background: '#F9FAFB', color: '#374151' },
};

interface DashStats {
  total_cases: number;
  resolved_cases: number;
  pending_cases: number;
  total_users: number;
  verified_lawyers: number;
  pending_lawyers: number;
  resolution_rate: number;
}

interface PendingLawyer {
  user_id: string;
  full_name: string;
  bar_license_no: string;
  specialization: string;
  service_city: string;
  service_province: string;
}

export default function AdminDashboard() {
  const router = useRouter();
  const [stats, setStats] = useState<DashStats | null>(null);
  const [pendingLawyers, setPendingLawyers] = useState<PendingLawyer[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [processingId, setProcessingId] = useState<string | null>(null);

  const fetchData = async () => {
    try {
      setIsLoading(true);
      const [statsRes, pendingRes] = await Promise.allSettled([
        analyticsService.getDashboard(),
        api.get<{ lawyers: PendingLawyer[] }>('/lawyers/pending'),
      ]);
      if (statsRes.status === 'fulfilled') setStats(statsRes.value.data.stats);
      if (pendingRes.status === 'fulfilled') setPendingLawyers(pendingRes.value.data.lawyers || []);
    } catch {
      // silently fail
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const handleVerify = async (userId: string, action: 'approve' | 'reject') => {
    setProcessingId(userId);
    try {
      await api.patch(`/lawyers/${userId}/verify`, { action });
      setPendingLawyers(prev => prev.filter(l => l.user_id !== userId));
      if (stats) {
        setStats(prev => prev ? {
          ...prev,
          pending_lawyers: prev.pending_lawyers - 1,
          verified_lawyers: action === 'approve' ? prev.verified_lawyers + 1 : prev.verified_lawyers,
        } : prev);
      }
      toast.success(action === 'approve' ? 'Lawyer verified successfully' : 'Lawyer application rejected');
    } catch {
      toast.error('Failed to process verification');
    } finally {
      setProcessingId(null);
    }
  };

  const statCards = [
    { label: 'Total Citizens', value: stats ? (stats.total_users - stats.verified_lawyers).toLocaleString() : '—', sub: 'Registered users', icon: Users, color: 'rgba(15,118,110,0.08)', iconColor: T },
    { label: 'Verified Lawyers', value: stats ? stats.verified_lawyers.toLocaleString() : '—', sub: `${stats?.pending_lawyers || 0} pending`, icon: CheckCircle, color: 'rgba(16,185,129,0.08)', iconColor: '#059669' },
    { label: 'Case Registry', value: stats ? stats.total_cases.toLocaleString() : '—', sub: `${stats?.pending_cases || 0} pending`, icon: FileText, color: 'rgba(99,102,241,0.08)', iconColor: '#6366F1' },
    { label: 'Resolution Rate', value: stats ? `${stats.resolution_rate}%` : '—', sub: `${stats?.resolved_cases || 0} resolved`, icon: TrendingUp, color: 'rgba(234,179,8,0.08)', iconColor: '#CA8A04' },
  ];

  return (
    <div style={{ maxWidth: '1200px' }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">System Oversight</h1>
          <p className="page-subtitle">Monitor and manage the national legal registry</p>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button className="btn-secondary" onClick={fetchData} disabled={isLoading}>
            <RefreshCw size={14} />
            Refresh
          </button>
          <button className="btn-primary" onClick={() => router.push('/dashboard/admin/settings')}>
            <Settings size={14} />Settings
          </button>
        </div>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginBottom: '24px' }} className="dash-grid-4">
        {statCards.map((stat) => (
          <div key={stat.label} className="stat-card">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
              <span style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: '500' }}>{stat.label}</span>
              <div style={{ width: '30px', height: '30px', background: stat.color, borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <stat.icon size={14} color={stat.iconColor} />
              </div>
            </div>
            <p style={{ fontSize: '26px', fontWeight: '800', color: 'var(--text-primary)', margin: '0 0 4px', letterSpacing: '-0.03em', fontFamily: 'var(--font-display)' }}>
              {isLoading ? <Loader2 size={20} className="animate-spin" style={{ color: '#9ca3af' }} /> : stat.value}
            </p>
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
              <p style={{ fontSize: '12px', color: 'var(--text-muted)', margin: 0 }}>
                {isLoading ? 'Loading...' : `${pendingLawyers.length} pending approval${pendingLawyers.length !== 1 ? 's' : ''}`}
              </p>
            </div>
            <button className="btn-secondary" style={{ fontSize: '12px' }} onClick={() => router.push('/dashboard/admin/verify')}>
              Full Registry
            </button>
          </div>

          {isLoading ? (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '48px', gap: '10px', color: 'var(--text-muted)' }}>
              <Loader2 size={16} className="animate-spin" />
              <span style={{ fontSize: '13px' }}>Loading queue...</span>
            </div>
          ) : pendingLawyers.length === 0 ? (
            <div style={{ padding: '48px 20px', textAlign: 'center' }}>
              <CheckCircle size={32} color="#10B981" style={{ marginBottom: '12px' }} />
              <p style={{ fontSize: '14px', fontWeight: '600', color: '#6b7280', margin: '0 0 4px' }}>All caught up!</p>
              <p style={{ fontSize: '12px', color: '#9ca3af', margin: 0 }}>No pending lawyer verifications</p>
            </div>
          ) : (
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
                  {pendingLawyers.slice(0, 5).map((record) => (
                    <tr key={record.user_id}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <div style={{ width: '32px', height: '32px', background: `linear-gradient(135deg, ${T}, #0D9488)`, borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontSize: '11px', fontWeight: '700', flexShrink: 0 }}>
                            {(record.full_name || 'LA').split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
                          </div>
                          <div>
                            <p style={{ fontSize: '13px', fontWeight: '600', color: 'var(--text-primary)', margin: '0 0 1px' }}>{record.full_name}</p>
                            <p style={{ fontSize: '11px', color: 'var(--text-muted)', margin: 0 }}>Advocate</p>
                          </div>
                        </div>
                      </td>
                      <td><span className="mono-id">{record.bar_license_no || '—'}</span></td>
                      <td>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--text-muted)' }}>
                          <MapPin size={11} />{record.service_city || record.service_province || '—'}
                        </span>
                      </td>
                      <td>
                        <span className="badge" style={specialtyStyle[record.specialization] || specialtyStyle.default}>
                          {record.specialization || 'General'}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: '6px' }}>
                          <button
                            onClick={() => handleVerify(record.user_id, 'approve')}
                            disabled={processingId === record.user_id}
                            style={{ display: 'flex', alignItems: 'center', gap: '4px', padding: '5px 10px', background: 'var(--primary-subtle)', border: '1px solid var(--primary-border)', borderRadius: '6px', fontSize: '11px', fontWeight: '600', color: T, cursor: 'pointer', opacity: processingId === record.user_id ? 0.5 : 1 }}
                          >
                            {processingId === record.user_id ? <Loader2 size={11} className="animate-spin" /> : <CheckCircle size={12} />}
                            Approve
                          </button>
                          <button
                            onClick={() => handleVerify(record.user_id, 'reject')}
                            disabled={processingId === record.user_id}
                            style={{ display: 'flex', alignItems: 'center', gap: '4px', padding: '5px 10px', background: '#FFF1F2', border: '1px solid #FECDD3', borderRadius: '6px', fontSize: '11px', fontWeight: '600', color: '#DC2626', cursor: 'pointer', opacity: processingId === record.user_id ? 0.5 : 1 }}
                          >
                            <XCircle size={12} />Reject
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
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
              {[
                { label: 'DB Integrity', value: '100%', icon: Database, ok: true },
                { label: 'API Latency', value: '~22ms', icon: Wifi, ok: true },
                { label: 'Auth Service', value: 'Active', icon: Lock, ok: true },
              ].map((item, i) => (
                <div key={item.label} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '11px 16px', borderBottom: i < 2 ? '1px solid var(--border)' : 'none' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <item.icon size={13} color="var(--text-muted)" />
                    <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>{item.label}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
                    <span style={{ fontSize: '12px', fontWeight: '700', color: 'var(--text-primary)' }}>{item.value}</span>
                    <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#10B981', flexShrink: 0, boxShadow: '0 0 5px rgba(16,185,129,0.5)' }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="crm-card">
            <div className="card-header"><h3>Quick Actions</h3></div>
            <div style={{ padding: '12px 16px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {[
                { label: 'Verify Lawyers', href: '/dashboard/admin/verify' },
                { label: 'Manage Users', href: '/dashboard/admin/users' },
                { label: 'View Analytics', href: '/dashboard/admin/analytics' },
                { label: 'Case Aggregation', href: '/dashboard/admin/aggregate' },
              ].map(({ label, href }) => (
                <button key={label} className="btn-secondary" style={{ justifyContent: 'flex-start', width: '100%', fontSize: '12px' }} onClick={() => router.push(href)}>
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
