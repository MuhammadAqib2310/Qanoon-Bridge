'use client';

import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { FileText, MapPin, ChevronRight, CheckCircle, Scale, Plus, Star, TrendingUp, Briefcase, Globe, Loader2, RefreshCw } from 'lucide-react';
import api from '@/services/api';
import type { Case } from '@/types';

const T = '#0F766E';

const statusStyle: Record<string, { background: string; color: string }> = {
  in_progress:  { background: '#EFF6FF', color: '#1D4ED8' },
  assigned:     { background: '#EFF6FF', color: '#1D4ED8' },
  submitted:    { background: '#FEFCE8', color: '#854D0E' },
  under_review: { background: '#FEFCE8', color: '#854D0E' },
  resolved:     { background: '#F0FDFA', color: '#0F766E' },
  closed:       { background: '#F9FAFB', color: '#6B7280' },
};

interface LawyerProfile {
  verification_status?: string;
  specialization?: string;
  experience_years?: number;
  service_city?: string;
  service_province?: string;
  rating?: number;
  cases_handled?: number;
  service_areas?: { city: string; province: string }[];
}

export default function LawyerDashboard() {
  const { user } = useAuth();
  const router = useRouter();
  const [cases, setCases] = useState<Case[]>([]);
  const [profile, setProfile] = useState<LawyerProfile>({});
  const [isLoading, setIsLoading] = useState(true);

  const fetchData = async () => {
    if (!user) return;
    try {
      setIsLoading(true);
      const [casesRes, profileRes] = await Promise.allSettled([
        api.get<{ cases: Case[] }>(`/lawyers/${user.id}/cases`),
        api.get<{ lawyer: LawyerProfile }>(`/lawyers/${user.id}`),
      ]);
      if (casesRes.status === 'fulfilled') setCases(casesRes.value.data.cases || []);
      if (profileRes.status === 'fulfilled') setProfile(profileRes.value.data.lawyer || {});
    } catch {
      // silently fail, show empty state
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, [user]);

  const activeCases = cases.filter(c => ['assigned', 'in_progress', 'under_review'].includes(c.status));
  const resolvedCases = cases.filter(c => c.status === 'resolved');
  const serviceAreas = profile.service_areas || [];

  const stats = [
    { label: 'Assigned Cases', value: isLoading ? '—' : cases.length.toString(), icon: Briefcase, color: 'rgba(15,118,110,0.08)', iconColor: T },
    { label: 'Districts Covered', value: isLoading ? '—' : serviceAreas.length.toString(), icon: Globe, color: 'rgba(99,102,241,0.08)', iconColor: '#6366F1' },
    { label: 'Platform Rating', value: isLoading ? '—' : (profile.rating ? profile.rating.toFixed(1) : '—'), icon: Star, color: 'rgba(234,179,8,0.08)', iconColor: '#CA8A04' },
    { label: 'Resolved', value: isLoading ? '—' : resolvedCases.length.toString(), icon: TrendingUp, color: 'rgba(16,185,129,0.08)', iconColor: '#059669' },
  ];

  const formatDate = (d: string) =>
    d ? new Date(d).toLocaleDateString('en-PK', { month: 'short', day: 'numeric', year: 'numeric' }) : '—';

  const formatStatus = (s: string) => s.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());

  const isVerified = profile.verification_status === 'verified';

  return (
    <div style={{ maxWidth: '1200px' }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">{user?.full_name || 'Lawyer'}</h1>
          <p className="page-subtitle">
            {isVerified ? '✅ Verified Legal Practitioner' : '⏳ Verification Pending'}
            {profile.specialization ? ` · ${profile.specialization}` : ''}
          </p>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button className="btn-secondary" onClick={() => router.push('/dashboard/lawyer/coverage')}>
            <MapPin size={14} />Area Coverage
          </button>
          <button className="btn-secondary" onClick={fetchData} disabled={isLoading}>
            <RefreshCw size={14} />
          </button>
          <button className="btn-primary" onClick={() => router.push('/dashboard/lawyer/cases')}>
            <Scale size={14} />View Docket
          </button>
        </div>
      </div>

      {/* Verification Banner */}
      {!isLoading && !isVerified && (
        <div style={{
          padding: '14px 20px', marginBottom: '20px',
          background: '#fefce8', border: '1px solid #fde68a', borderRadius: '10px',
          display: 'flex', alignItems: 'center', gap: '12px',
        }}>
          <span style={{ fontSize: '20px' }}>⏳</span>
          <div>
            <p style={{ fontSize: '13px', fontWeight: '700', color: '#92400e', margin: 0 }}>
              Account Pending Verification
            </p>
            <p style={{ fontSize: '12px', color: '#92400e', margin: 0, opacity: 0.8 }}>
              An admin will review your Bar Council credentials. You'll be notified once verified.
            </p>
          </div>
        </div>
      )}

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
            <p style={{ fontSize: '26px', fontWeight: '800', color: 'var(--text-primary)', margin: 0, letterSpacing: '-0.03em', fontFamily: 'var(--font-display)' }}>
              {stat.value}
            </p>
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
              <p style={{ fontSize: '12px', color: 'var(--text-muted)', margin: 0 }}>
                {isLoading ? 'Loading...' : `${activeCases.length} active case${activeCases.length !== 1 ? 's' : ''}`}
              </p>
            </div>
            <button className="btn-secondary" style={{ fontSize: '12px' }} onClick={() => router.push('/dashboard/lawyer/cases')}>
              View All Cases
            </button>
          </div>

          {isLoading ? (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '48px', gap: '10px', color: 'var(--text-muted)' }}>
              <Loader2 size={16} className="animate-spin" />
              <span style={{ fontSize: '13px' }}>Loading cases...</span>
            </div>
          ) : activeCases.length === 0 ? (
            <div style={{ padding: '48px 20px', textAlign: 'center' }}>
              <Scale size={32} color="#d1d5db" style={{ marginBottom: '12px' }} />
              <p style={{ fontSize: '14px', fontWeight: '600', color: '#6b7280', margin: '0 0 4px' }}>No active cases</p>
              <p style={{ fontSize: '12px', color: '#9ca3af', margin: 0 }}>Cases assigned to you will appear here</p>
            </div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table className="crm-table">
                <thead>
                  <tr>
                    <th>Case ID</th>
                    <th>Title</th>
                    <th>Location</th>
                    <th>Filed</th>
                    <th>Status</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {activeCases.slice(0, 5).map((item) => (
                    <tr key={item.id} style={{ cursor: 'pointer' }} onClick={() => router.push('/dashboard/lawyer/cases')}>
                      <td><span className="mono-id">{String(item.id).slice(0, 8).toUpperCase()}</span></td>
                      <td style={{ fontWeight: '500', color: 'var(--text-primary)' }}>{item.title}</td>
                      <td>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--text-muted)' }}>
                          <MapPin size={11} />{item.location_city || item.location_district || '—'}
                        </span>
                      </td>
                      <td style={{ color: 'var(--text-muted)', fontSize: '12px' }}>{formatDate(item.submitted_at)}</td>
                      <td>
                        <span className="badge" style={statusStyle[item.status] || {}}>
                          {formatStatus(item.status)}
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
        </div>

        {/* Right Panel */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {/* Verification Status */}
          <div className="crm-card">
            <div className="card-header"><h3>Verification Status</h3></div>
            <div style={{ padding: '12px 16px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {[
                { label: 'Bar License', status: isVerified ? 'Verified' : 'Pending' },
                { label: 'Identity (CNIC)', status: isVerified ? 'Verified' : 'Pending' },
                { label: 'Specialization', status: profile.specialization ? 'Set' : 'Not Set' },
              ].map((item, i) => (
                <div key={i} style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  padding: '9px 12px',
                  background: item.status === 'Verified' || item.status === 'Set' ? 'var(--primary-subtle)' : '#fefce8',
                  borderRadius: '8px',
                  border: `1px solid ${item.status === 'Verified' || item.status === 'Set' ? 'var(--primary-border)' : '#fde68a'}`,
                }}>
                  <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>{item.label}</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                    {(item.status === 'Verified' || item.status === 'Set') && <CheckCircle size={13} color={T} />}
                    <span style={{ fontSize: '11px', fontWeight: '700', color: item.status === 'Verified' || item.status === 'Set' ? T : '#92400e' }}>
                      {item.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Jurisdiction */}
          <div className="crm-card">
            <div className="card-header"><h3>Service Areas</h3></div>
            <div style={{ padding: '16px' }}>
              {serviceAreas.length > 0 ? (
                <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                  {serviceAreas.map((area, i) => (
                    <span key={i} className="tag-chip">{area.city}</span>
                  ))}
                </div>
              ) : (
                <div style={{ textAlign: 'center', padding: '12px 0' }}>
                  <p style={{ fontSize: '12px', color: '#9ca3af', margin: '0 0 10px' }}>No service areas set</p>
                  <button className="btn-secondary" style={{ fontSize: '12px' }} onClick={() => router.push('/dashboard/lawyer/coverage')}>
                    <Plus size={12} />Add Areas
                  </button>
                </div>
              )}
            </div>
          </div>

          <button className="btn-primary" style={{ justifyContent: 'center', padding: '12px' }} onClick={() => router.push('/dashboard/lawyer/profile')}>
            <FileText size={14} />View Full Profile
          </button>
        </div>
      </div>
    </div>
  );
}
