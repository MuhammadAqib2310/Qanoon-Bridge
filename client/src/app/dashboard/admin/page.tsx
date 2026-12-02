'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Users, CheckCircle, XCircle, MapPin, Settings, Activity,
  Database, Wifi, Lock, FileText, TrendingUp, Loader2, RefreshCw,
  Shield, Zap, ArrowUpRight,
} from 'lucide-react';
import { analyticsService } from '@/services/api';
import { toast } from 'react-hot-toast';
import api from '@/services/api';

const T = '#0F766E';
const G = '#D4AF37';

function useCounter(target: number, duration = 1400) {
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

function StatCard({ label, rawValue, sub, icon: Icon, gradient, isLoading }: {
  label: string; rawValue: number; sub: string;
  icon: React.ElementType; gradient: string; isLoading: boolean;
}) {
  const counted = useCounter(rawValue);
  return (
    <div className="stat-card animate-fade-in-up" style={{ position: 'relative', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '3px', background: gradient }} />
      <div style={{ position: 'absolute', top: 0, right: 0, width: '70px', height: '70px', background: gradient, opacity: 0.07, borderRadius: '0 0 0 70px' }} />
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '14px' }}>
        <span style={{ fontSize: '11px', fontWeight: '700', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{label}</span>
        <div style={{ width: '34px', height: '34px', background: gradient, borderRadius: '9px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Icon size={15} color="white" />
        </div>
      </div>
      {isLoading
        ? <Skeleton w="55%" h="30px" r="7px" />
        : <p style={{ fontSize: '32px', fontWeight: '800', color: 'var(--text-primary)', margin: '0 0 6px', letterSpacing: '-0.04em', fontFamily: 'var(--font-display)', lineHeight: 1 }}>{counted.toLocaleString()}</p>
      }
      <p style={{ fontSize: '11px', color: 'var(--text-muted)', margin: '6px 0 0' }}>{sub}</p>
    </div>
  );
}

const specialtyStyle: Record<string, { bg: string; color: string }> = {
  Criminal:  { bg: '#FFF1F2', color: '#BE123C' },
  Family:    { bg: '#F5F3FF', color: '#7C3AED' },
  Civil:     { bg: '#EFF6FF', color: '#1D4ED8' },
  Corporate: { bg: '#F0FDF4', color: '#166534' },
  Labor:     { bg: '#FFF7ED', color: '#9A3412' },
  Property:  { bg: '#FEFCE8', color: '#854D0E' },
  default:   { bg: '#F9FAFB', color: '#374151' },
};

interface DashStats {
  total_cases: number; resolved_cases: number; pending_cases: number;
  total_users: number; verified_lawyers: number; pending_lawyers: number;
  resolution_rate: number;
}
interface PendingLawyer {
  user_id: string; full_name: string; bar_license_no: string;
  specialization: string; service_city: string; service_province: string;
}

export default function AdminDashboard() {
  const router = useRouter();
  const [stats, setStats] = useState<DashStats | null>(null);
  const [pendingLawyers, setPendingLawyers] = useState<PendingLawyer[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [currentTime, setCurrentTime] = useState('');

  useEffect(() => {
    const tick = () => setCurrentTime(new Date().toLocaleTimeString('en-PK', { hour: '2-digit', minute: '2-digit' }));
    tick();
    const t = setInterval(tick, 1000);
    return () => clearInterval(t);
  }, []);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const [statsRes, pendingRes] = await Promise.allSettled([
        analyticsService.getDashboard(),
        api.get<{ lawyers: PendingLawyer[] }>('/lawyers/pending'),
      ]);
      if (statsRes.status === 'fulfilled') setStats(statsRes.value.data.stats);
      if (pendingRes.status === 'fulfilled') setPendingLawyers(pendingRes.value.data.lawyers || []);
    } catch { /* silent */ }
    finally { setIsLoading(false); }
  };

  useEffect(() => { fetchData(); }, []);

  const handleVerify = async (userId: string, action: 'approve' | 'reject') => {
    setProcessingId(userId);
    try {
      await api.patch(`/lawyers/${userId}/verify`, { action });
      setPendingLawyers(prev => prev.filter(l => l.user_id !== userId));
      setStats(prev => prev ? {
        ...prev,
        pending_lawyers: prev.pending_lawyers - 1,
        verified_lawyers: action === 'approve' ? prev.verified_lawyers + 1 : prev.verified_lawyers,
      } : prev);
      toast.success(action === 'approve' ? '✅ Lawyer verified' : '❌ Application rejected');
    } catch { toast.error('Failed to process'); }
    finally { setProcessingId(null); }
  };

  return (
    <div style={{ maxWidth: '1200px' }}>

      {/* ── Hero ── */}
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
              <div style={{ padding: '4px 10px', borderRadius: '99px', background: 'rgba(212,175,55,0.15)', border: '1px solid rgba(212,175,55,0.3)', display: 'flex', alignItems: 'center', gap: '5px' }}>
                <Shield size={11} color={G} />
                <span style={{ fontSize: '10px', fontWeight: '700', color: G, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Admin Portal</span>
              </div>
              <span style={{ fontSize: '12px', color: 'rgba(255,255,255,0.4)' }}>{currentTime}</span>
            </div>
            <h1 style={{ fontSize: '26px', fontWeight: '800', color: 'white', margin: '0 0 6px', letterSpacing: '-0.03em', fontFamily: 'var(--font-display)' }}>
              System Oversight 🛡️
            </h1>
            <p style={{ fontSize: '14px', color: 'rgba(255,255,255,0.6)', margin: 0 }}>
              {isLoading ? 'Loading platform data...' : `${pendingLawyers.length} lawyers awaiting verification · ${stats?.pending_cases || 0} unassigned cases`}
            </p>
          </div>
          <div style={{ display: 'flex', gap: '10px' }}>
            <button onClick={fetchData} disabled={isLoading} style={{ display: 'flex', alignItems: 'center', gap: '7px', padding: '9px 18px', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.2)', background: 'rgba(255,255,255,0.1)', backdropFilter: 'blur(8px)', color: 'white', fontSize: '13px', fontWeight: '600', cursor: 'pointer' }}>
              <RefreshCw size={13} style={{ animation: isLoading ? 'spin 0.7s linear infinite' : 'none' }} />Refresh
            </button>
            <button onClick={() => router.push('/dashboard/admin/settings')} style={{ display: 'flex', alignItems: 'center', gap: '7px', padding: '9px 18px', borderRadius: '10px', border: 'none', background: 'linear-gradient(135deg, #0F766E, #0D9488)', color: 'white', fontSize: '13px', fontWeight: '700', cursor: 'pointer', boxShadow: '0 4px 14px rgba(15,118,110,0.4)' }}>
              <Settings size={13} />Settings
            </button>
          </div>
        </div>

        {stats && (
          <div style={{ position: 'relative', zIndex: 1, marginTop: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
              <span style={{ fontSize: '11px', color: 'rgba(255,255,255,0.5)' }}>Platform Resolution Rate</span>
              <span style={{ fontSize: '11px', fontWeight: '700', color: 'rgba(255,255,255,0.8)' }}>{stats.resolution_rate}%</span>
            </div>
            <div style={{ height: '4px', background: 'rgba(255,255,255,0.1)', borderRadius: '99px', overflow: 'hidden' }}>
              <div style={{ height: '100%', width: `${stats.resolution_rate}%`, background: 'linear-gradient(90deg, #0F766E, #14B8A6)', borderRadius: '99px', transition: 'width 1.2s cubic-bezier(0.16,1,0.3,1)' }} />
            </div>
          </div>
        )}
      </div>

      {/* ── Stats ── */}
      <div className="dash-grid-4" style={{ marginBottom: '24px' }}>
        <StatCard label="Total Citizens"   rawValue={stats ? stats.total_users - stats.verified_lawyers : 0} sub="Registered users"                    icon={Users}       gradient="linear-gradient(135deg,#0F766E,#0D9488)" isLoading={isLoading} />
        <StatCard label="Verified Lawyers" rawValue={stats?.verified_lawyers || 0}                           sub={`${stats?.pending_lawyers||0} pending`} icon={Shield}      gradient="linear-gradient(135deg,#059669,#10B981)" isLoading={isLoading} />
        <StatCard label="Case Registry"    rawValue={stats?.total_cases || 0}                                sub={`${stats?.pending_cases||0} unassigned`} icon={FileText}    gradient="linear-gradient(135deg,#6366F1,#8B5CF6)" isLoading={isLoading} />
        <StatCard label="Resolution Rate"  rawValue={stats?.resolution_rate || 0}                            sub={`${stats?.resolved_cases||0} resolved`}  icon={TrendingUp}  gradient="linear-gradient(135deg,#D4AF37,#F0D060)" isLoading={isLoading} />
      </div>

      {/* ── Main Grid ── */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: '20px' }} className="dash-grid-2">

        {/* Verification Queue */}
        <div className="crm-card animate-fade-in-up" style={{ animationDelay: '200ms' }}>
          <div className="card-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: 'rgba(15,118,110,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Users size={15} color={T} />
              </div>
              <div>
                <h2 style={{ fontSize: '14px', fontWeight: '700', color: 'var(--text-primary)', margin: 0 }}>Verification Queue</h2>
                <p style={{ fontSize: '11px', color: 'var(--text-muted)', margin: 0 }}>
                  {isLoading ? '...' : `${pendingLawyers.length} pending`}
                  {pendingLawyers.length > 0 && !isLoading && (
                    <span style={{ marginLeft: '6px', padding: '1px 6px', borderRadius: '99px', background: '#FEF9C3', color: '#854D0E', fontSize: '10px', fontWeight: '700' }}>Action needed</span>
                  )}
                </p>
              </div>
            </div>
            <button className="btn-secondary" style={{ fontSize: '12px', display: 'flex', alignItems: 'center', gap: '5px' }} onClick={() => router.push('/dashboard/admin/verify')}>
              Full Registry <ArrowUpRight size={12} />
            </button>
          </div>

          {isLoading ? (
            <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {[1,2,3].map(i => (
                <div key={i} style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                  <Skeleton w="36px" h="36px" r="9px" />
                  <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <Skeleton w="55%" h="13px" /><Skeleton w="35%" h="11px" />
                  </div>
                  <Skeleton w="80px" h="28px" r="6px" />
                </div>
              ))}
            </div>
          ) : pendingLawyers.length === 0 ? (
            <div style={{ padding: '56px 20px', textAlign: 'center' }}>
              <div style={{ width: '56px', height: '56px', borderRadius: '14px', background: 'rgba(16,185,129,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 14px' }}>
                <CheckCircle size={26} color="#10B981" />
              </div>
              <p style={{ fontSize: '15px', fontWeight: '700', color: 'var(--text-primary)', margin: '0 0 6px' }}>All caught up!</p>
              <p style={{ fontSize: '12px', color: 'var(--text-muted)', margin: 0 }}>No pending lawyer verifications</p>
            </div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table className="crm-table">
                <thead><tr><th>Practitioner</th><th>Bar ID</th><th>Location</th><th>Specialty</th><th>Actions</th></tr></thead>
                <tbody>
                  {pendingLawyers.slice(0, 5).map(record => {
                    const sp = specialtyStyle[record.specialization] || specialtyStyle.default;
                    return (
                      <tr key={record.user_id}>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <div style={{ width: '34px', height: '34px', background: `linear-gradient(135deg,${T},#0D9488)`, borderRadius: '9px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontSize: '11px', fontWeight: '800', flexShrink: 0, boxShadow: '0 2px 8px rgba(15,118,110,0.3)' }}>
                              {(record.full_name||'LA').split(' ').map(n=>n[0]).join('').slice(0,2).toUpperCase()}
                            </div>
                            <div>
                              <p style={{ fontSize: '13px', fontWeight: '600', color: 'var(--text-primary)', margin: 0 }}>{record.full_name}</p>
                              <p style={{ fontSize: '11px', color: 'var(--text-muted)', margin: 0 }}>Advocate</p>
                            </div>
                          </div>
                        </td>
                        <td><span style={{ fontFamily: 'monospace', fontSize: '12px', fontWeight: '700', color: T, background: 'rgba(15,118,110,0.08)', padding: '2px 7px', borderRadius: '5px' }}>{record.bar_license_no||'—'}</span></td>
                        <td><span style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--text-muted)', fontSize: '12px' }}><MapPin size={11}/>{record.service_city||record.service_province||'—'}</span></td>
                        <td><span style={{ fontSize: '11px', fontWeight: '600', padding: '3px 9px', borderRadius: '99px', background: sp.bg, color: sp.color }}>{record.specialization||'General'}</span></td>
                        <td>
                          <div style={{ display: 'flex', gap: '6px' }}>
                            <button onClick={() => handleVerify(record.user_id,'approve')} disabled={processingId===record.user_id} style={{ display:'flex',alignItems:'center',gap:'4px',padding:'5px 11px',background:'rgba(15,118,110,0.08)',border:'1px solid rgba(15,118,110,0.2)',borderRadius:'7px',fontSize:'11px',fontWeight:'700',color:T,cursor:'pointer',opacity:processingId===record.user_id?0.5:1 }}>
                              {processingId===record.user_id?<Loader2 size={11} style={{animation:'spin 0.7s linear infinite'}}/>:<CheckCircle size={12}/>}Approve
                            </button>
                            <button onClick={() => handleVerify(record.user_id,'reject')} disabled={processingId===record.user_id} style={{ display:'flex',alignItems:'center',gap:'4px',padding:'5px 11px',background:'#FFF1F2',border:'1px solid #FECDD3',borderRadius:'7px',fontSize:'11px',fontWeight:'700',color:'#DC2626',cursor:'pointer',opacity:processingId===record.user_id?0.5:1 }}>
                              <XCircle size={12}/>Reject
                            </button>
                          </div>
                        </td>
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

          {/* System Health */}
          <div className="crm-card animate-fade-in-up" style={{ animationDelay: '250ms', overflow: 'hidden' }}>
            <div className="card-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
                <Activity size={14} color={T} /><h3>System Health</h3>
              </div>
              <span style={{ fontSize: '10px', fontWeight: '700', padding: '2px 8px', borderRadius: '99px', background: 'rgba(16,185,129,0.1)', color: '#10B981' }}>ALL OK</span>
            </div>
            <div style={{ padding: '4px 0' }}>
              {[
                { label: 'DB Integrity', value: '100%', icon: Database },
                { label: 'API Latency',  value: '~22ms', icon: Wifi },
                { label: 'Auth Service', value: 'Active', icon: Lock },
              ].map((item, i) => (
                <div key={item.label} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', borderBottom: i < 2 ? '1px solid var(--border)' : 'none' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '9px' }}>
                    <div style={{ width: '28px', height: '28px', borderRadius: '7px', background: 'rgba(16,185,129,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <item.icon size={13} color="#10B981" />
                    </div>
                    <span style={{ fontSize: '12px', color: 'var(--text-secondary)', fontWeight: '500' }}>{item.label}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
                    <span style={{ fontSize: '12px', fontWeight: '700', color: 'var(--text-primary)' }}>{item.value}</span>
                    <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: '#10B981', boxShadow: '0 0 6px rgba(16,185,129,0.6)' }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Actions */}
          <div className="crm-card animate-fade-in-up" style={{ animationDelay: '300ms', padding: '16px' }}>
            <h3 style={{ fontSize: '12px', fontWeight: '700', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', margin: '0 0 12px', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Zap size={13} color={G} />Quick Actions
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '7px' }}>
              {[
                { label: 'Verify Lawyers',   href: '/dashboard/admin/verify',    icon: Shield,    color: T },
                { label: 'Case Management',  href: '/dashboard/admin/cases',     icon: FileText,  color: '#6366F1' },
                { label: 'User Management',  href: '/dashboard/admin/users',     icon: Users,     color: '#F59E0B' },
                { label: 'Analytics',        href: '/dashboard/admin/analytics', icon: TrendingUp,color: '#10B981' },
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
