'use client';

import { useAuth } from '@/context/AuthContext';
import { useEffect, useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { caseService } from '@/services/api';
import type { Case } from '@/types';
import Link from 'next/link';
import {
  FileText, Clock, MapPin, ChevronRight, UserCheck, FileCheck,
  Plus, Loader2, RefreshCw, Bot, X, TrendingUp, Zap,
  CheckCircle, AlertCircle, Scale, Star, ArrowUpRight,
  Activity, Sparkles,
} from 'lucide-react';
import HearingCalendar from '@/components/HearingCalendar';
import AILegalAssistant from '@/components/AILegalAssistant';

const T = '#0F766E';
const G = '#D4AF37';

const statusStyle: Record<string, { background: string; color: string; dot: string }> = {
  resolved:     { background: '#F0FDFA', color: '#0F766E', dot: '#0F766E' },
  assigned:     { background: '#EFF6FF', color: '#1D4ED8', dot: '#3B82F6' },
  submitted:    { background: '#FEFCE8', color: '#854D0E', dot: '#F59E0B' },
  under_review: { background: '#FEFCE8', color: '#854D0E', dot: '#F59E0B' },
  in_progress:  { background: '#F5F3FF', color: '#6D28D9', dot: '#8B5CF6' },
  closed:       { background: '#F9FAFB', color: '#6B7280', dot: '#9CA3AF' },
  rejected:     { background: '#FFF1F2', color: '#BE123C', dot: '#F43F5E' },
};

// Animated counter hook
function useCounter(target: number, duration = 1200) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (target === 0) { setCount(0); return; }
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

function StatCard({ label, value, icon: Icon, color, iconColor, trend }: {
  label: string; value: number; icon: React.ElementType;
  color: string; iconColor: string; trend?: string;
}) {
  const count = useCounter(value);
  return (
    <div className="stat-card animate-fade-in-up" style={{ position: 'relative', overflow: 'hidden' }}>
      {/* Subtle gradient bg */}
      <div style={{ position: 'absolute', top: 0, right: 0, width: '80px', height: '80px', background: color, borderRadius: '0 0 0 80px', opacity: 0.5 }} />
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px', position: 'relative' }}>
        <span style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{label}</span>
        <div style={{ width: '34px', height: '34px', background: color, borderRadius: '9px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Icon size={16} color={iconColor} />
        </div>
      </div>
      <p style={{ fontSize: '32px', fontWeight: '800', color: 'var(--text-primary)', margin: '0 0 6px', letterSpacing: '-0.04em', fontFamily: 'var(--font-display)', lineHeight: 1 }}>
        {count}
      </p>
      {trend && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
          <TrendingUp size={11} color={T} />
          <span style={{ fontSize: '11px', color: T, fontWeight: '600' }}>{trend}</span>
        </div>
      )}
    </div>
  );
}

export default function CitizenDashboard() {
  const { user } = useAuth();
  const router = useRouter();
  const [cases, setCases] = useState<Case[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showAI, setShowAI] = useState(false);
  const [greeting, setGreeting] = useState('Good morning');
  const [currentTime, setCurrentTime] = useState('');
  const [activityFeed, setActivityFeed] = useState<{ text: string; time: string; type: string }[]>([]);

  useEffect(() => {
    const h = new Date().getHours();
    if (h < 12) setGreeting('Good morning');
    else if (h < 17) setGreeting('Good afternoon');
    else setGreeting('Good evening');

    const tick = () => setCurrentTime(new Date().toLocaleTimeString('en-PK', { hour: '2-digit', minute: '2-digit' }));
    tick();
    const t = setInterval(tick, 1000);
    return () => clearInterval(t);
  }, []);

  const fetchCases = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await caseService.getMy();
      const data = response.data.cases || [];
      setCases(data);
      // Build activity feed from cases
      const feed = data.slice(0, 5).map(c => ({
        text: `Case "${c.title.slice(0, 30)}${c.title.length > 30 ? '…' : ''}" — ${formatStatus(c.status)}`,
        time: formatDate(c.updated_at || c.submitted_at),
        type: c.status,
      }));
      setActivityFeed(feed);
    } catch (err: unknown) {
      setError('Failed to load cases.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { if (user) fetchCases(); }, [user]);

  const formatDate = (d: string) =>
    d ? new Date(d).toLocaleDateString('en-PK', { month: 'short', day: 'numeric' }) : '—';

  const formatStatus = (s: string) =>
    s.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());

  const total      = cases.length;
  const pending    = cases.filter(c => ['submitted', 'under_review'].includes(c.status)).length;
  const active     = cases.filter(c => ['assigned', 'in_progress'].includes(c.status)).length;
  const resolved   = cases.filter(c => c.status === 'resolved').length;
  const resRate    = total > 0 ? Math.round((resolved / total) * 100) : 0;
  const recentCases = cases.slice(0, 5);

  return (
    <div style={{ maxWidth: '1200px' }}>

      {/* ── Hero Header ─────────────────────────────────────────────── */}
      <div style={{
        background: 'linear-gradient(135deg, #0A1628 0%, #0F2D1A 50%, #0F766E 100%)',
        borderRadius: '16px', padding: '28px 32px', marginBottom: '24px',
        position: 'relative', overflow: 'hidden',
      }} className="animate-fade-in">
        {/* Decorative mesh */}
        <div style={{ position: 'absolute', inset: 0, backgroundImage: 'radial-gradient(circle at 80% 50%, rgba(15,118,110,0.3) 0%, transparent 60%), radial-gradient(circle at 10% 80%, rgba(212,175,55,0.12) 0%, transparent 50%)', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '1px', background: 'linear-gradient(90deg, transparent, rgba(212,175,55,0.5), transparent)' }} />

        <div style={{ position: 'relative', zIndex: 1, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
              <div style={{ padding: '4px 10px', borderRadius: '99px', background: 'rgba(212,175,55,0.15)', border: '1px solid rgba(212,175,55,0.3)', display: 'flex', alignItems: 'center', gap: '5px' }}>
                <Sparkles size={11} color={G} />
                <span style={{ fontSize: '10px', fontWeight: '700', color: G, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Citizen Portal</span>
              </div>
              <span style={{ fontSize: '12px', color: 'rgba(255,255,255,0.4)' }}>{currentTime}</span>
            </div>
            <h1 style={{ fontSize: '26px', fontWeight: '800', color: 'white', margin: '0 0 6px', letterSpacing: '-0.03em', fontFamily: 'var(--font-display)' }}>
              {greeting}, {user?.full_name?.split(' ')[0] || 'Citizen'} 👋
            </h1>
            <p style={{ fontSize: '14px', color: 'rgba(255,255,255,0.6)', margin: 0 }}>
              {total === 0 ? 'Welcome to QanoonBridge. File your first case to get started.' : `You have ${pending} pending and ${active} active case${active !== 1 ? 's' : ''}.`}
            </p>
          </div>
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <button
              onClick={() => router.push('/dashboard/citizen/cases')}
              style={{
                display: 'flex', alignItems: 'center', gap: '8px',
                padding: '10px 20px', borderRadius: '10px', border: 'none',
                background: 'linear-gradient(135deg, #0F766E 0%, #0D9488 100%)',
                color: 'white', fontSize: '13px', fontWeight: '700',
                cursor: 'pointer', boxShadow: '0 4px 14px rgba(15,118,110,0.4)',
              }}
            >
              <Plus size={14} />New Case
            </button>
            <button
              onClick={() => setShowAI(true)}
              style={{
                display: 'flex', alignItems: 'center', gap: '8px',
                padding: '10px 20px', borderRadius: '10px',
                border: '1px solid rgba(255,255,255,0.2)',
                background: 'rgba(255,255,255,0.1)', backdropFilter: 'blur(8px)',
                color: 'white', fontSize: '13px', fontWeight: '700',
                cursor: 'pointer',
              }}
            >
              <Bot size={14} />AI Assistant
            </button>
          </div>
        </div>

        {/* Progress bar */}
        {total > 0 && (
          <div style={{ position: 'relative', zIndex: 1, marginTop: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
              <span style={{ fontSize: '11px', color: 'rgba(255,255,255,0.5)' }}>Case Resolution Rate</span>
              <span style={{ fontSize: '11px', fontWeight: '700', color: 'rgba(255,255,255,0.8)' }}>{resRate}%</span>
            </div>
            <div style={{ height: '4px', background: 'rgba(255,255,255,0.1)', borderRadius: '99px', overflow: 'hidden' }}>
              <div style={{ height: '100%', width: `${resRate}%`, background: 'linear-gradient(90deg, #0F766E, #14B8A6)', borderRadius: '99px', transition: 'width 1.2s cubic-bezier(0.16,1,0.3,1)' }} />
            </div>
          </div>
        )}
      </div>

      {/* AI Modal */}
      {showAI && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 1000, background: 'rgba(15,23,42,0.6)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}
          onClick={e => { if (e.target === e.currentTarget) setShowAI(false); }}>
          <AILegalAssistant onClose={() => setShowAI(false)} />
        </div>
      )}

      {/* ── Stats ───────────────────────────────────────────────────── */}
      <div className="dash-grid-4" style={{ marginBottom: '24px' }}>
        <StatCard label="Total Filed"   value={total}    icon={FileText}   color="rgba(15,118,110,0.08)"  iconColor={T}        trend={total > 0 ? 'All time' : undefined} />
        <StatCard label="Under Review"  value={pending}  icon={Clock}      color="rgba(245,158,11,0.08)"  iconColor="#F59E0B"  trend={pending > 0 ? 'Awaiting' : undefined} />
        <StatCard label="Active Cases"  value={active}   icon={Scale}      color="rgba(99,102,241,0.08)"  iconColor="#6366F1"  trend={active > 0 ? 'In progress' : undefined} />
        <StatCard label="Resolved"      value={resolved} icon={CheckCircle}color="rgba(16,185,129,0.08)"  iconColor="#10B981"  trend={resolved > 0 ? `${resRate}% rate` : undefined} />
      </div>

      {/* ── Main Grid ───────────────────────────────────────────────── */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: '20px' }} className="dash-grid-2">

        {/* Left — Recent Cases */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div className="crm-card animate-fade-in-up" style={{ animationDelay: '100ms' }}>
            <div className="card-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div style={{ width: '28px', height: '28px', borderRadius: '7px', background: 'rgba(15,118,110,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <FileText size={14} color={T} />
                </div>
                <h3>Recent Cases</h3>
              </div>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button className="btn-ghost" onClick={fetchCases} disabled={isLoading} style={{ padding: '5px 10px', fontSize: '12px' }}>
                  <RefreshCw size={12} style={{ animation: isLoading ? 'spin 0.7s linear infinite' : 'none' }} />
                </button>
                <Link href="/dashboard/citizen/cases" className="btn-secondary" style={{ padding: '6px 14px', fontSize: '12px', display: 'flex', alignItems: 'center', gap: '5px' }}>
                  View All <ArrowUpRight size={12} />
                </Link>
              </div>
            </div>

            {isLoading ? (
              <div style={{ padding: '48px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px', color: '#9ca3af' }}>
                <Loader2 size={18} style={{ animation: 'spin 0.7s linear infinite' }} />
                <span style={{ fontSize: '13px' }}>Loading cases...</span>
              </div>
            ) : error ? (
              <div style={{ padding: '40px', textAlign: 'center' }}>
                <AlertCircle size={24} color="#DC2626" style={{ marginBottom: '8px' }} />
                <p style={{ fontSize: '13px', color: '#DC2626', margin: '0 0 12px' }}>{error}</p>
                <button className="btn-secondary" onClick={fetchCases} style={{ fontSize: '12px' }}><RefreshCw size={12} />Retry</button>
              </div>
            ) : recentCases.length === 0 ? (
              <div style={{ padding: '56px 24px', textAlign: 'center' }}>
                <div style={{ width: '56px', height: '56px', borderRadius: '14px', background: 'rgba(15,118,110,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 14px' }}>
                  <FileText size={24} color={T} />
                </div>
                <p style={{ fontSize: '15px', fontWeight: '700', color: 'var(--text-primary)', margin: '0 0 6px' }}>No cases yet</p>
                <p style={{ fontSize: '13px', color: 'var(--text-muted)', margin: '0 0 20px' }}>File your first legal case to get started</p>
                <button className="btn-primary" onClick={() => router.push('/dashboard/citizen/cases')}>
                  <Plus size={13} />File First Case
                </button>
              </div>
            ) : (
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
                  {recentCases.map((c, i) => {
                    const st = statusStyle[c.status] || { background: '#f3f4f6', color: '#6b7280', dot: '#9ca3af' };
                    return (
                      <tr key={c.id} style={{ cursor: 'pointer', animationDelay: `${i * 60}ms` }} className="animate-fade-in"
                        onClick={() => router.push('/dashboard/citizen/cases')}>
                        <td><span style={{ fontFamily: 'monospace', fontWeight: '700', color: T, fontSize: '12px' }}>{String(c.id).slice(0, 8).toUpperCase()}</span></td>
                        <td>
                          <p style={{ fontWeight: '600', margin: 0, fontSize: '13px', color: 'var(--text-primary)' }}>{c.title}</p>
                          <p style={{ fontSize: '11px', color: 'var(--text-muted)', margin: 0 }}>{c.category}</p>
                        </td>
                        <td>
                          <span style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--text-muted)', fontSize: '12px' }}>
                            <MapPin size={11} />{c.location_city || '—'}
                          </span>
                        </td>
                        <td style={{ color: 'var(--text-muted)', fontSize: '12px' }}>{formatDate(c.submitted_at)}</td>
                        <td>
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', padding: '3px 10px', borderRadius: '99px', fontSize: '11px', fontWeight: '600', background: st.background, color: st.color }}>
                            <span style={{ width: '5px', height: '5px', borderRadius: '50%', background: st.dot, flexShrink: 0 }} />
                            {formatStatus(c.status)}
                          </span>
                        </td>
                        <td><ChevronRight size={14} color="#9ca3af" /></td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>

          {/* Quick Actions */}
          <div className="crm-card animate-fade-in-up" style={{ padding: '20px', animationDelay: '200ms' }}>
            <h3 style={{ fontSize: '13px', fontWeight: '700', color: 'var(--text-primary)', margin: '0 0 14px', display: 'flex', alignItems: 'center', gap: '7px' }}>
              <Zap size={14} color={G} />Quick Actions
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px' }}>
              {[
                { icon: Plus,        label: 'File Case',      href: '/dashboard/citizen/cases',  color: 'rgba(15,118,110,0.08)',  ic: T },
                { icon: UserCheck,   label: 'Find Lawyer',    href: '/dashboard/citizen/find',   color: 'rgba(99,102,241,0.08)',  ic: '#6366F1' },
                { icon: FileCheck,   label: 'My Cases',       href: '/dashboard/citizen/cases',  color: 'rgba(245,158,11,0.08)',  ic: '#F59E0B' },
                { icon: Star,        label: 'Rate Lawyer',    href: '/dashboard/citizen/cases',  color: 'rgba(234,179,8,0.08)',   ic: '#CA8A04' },
                { icon: Activity,    label: 'Notifications',  href: '/dashboard/citizen/notifications', color: 'rgba(239,68,68,0.08)', ic: '#EF4444' },
                { icon: Bot,         label: 'AI Help',        href: '#',                         color: 'rgba(15,23,42,0.06)',    ic: '#0F172A', onClick: () => setShowAI(true) },
              ].map(({ icon: Icon, label, href, color, ic, onClick }) => (
                <button
                  key={label}
                  onClick={onClick || (() => router.push(href))}
                  style={{
                    display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px',
                    padding: '14px 8px', borderRadius: '10px', border: '1px solid var(--border)',
                    background: 'var(--surface)', cursor: 'pointer', transition: 'all 0.2s',
                  }}
                  onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = color; (e.currentTarget as HTMLElement).style.borderColor = ic; (e.currentTarget as HTMLElement).style.transform = 'translateY(-2px)'; }}
                  onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = 'var(--surface)'; (e.currentTarget as HTMLElement).style.borderColor = 'var(--border)'; (e.currentTarget as HTMLElement).style.transform = 'none'; }}
                >
                  <div style={{ width: '36px', height: '36px', borderRadius: '9px', background: color, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Icon size={16} color={ic} />
                  </div>
                  <span style={{ fontSize: '11px', fontWeight: '600', color: 'var(--text-secondary)', textAlign: 'center' }}>{label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right — Sidebar */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>

          {/* Activity Feed */}
          <div className="crm-card animate-fade-in-up" style={{ padding: '0', overflow: 'hidden', animationDelay: '150ms' }}>
            <div className="card-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
                <Activity size={14} color={T} />
                <h3>Activity Feed</h3>
              </div>
              <span style={{ fontSize: '10px', fontWeight: '600', padding: '2px 8px', borderRadius: '99px', background: 'rgba(15,118,110,0.08)', color: T }}>
                LIVE
              </span>
            </div>
            <div style={{ padding: '8px 0' }}>
              {activityFeed.length === 0 ? (
                <div style={{ padding: '24px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '12px' }}>
                  No recent activity
                </div>
              ) : (
                activityFeed.map((item, i) => {
                  const st = statusStyle[item.type] || { dot: '#9ca3af', color: '#6b7280', background: '#f9fafb' };
                  return (
                    <div key={i} style={{ display: 'flex', gap: '10px', padding: '10px 16px', borderBottom: i < activityFeed.length - 1 ? '1px solid var(--surface-2)' : 'none', alignItems: 'flex-start' }}>
                      <div style={{ width: '7px', height: '7px', borderRadius: '50%', background: st.dot, marginTop: '5px', flexShrink: 0 }} />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <p style={{ fontSize: '12px', color: 'var(--text-primary)', margin: '0 0 2px', fontWeight: '500', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.text}</p>
                        <p style={{ fontSize: '10px', color: 'var(--text-muted)', margin: 0 }}>{item.time}</p>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Hearing Calendar */}
          <div className="crm-card animate-fade-in-up" style={{ padding: '16px', animationDelay: '250ms' }}>
            <h3 style={{ fontSize: '13px', fontWeight: '700', color: 'var(--text-primary)', margin: '0 0 14px', display: 'flex', alignItems: 'center', gap: '7px' }}>
              <Clock size={14} color={T} />Upcoming Hearings
            </h3>
            <HearingCalendar />
          </div>

          {/* Case Breakdown */}
          {total > 0 && (
            <div className="crm-card animate-fade-in-up" style={{ padding: '16px', animationDelay: '300ms' }}>
              <h3 style={{ fontSize: '13px', fontWeight: '700', color: 'var(--text-primary)', margin: '0 0 14px' }}>Case Breakdown</h3>
              {[
                { label: 'Submitted / Review', value: pending,  color: '#F59E0B' },
                { label: 'Assigned / Active',  value: active,   color: '#6366F1' },
                { label: 'Resolved',           value: resolved, color: T },
                { label: 'Closed / Rejected',  value: cases.filter(c => ['closed','rejected'].includes(c.status)).length, color: '#9CA3AF' },
              ].map(item => (
                <div key={item.label} style={{ marginBottom: '10px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                    <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{item.label}</span>
                    <span style={{ fontSize: '11px', fontWeight: '700', color: 'var(--text-primary)' }}>{item.value}</span>
                  </div>
                  <div style={{ height: '4px', background: 'var(--surface-3)', borderRadius: '99px', overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: `${total > 0 ? (item.value / total) * 100 : 0}%`, background: item.color, borderRadius: '99px', transition: 'width 1s cubic-bezier(0.16,1,0.3,1)' }} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
