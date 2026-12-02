'use client';

import { useState, useEffect } from 'react';
import {
  CheckCircle, XCircle, Search, Shield, Loader2, RefreshCw,
  MapPin, Award, Star, Briefcase, AlertCircle, Users,
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import api from '@/services/api';

const T = '#0F766E';

interface PendingLawyer {
  user_id: string; full_name: string; email: string;
  bar_license_no: string; specialization: string;
  experience_years: number; service_city: string;
  service_province: string; registered_at: string;
  verification_status: string;
}

function Skeleton({ w = '100%', h = '16px', r = '6px' }: { w?: string; h?: string; r?: string }) {
  return <div className="skeleton" style={{ width: w, height: h, borderRadius: r }} />;
}

const specColors: Record<string, { bg: string; color: string }> = {
  Criminal:  { bg: '#FFF1F2', color: '#BE123C' },
  Family:    { bg: '#F5F3FF', color: '#7C3AED' },
  Civil:     { bg: '#EFF6FF', color: '#1D4ED8' },
  Corporate: { bg: '#F0FDF4', color: '#166534' },
  Labor:     { bg: '#FFF7ED', color: '#9A3412' },
  Property:  { bg: '#FEFCE8', color: '#854D0E' },
  default:   { bg: '#F9FAFB', color: '#374151' },
};

function formatDate(d: string) {
  return d ? new Date(d).toLocaleDateString('en-PK', { year: 'numeric', month: 'short', day: 'numeric' }) : '—';
}

export default function LawyerVerification() {
  const [pendingLawyers, setPendingLawyers] = useState<PendingLawyer[]>([]);
  const [verifiedCount, setVerifiedCount] = useState(0);
  const [rejectedCount, setRejectedCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [processingId, setProcessingId] = useState<string | null>(null);

  const fetchPending = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [pendingRes] = await Promise.all([
        api.get<{ lawyers: PendingLawyer[] }>('/lawyers/pending'),
      ]);
      setPendingLawyers(pendingRes.data.lawyers || []);
      try {
        const analyticsRes = await api.get<{ stats: { verified_lawyers: number } }>('/analytics/dashboard');
        setVerifiedCount(analyticsRes.data.stats.verified_lawyers);
      } catch { /* ignore */ }
    } catch {
      setError('Failed to load verification queue.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { fetchPending(); }, []);

  const handleAction = async (userId: string, action: 'approve' | 'reject') => {
    setProcessingId(userId);
    try {
      await api.patch(`/lawyers/${userId}/verify`, { action });
      setPendingLawyers(prev => prev.filter(l => l.user_id !== userId));
      if (action === 'approve') {
        setVerifiedCount(p => p + 1);
        toast.success('✅ Lawyer verified and approved');
      } else {
        setRejectedCount(p => p + 1);
        toast.success('❌ Application rejected');
      }
    } catch (err: any) {
      toast.error(err?.response?.data?.error || `Failed to ${action}`);
    } finally {
      setProcessingId(null);
    }
  };

  const filtered = pendingLawyers.filter(l =>
    !searchQuery ||
    (l.full_name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
    (l.bar_license_no || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
    (l.email || '').toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div style={{ maxWidth: '1200px' }}>
      <div className="page-header">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
            <div style={{ width: '28px', height: '28px', borderRadius: '7px', background: 'rgba(15,118,110,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Shield size={14} color={T} />
            </div>
            <span style={{ fontSize: '11px', fontWeight: '700', color: T, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Bar Council Verification</span>
          </div>
          <h1 className="page-title">Lawyer Verifications</h1>
          <p className="page-subtitle">Review and validate Bar Council credentials for new legal practitioners</p>
        </div>
        <button className="btn-secondary" onClick={fetchPending} disabled={isLoading}>
          <RefreshCw size={14} style={{ animation: isLoading ? 'spin 0.7s linear infinite' : 'none' }} />Refresh
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: '24px' }}>

        {/* Main Table */}
        <div className="crm-card animate-fade-in-up">
          <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <h2 style={{ fontSize: '14px', fontWeight: '700', color: 'var(--text-primary)', margin: 0 }}>Pending Queue</h2>
              {!isLoading && pendingLawyers.length > 0 && (
                <span style={{ padding: '2px 8px', background: '#FEF9C3', color: '#854D0E', borderRadius: '99px', fontSize: '11px', fontWeight: '700' }}>
                  {pendingLawyers.length} pending
                </span>
              )}
            </div>
            <div style={{ position: 'relative', width: '220px' }}>
              <Search size={13} style={{ position: 'absolute', left: '9px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', pointerEvents: 'none' }} />
              <input
                type="text"
                placeholder="Search by name or bar ID..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                style={{ width: '100%', padding: '7px 10px 7px 28px', borderRadius: '8px', border: '1px solid var(--border)', fontSize: '12px', outline: 'none', background: 'var(--surface)', color: 'var(--text-primary)', boxSizing: 'border-box' }}
                onFocus={e => e.currentTarget.style.borderColor = T}
                onBlur={e => e.currentTarget.style.borderColor = 'var(--border)'}
              />
            </div>
          </div>

          {isLoading ? (
            <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {[1,2,3].map(i => (
                <div key={i} style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                  <Skeleton w="38px" h="38px" r="10px" />
                  <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <Skeleton w="50%" h="13px" /><Skeleton w="35%" h="11px" />
                  </div>
                  <Skeleton w="60px" h="22px" r="99px" />
                  <Skeleton w="100px" h="28px" r="7px" />
                </div>
              ))}
            </div>
          ) : error ? (
            <div style={{ padding: '48px', textAlign: 'center' }}>
              <AlertCircle size={32} color="#DC2626" style={{ marginBottom: '12px' }} />
              <p style={{ fontSize: '14px', color: '#DC2626', margin: '0 0 16px' }}>{error}</p>
              <button className="btn-secondary" onClick={fetchPending}><RefreshCw size={13} />Retry</button>
            </div>
          ) : filtered.length === 0 ? (
            <div style={{ padding: '60px 20px', textAlign: 'center' }}>
              <div style={{ width: '56px', height: '56px', borderRadius: '14px', background: 'rgba(16,185,129,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 14px' }}>
                <CheckCircle size={26} color="#10B981" />
              </div>
              <p style={{ fontSize: '15px', fontWeight: '700', color: 'var(--text-primary)', margin: '0 0 6px' }}>
                {pendingLawyers.length === 0 ? 'All caught up!' : 'No results found'}
              </p>
              <p style={{ fontSize: '12px', color: 'var(--text-muted)', margin: 0 }}>
                {pendingLawyers.length === 0 ? 'All lawyer applications have been processed' : 'Try a different search term'}
              </p>
            </div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table className="crm-table">
                <thead>
                  <tr>
                    <th>Practitioner</th>
                    <th>Bar License</th>
                    <th>Specialty</th>
                    <th>Location</th>
                    <th>Applied</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map(lawyer => {
                    const sp = specColors[lawyer.specialization] || specColors.default;
                    return (
                      <tr key={lawyer.user_id}>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '11px' }}>
                            <div style={{ width: '36px', height: '36px', background: `linear-gradient(135deg,${T},#0D9488)`, borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontSize: '12px', fontWeight: '800', flexShrink: 0, boxShadow: '0 2px 8px rgba(15,118,110,0.3)' }}>
                              {(lawyer.full_name||'LA').split(' ').map(n=>n[0]).join('').slice(0,2).toUpperCase()}
                            </div>
                            <div>
                              <p style={{ fontWeight: '600', margin: 0, fontSize: '13px', color: 'var(--text-primary)' }}>{lawyer.full_name}</p>
                              <p style={{ fontSize: '11px', color: 'var(--text-muted)', margin: 0 }}>{lawyer.email}</p>
                            </div>
                          </div>
                        </td>
                        <td>
                          <span style={{ fontFamily: 'monospace', fontWeight: '700', color: T, fontSize: '12px', background: 'rgba(15,118,110,0.08)', padding: '2px 8px', borderRadius: '5px' }}>
                            {lawyer.bar_license_no || '—'}
                          </span>
                        </td>
                        <td>
                          <span style={{ fontSize: '11px', fontWeight: '600', padding: '3px 9px', borderRadius: '99px', background: sp.bg, color: sp.color }}>
                            {lawyer.specialization || 'General'}
                          </span>
                        </td>
                        <td>
                          <span style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--text-muted)', fontSize: '12px' }}>
                            <MapPin size={11}/>{lawyer.service_city || lawyer.service_province || '—'}
                          </span>
                        </td>
                        <td style={{ color: 'var(--text-muted)', fontSize: '12px', whiteSpace: 'nowrap' }}>{formatDate(lawyer.registered_at)}</td>
                        <td>
                          <div style={{ display: 'flex', gap: '6px' }}>
                            <button onClick={() => handleAction(lawyer.user_id,'approve')} disabled={processingId===lawyer.user_id} style={{ display:'flex',alignItems:'center',gap:'4px',padding:'5px 11px',background:'rgba(15,118,110,0.08)',border:'1px solid rgba(15,118,110,0.2)',borderRadius:'7px',fontSize:'11px',fontWeight:'700',color:T,cursor:'pointer',opacity:processingId===lawyer.user_id?0.5:1,transition:'all 0.15s' }}>
                              {processingId===lawyer.user_id?<Loader2 size={11} style={{animation:'spin 0.7s linear infinite'}}/>:<CheckCircle size={12}/>}Approve
                            </button>
                            <button onClick={() => handleAction(lawyer.user_id,'reject')} disabled={processingId===lawyer.user_id} style={{ display:'flex',alignItems:'center',gap:'4px',padding:'5px 11px',background:'#FFF1F2',border:'1px solid #FECDD3',borderRadius:'7px',fontSize:'11px',fontWeight:'700',color:'#DC2626',cursor:'pointer',opacity:processingId===lawyer.user_id?0.5:1,transition:'all 0.15s' }}>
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

        {/* Sidebar */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>

          {/* Stats */}
          <div className="crm-card animate-fade-in-up" style={{ animationDelay: '100ms', overflow: 'hidden' }}>
            <div style={{ background: `linear-gradient(135deg, #0A1628, #0F766E)`, padding: '20px', position: 'relative' }}>
              <div style={{ position: 'absolute', inset: 0, backgroundImage: 'radial-gradient(circle at 80% 50%, rgba(15,118,110,0.4) 0%, transparent 60%)', pointerEvents: 'none' }} />
              <div style={{ position: 'relative', zIndex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
                  <Shield size={16} color="white" />
                  <span style={{ fontSize: '13px', fontWeight: '700', color: 'white' }}>Verification Stats</span>
                </div>
                <div style={{ display: 'flex', gap: '20px' }}>
                  {[
                    { label: 'Verified', value: verifiedCount, color: '#10B981' },
                    { label: 'Pending',  value: pendingLawyers.length, color: '#F59E0B' },
                    { label: 'Rejected', value: rejectedCount, color: '#EF4444' },
                  ].map(item => (
                    <div key={item.label} style={{ textAlign: 'center' }}>
                      <p style={{ fontSize: '22px', fontWeight: '800', color: item.color, margin: 0, letterSpacing: '-0.03em' }}>{item.value}</p>
                      <p style={{ fontSize: '10px', color: 'rgba(255,255,255,0.6)', margin: 0, fontWeight: '600' }}>{item.label}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Checklist */}
          <div className="crm-card animate-fade-in-up" style={{ animationDelay: '150ms', padding: '20px' }}>
            <h3 style={{ fontSize: '13px', fontWeight: '700', color: 'var(--text-primary)', margin: '0 0 14px', display: 'flex', alignItems: 'center', gap: '7px' }}>
              <Award size={14} color={T} />Verification Checklist
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {[
                'Valid Bar Council License',
                'CNIC Identity Match',
                'Specialization Credentials',
                'No Disciplinary Record',
              ].map((item, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '9px 12px', background: 'rgba(15,118,110,0.04)', borderRadius: '8px', border: '1px solid rgba(15,118,110,0.1)' }}>
                  <div style={{ width: '18px', height: '18px', borderRadius: '50%', background: 'rgba(15,118,110,0.1)', border: `1.5px solid ${T}`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: T }} />
                  </div>
                  <span style={{ fontSize: '12px', color: 'var(--text-secondary)', fontWeight: '500' }}>{item}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Policy */}
          <div className="crm-card animate-fade-in-up" style={{ animationDelay: '200ms', padding: '20px', background: 'rgba(15,118,110,0.04)', borderColor: 'rgba(15,118,110,0.2)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
              <Shield size={15} color={T} />
              <h3 style={{ fontSize: '13px', fontWeight: '700', color: T, margin: 0 }}>Verification Policy</h3>
            </div>
            <p style={{ fontSize: '12px', color: 'var(--text-secondary)', margin: 0, lineHeight: '1.6' }}>
              All lawyers must have a valid Bar Council license. Verify credentials before approving. Rejected applications are logged for audit.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
