'use client';

import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import {
  FileText, MapPin, ChevronRight, CheckCircle, Scale, Plus,
  Star, TrendingUp, Briefcase, Globe, Loader2, RefreshCw,
  Shield, Zap, ArrowUpRight, Clock, Activity, Sparkles,
} from 'lucide-react';
import api from '@/services/api';
import type { Case } from '@/types';

const T = '#0F766E';
const G = '#D4AF37';

function useCounter(target: number, duration = 1200) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!target) { setCount(0); return; }
    let start = 0;
    const step = target / (duration / 16);
    const timer = setInterval(() => {
      start += step;
      if (start >= target) { setCount(target); clearInterval(timer); }
      else setCount(Math.floor(start));
    }, 16);
    return () => clearInterval(timer);
  }, [target, duration]);
  return count;
}

function Skeleton({ w = '100%', h = '16px', r = '6px' }: { w?: string; h?: string; r?: string }) {
  return <div className="skeleton" style={{ width: w, height: h, borderRadius: r }} />;
}

const statusStyle: Record<string, { bg: string; color: string; dot: string }> = {
  in_progress:  { bg: '#EFF6FF', color: '#1D4ED8', dot: '#3B82F6' },
  assigned:     { bg: '#EFF6FF', color: '#1D4ED8', dot: '#3B82F6' },
  submitted:    { bg: '#FEFCE8', color: '#854D0E', dot: '#F59E0B' },
  under_review: { bg: '#FEFCE8', color: '#854D0E', dot: '#F59E0B' },
  resolved:     { bg: '#F0FDFA', color: '#0F766E', dot: '#0F766E' },
  closed:       { bg: '#F9FAFB', color: '#6B7280', dot: '#9CA3AF' },
};

interface LawyerProfile {
  verification_status?: string; specialization?: string;
  experience_years?: number; service_city?: string;
  service_province?: string; rating?: number;
  cases_handled?: number;
  service_areas?: { city: string; province: string }[];
}

export default function LawyerDashboard() {
  const { user } = useAuth();
  const router = useRouter();
  const [cases, setCases] = useState<Case[]>([]);
  const [profile, setProfile] = useState<LawyerProfile>({});
  const [isLoading, setIsLoading] = useState(true);
  const [currentTime, setCurrentTime] = useState('');
  const [greeting, setGreeting] = useState('Good morning');

  useEffect(() => {
    const h = new Date().getHours();
    setGreeting(h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening');
    const tick = () => setCurrentTime(new Date().toLocaleTimeString('en-PK', { hour: '2-digit', minute: '2-digit' }));
    tick();
    const t = setInterval(tick, 1000);
    return () => clearInterval(t);
  }, []);

  const fetchData = async () => {
    if (!user) return;
    setIsLoading(true);
    try {
      const [casesRes, profileRes] = await Promise.allSettled([
        api.get<{ cases: Case[] }>(`/lawyers/${user.id}/cases`),
        api.get<{ lawyer: LawyerProfile }>(`/lawyers/${user.id}`),
      ]);
      if (casesRes.status === 'fulfilled') setCases(casesRes.value.data.cases || []);
      if (profileRes.status === 'fulfilled') setProfile(profileRes.value.data.lawyer || {});
    } catch { /* silent */ }
    finally { setIsLoading(false); }
  };

  useEffect(() => { fetchData(); }, [user]);

  const activeCases  = cases.filter(c => ['assigned', 'in_progress', 'under_review'].includes(c.status));
  const resolvedCases = cases.filter(c => c.status === 'resolved');
  const serviceAreas = profile.service_areas || [];
  const isVerified   = profile.verification_status === 'verified';

  const totalCount    = useCounter(cases.length);
  const resolvedCount = useCounter(resolvedCases.length);
  const areasCount    = useCounter(serviceAreas.length);

  const formatDate   = (d: string) => d ? new Date(d).toLocaleDateString('en-PK', { month: 'short', day: 'numeric' }) : '—';
  const formatStatus = (s: string) => s.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());

  return (
    <div style={{ maxWidth: '1200px' }}>

      {/* ── Premium Hero ── */}
      <div style={{
        background: 'linear-gradient(135deg, #0A1628 0%, #0F2D1A 50%, #0F766E 100%)',
        borderRadius: '18px', padding: '28px 32px', marginBottom: '24px',
        position: 'relative', overflow: 'hidden',
      }} className="animate-fade-in">
        <div style={{ position: 'absolute', inset: 0, backgroundImage: 'radial-gradient(circle at 80% 50%, rgba(15,118,110,0.3) 0%, transparent 60%), radial-gradient(circle at 10% 80%, rgba(212,175,55,0.12) 0%, transparent 50%)', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '1px', background: 'linear-gradient(90deg, transparent, rgba(212,175,55,0.5), transparent)' }} />

        <div style={{ position: 'relative', zIndex: 1, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
              <div style={{ padding: '4px 10px', borderRadius: '99px', background: isVerified ? 'rgba(16,185,129,0.15)' : 'rgba(212,175,55,0.15)', border: `1px solid ${isVerified ? 'rgba(16,185,129,0.3)' : 'rgba(212,175,55,0.3)'}`, display: 'flex', alignItems: 'center', gap: '5px' }}>
                {isVerified ? <CheckCircle size={11} color="#10B981" /> : <Sparkles size={11} color={G} />}
                <span style={{ fontSize: '10px', fontWeight: '700', color: isVerified ? '#10B981' : G, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                  {isVerified ? 'Verified Advocate' : 'Pending Verification'}
                </span>
              </div>
              <span style={{ fontSize: '12px', color: 'rgba(255,255,255,0.4)' }}>{currentTime}</span>
            </div>
            <h1 style={{ fontSize: '26px', fontWeight: '800', color: 'white', margin: '0 0 6px', letterSpacing: '-0.03em', fontFamily: 'var(--font-display)' }}>
              {greeting}, Adv. {user?.full_name?.split(' ')[0] || 'Lawyer'} ⚖️
            </h1>
            <p style={{ fontSize: '14px', color: 'rgba(255,255,255,0.6)', margin: 0 }}>
              {profile.specialization ? `${profile.specialization} · ` : ''}{activeCases.length} active case{activeCases.length !== 1 ? 's' : ''} in your docket
            </p>
          </div>
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <button onClick={fetchData} disabled={isLoading} style={{ display: 'flex', alignItems: 'center', gap: '7px', padding: '9px 18px', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.2)', background: 'rgba(255,255,255,0.1)', backdropFilter: 'blur(8px)', color: 'white', fontSize: '13px', fontWeight: '600', cursor: 'pointer' }}>
              <RefreshCw size={13} style={{ animation: isLoading ? 'spin 0.7s linear infinite' : 'none' }} />Refresh
            </button>
            <button onClick={() => router.push('/dashboard/lawyer/cases')} style={{ display: 'flex', alignItems: 'center', gap: '7px', padding: '9px 18px', borderRadius: '10px', border: 'none', background: 'linear-gradient(135deg, #0F766E, #0D9488)', color: 'white', fontSize: '13px', fontWeight: '700', cursor: 'pointer', boxShadow: '0 4px 14px rgba(15,118,110,0.4)' }}>
              <Scale size={13} />View Docket
            </button>
          </div>
        </div>

        {/* Rating bar */}
        {profile.rating && (
          <div style={{ position: 'relative', zIndex: 1, marginTop: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
              <span style={{ fontSize: '11px', color: 'rgba(255,255,255,0.5)' }}>Platform Rating</span>
              <span style={{ fontSize: '11px', fontWeight: '700', color: 'rgba(255,255,255,0.8)' }}>⭐ {parseFloat(profile.rating as any).toFixed(1)} / 5.0</span>
            </div>
            <div style={{ height: '4px', background: 'rgba(255,255,255,0.1)', borderRadius: '99px', overflow: 'hidden' }}>
              <div style={{ height: '100%', width: `${(profile.rating / 5) * 100}%`, background: 'linear-gradient(90deg, #D4AF37, #F0D060)', borderRadius: '99px', transition: 'width 1.2s cubic-bezier(0.16,1,0.3,1)' }} />
            </div>
          </div>
        )}
      </div>

      {/* Verification Banner */}
      {!isLoading && !isVerified && (
        <div style={{ padding: '14px 20px', marginBottom: '20px', background: '#fefce8', border: '1px solid #fde68a', borderRadius: '12px', display: 'flex', alignItems: 'center', gap: '12px' }} className="animate-fade-in">
          <div style={{ width: '36px', height: '36px', borderRadius: '9px', background: 'rgba(234,179,8,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <Clock size={18} color="#92400E" />
          </div>
          <div>
            <p style={{ fontSize: '13px', fontWeight: '700', color: '#92400e', margin: 0 }}>Account Pending Verification</p>
            <p style={{ fontSize: '12px', color: '#92400e', margin: 0, opacity: 0.8 }}>An admin will review your Bar Council credentials. You'll be notified once verified.</p>
          </div>
        </div>
      )}

      {/* ── Stats ── */}
      <div className="dash-grid-4" style={{ marginBottom: '24px' }}>
        {[
          { label: 'Total Cases',      val: totalCount,    icon: Briefcase, gradient: 'linear-gradient(135deg,#0F766E,#0D9488)', sub: 'All assigned' },
          { label: 'Service Areas',    val: areasCount,    icon: Globe,     gradient: 'linear-gradient(135deg,#6366F1,#8B5CF6)', sub: 'Coverage zones' },
          { label: 'Platform Rating',  val: null,          icon: Star,      gradient: 'linear-gradient(135deg,#D4AF37,#F0D060)', sub: 'Client reviews', raw: profile.rating ? `${parseFloat(profile.rating as any).toFixed(1)} ⭐` : '—' },
          { label: 'Resolved',         val: resolvedCount, icon: TrendingUp,gradient: 'linear-gradient(135deg,#059669,#10B981)', sub: 'Successfully closed' },
        ].map(({ label, val, icon: Icon, gradient, sub, raw }) => (
          <div key={label} className="stat-card animate-fade-in-up" style={{ position: 'relative', overflow: 'hidden' }}>
            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '3px', background: gradient }} />
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '14px' }}>
              <span style={{ fontSize: '11px', fontWeight: '700', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{label}</span>
              <div style={{ width: '34px', height: '34px', background: gradient, borderRadius: '9px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Icon size={15} color="white" />
              </div>
            </div>
            {isLoading
              ? <Skeleton w="50%" h="28px" r="7px" />
              : <p style={{ fontSize: '32px', fontWeight: '800', color: 'var(--text-primary)', margin: '0 0 4px', letterSpacing: '-0.04em', fontFamily: 'var(--font-display)', lineHeight: 1 }}>{raw ?? val}</p>
            }
            <p style={{ fontSize: '11px', color: 'var(--text-muted)', margin: '6px 0 0' }}>{sub}</p>
          </div>
        ))}
      </div>

      {/* ── Main Grid ── */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 280px', gap: '20px' }} className="dash-grid-2">

        {/* Active Docket */}
        <div className="crm-card animate-fade-in-up" style={{ animationDelay: '150ms' }}>
          <div className="card-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: 'rgba(15,118,110,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Scale size={15} color={T} />
              </div>
              <div>
                <h2 style={{ fontSize: '14px', fontWeight: '700', color: 'var(--text-primary)', margin: 0 }}>Active Docket</h2>
                <p style={{ fontSize: '11px', color: 'var(--text-muted)', margin: 0 }}>
                  {isLoading ? '...' : `${activeCases.length} active case${activeCases.length !== 1 ? 's' : ''}`}
                </p>
              </div>
            </div>
            <button className="btn-secondary" style={{ fontSize: '12px', display: 'flex', alignItems: 'center', gap: '5px' }} onClick={() => router.push('/dashboard/lawyer/cases')}>
              View All <ArrowUpRight size={12} />
            </button>
          </div>

          {isLoading ? (
            <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {[1,2,3].map(i => (
                <div key={i} style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                  <Skeleton w="36px" h="36px" r="9px" />
                  <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <Skeleton w="60%" h="13px" /><Skeleton w="40%" h="11px" />
                  </div>
                  <Skeleton w="70px" h="22px" r="99px" />
                </div>
              ))}
            </div>
          ) : activeCases.length === 0 ? (
            <div style={{ padding: '56px 20px', textAlign: 'center' }}>
              <div style={{ width: '56px', height: '56px', borderRadius: '14px', background: 'rgba(15,118,110,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 14px' }}>
                <Scale size={26} color={T} />
              </div>
              <p style={{ fontSize: '15px', fontWeight: '700', color: 'var(--text-primary)', margin: '0 0 6px' }}>No active cases</p>
              <p style={{ fontSize: '12px', color: 'var(--text-muted)', margin: 0 }}>Cases assigned to you will appear here</p>
            </div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table className="crm-table">
                <thead><tr><th>Case ID</th><th>Title</th><th>Location</th><th>Filed</th><th>Status</th><th></th></tr></thead>
                <tbody>
                  {activeCases.slice(0, 5).map((item, idx) => {
                    const st = statusStyle[item.status] || { bg: '#f3f4f6', color: '#6b7280', dot: '#9ca3af' };
                    return (
                      <tr key={item.id} style={{ cursor: 'pointer', animationDelay: `${idx * 50}ms` }} className="animate-fade-in" onClick={() => router.push('/dashboard/lawyer/cases')}>
                        <td><span style={{ fontFamily: 'monospace', fontWeight: '700', color: T, fontSize: '12px', background: 'rgba(15,118,110,0.08)', padding: '2px 7px', borderRadius: '5px' }}>{String(item.id).slice(0,8).toUpperCase()}</span></td>
                        <td><p style={{ fontWeight: '600', margin: 0, fontSize: '13px', color: 'var(--text-primary)' }}>{item.title}</p></td>
                        <td><span style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--text-muted)', fontSize: '12px' }}><MapPin size={11}/>{item.location_city||'—'}</span></td>
                        <td style={{ color: 'var(--text-muted)', fontSize: '12px' }}>{formatDate(item.submitted_at)}</td>
                        <td>
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', padding: '3px 10px', borderRadius: '99px', fontSize: '11px', fontWeight: '600', background: st.bg, color: st.color }}>
                            <span style={{ width: '5px', height: '5px', borderRadius: '50%', background: st.dot, flexShrink: 0 }} />
                            {formatStatus(item.status)}
                          </span>
                        </td>
                        <td><ChevronRight size={14} color="var(--text-muted)" /></td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Right Panel */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>

          {/* Verification Status */}
          <div className="crm-card animate-fade-in-up" style={{ animationDelay: '200ms', overflow: 'hidden' }}>
            <div className="card-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
                <Shield size={14} color={T} /><h3>Verification</h3>
              </div>
              <span style={{ fontSize: '10px', fontWeight: '700', padding: '2px 8px', borderRadius: '99px', background: isVerified ? 'rgba(16,185,129,0.1)' : 'rgba(234,179,8,0.1)', color: isVerified ? '#10B981' : '#92400E' }}>
                {isVerified ? 'VERIFIED' : 'PENDING'}
              </span>
            </div>
            <div style={{ padding: '12px 16px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {[
                { label: 'Bar License',      ok: isVerified },
                { label: 'Identity (CNIC)',   ok: isVerified },
                { label: 'Specialization',    ok: !!profile.specialization },
              ].map((item, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '9px 12px', background: item.ok ? 'rgba(15,118,110,0.06)' : '#fefce8', borderRadius: '8px', border: `1px solid ${item.ok ? 'rgba(15,118,110,0.15)' : '#fde68a'}` }}>
                  <span style={{ fontSize: '12px', color: 'var(--text-secondary)', fontWeight: '500' }}>{item.label}</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                    {item.ok ? <CheckCircle size={13} color={T} /> : <Clock size={13} color="#92400E" />}
                    <span style={{ fontSize: '11px', fontWeight: '700', color: item.ok ? T : '#92400E' }}>{item.ok ? 'Verified' : 'Pending'}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Service Areas */}
          <div className="crm-card animate-fade-in-up" style={{ animationDelay: '250ms', padding: '16px' }}>
            <h3 style={{ fontSize: '12px', fontWeight: '700', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', margin: '0 0 12px', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Globe size={13} color={T} />Service Areas
            </h3>
            {serviceAreas.length > 0 ? (
              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                {serviceAreas.map((area, i) => (
                  <span key={i} style={{ padding: '4px 10px', borderRadius: '99px', fontSize: '11px', fontWeight: '600', background: 'rgba(15,118,110,0.08)', color: T, border: '1px solid rgba(15,118,110,0.2)' }}>
                    {area.city}
                  </span>
                ))}
              </div>
            ) : (
              <div style={{ textAlign: 'center', padding: '12px 0' }}>
                <p style={{ fontSize: '12px', color: 'var(--text-muted)', margin: '0 0 10px' }}>No service areas set</p>
                <button className="btn-secondary" style={{ fontSize: '12px' }} onClick={() => router.push('/dashboard/lawyer/coverage')}>
                  <Plus size={12} />Add Areas
                </button>
              </div>
            )}
          </div>

          {/* Quick Actions */}
          <div className="crm-card animate-fade-in-up" style={{ animationDelay: '300ms', padding: '16px' }}>
            <h3 style={{ fontSize: '12px', fontWeight: '700', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', margin: '0 0 12px', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Zap size={13} color={G} />Quick Actions
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '7px' }}>
              {[
                { label: 'View Docket',    href: '/dashboard/lawyer/cases',    icon: Scale,    color: T },
                { label: 'Area Coverage',  href: '/dashboard/lawyer/coverage', icon: Globe,    color: '#6366F1' },
                { label: 'Notifications',  href: '/dashboard/lawyer/notifications', icon: Activity, color: '#F59E0B' },
                { label: 'My Profile',     href: '/dashboard/lawyer/profile',  icon: FileText, color: '#10B981' },
              ].map(({ label, href, icon: Icon, color }) => (
                <button key={label} onClick={() => router.push(href)} style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 12px', borderRadius: '9px', border: '1px solid var(--border)', background: 'var(--surface)', cursor: 'pointer', transition: 'all 0.15s', width: '100%', textAlign: 'left' }}
                  onMouseEnter={e => { const el = e.currentTarget as HTMLElement; el.style.background='var(--surface-2)'; el.style.borderColor=color; el.style.transform='translateX(3px)'; }}
                  onMouseLeave={e => { const el = e.currentTarget as HTMLElement; el.style.background='var(--surface)'; el.style.borderColor='var(--border)'; el.style.transform='none'; }}
                >
                  <div style={{ width: '28px', height: '28px', borderRadius: '7px', background: `${color}18`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <Icon size={13} color={color} />
                  </div>
                  <span style={{ fontSize: '12px', fontWeight: '600', color: 'var(--text-primary)' }}>{label}</span>
                  <ArrowUpRight size={12} color="var(--text-muted)" style={{ marginLeft: 'auto' }} />
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
