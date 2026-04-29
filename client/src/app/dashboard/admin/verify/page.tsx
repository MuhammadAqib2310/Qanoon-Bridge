'use client';

import { useState, useEffect } from 'react';
import { Users, CheckCircle, XCircle, FileText, Search, Shield, Loader2, RefreshCw, MapPin, Award } from 'lucide-react';
import { toast } from 'react-hot-toast';
import api from '@/services/api';

interface PendingLawyer {
  user_id: string;
  full_name: string;
  email: string;
  bar_license_no: string;
  specialization: string;
  experience_years: number;
  service_city: string;
  service_province: string;
  registered_at: string;
  verification_status: string;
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
    try {
      setIsLoading(true);
      setError(null);
      const [pendingRes, verifiedRes] = await Promise.all([
        api.get<{ lawyers: PendingLawyer[] }>('/lawyers/pending'),
        api.get<{ lawyers: PendingLawyer[] }>('/lawyers?limit=1'),
      ]);
      setPendingLawyers(pendingRes.data.lawyers || []);
      // Get counts from analytics
      try {
        const analyticsRes = await api.get<{ stats: { verified_lawyers: number } }>('/analytics/dashboard');
        setVerifiedCount(analyticsRes.data.stats.verified_lawyers);
      } catch {
        // ignore
      }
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
        setVerifiedCount(prev => prev + 1);
        toast.success('Lawyer verified and approved successfully');
      } else {
        setRejectedCount(prev => prev + 1);
        toast.success('Lawyer application rejected');
      }
    } catch (err: any) {
      toast.error(err?.response?.data?.error || `Failed to ${action} lawyer`);
    } finally {
      setProcessingId(null);
    }
  };

  const filteredLawyers = pendingLawyers.filter(l =>
    !searchQuery ||
    (l.full_name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
    (l.bar_license_no || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
    (l.email || '').toLowerCase().includes(searchQuery.toLowerCase())
  );

  const formatDate = (d: string) =>
    d ? new Date(d).toLocaleDateString('en-PK', { year: 'numeric', month: 'short', day: 'numeric' }) : '—';

  return (
    <div style={{ maxWidth: '1200px' }}>
      <div className="page-header" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h1 className="page-title">Lawyer Verifications</h1>
          <p className="page-subtitle">Review and validate Bar Council credentials for new legal practitioners</p>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button className="btn-secondary" onClick={fetchPending} disabled={isLoading}>
            <RefreshCw size={14} />
            Refresh
          </button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: '24px' }}>
        <div className="crm-card">
          <div style={{ padding: '16px 20px', borderBottom: '1px solid #e5e7eb', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 style={{ fontSize: '14px', fontWeight: '700', margin: 0 }}>
              Pending Queue
              {!isLoading && (
                <span style={{ marginLeft: '8px', padding: '2px 8px', background: '#fef9c3', color: '#854d0e', borderRadius: '99px', fontSize: '11px', fontWeight: '700' }}>
                  {pendingLawyers.length}
                </span>
              )}
            </h2>
            <div style={{ position: 'relative', width: '220px' }}>
              <Search size={14} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} />
              <input
                type="text"
                placeholder="Search by name or bar ID..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                style={{ width: '100%', padding: '6px 10px 6px 30px', borderRadius: '6px', border: '1px solid #e5e7eb', fontSize: '12px', outline: 'none', boxSizing: 'border-box' }}
              />
            </div>
          </div>

          {isLoading ? (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '60px', gap: '10px', color: '#6b7280' }}>
              <Loader2 size={18} className="animate-spin" />
              <span style={{ fontSize: '13px' }}>Loading verification queue...</span>
            </div>
          ) : error ? (
            <div style={{ padding: '48px', textAlign: 'center' }}>
              <p style={{ fontSize: '14px', color: '#DC2626', margin: '0 0 16px' }}>{error}</p>
              <button className="btn-secondary" onClick={fetchPending}><RefreshCw size={13} />Retry</button>
            </div>
          ) : filteredLawyers.length === 0 ? (
            <div style={{ padding: '60px 20px', textAlign: 'center' }}>
              <CheckCircle size={32} color="#10B981" style={{ marginBottom: '12px' }} />
              <p style={{ fontSize: '14px', fontWeight: '600', color: '#6b7280', margin: '0 0 4px' }}>
                {pendingLawyers.length === 0 ? 'No pending verifications' : 'No results match your search'}
              </p>
              <p style={{ fontSize: '12px', color: '#9ca3af', margin: 0 }}>
                {pendingLawyers.length === 0 ? 'All lawyer applications have been processed' : ''}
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
                  {filteredLawyers.map((lawyer) => (
                    <tr key={lawyer.user_id}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <div style={{
                            width: '34px', height: '34px',
                            background: 'linear-gradient(135deg, #0F766E, #0D9488)',
                            borderRadius: '8px', display: 'flex', alignItems: 'center',
                            justifyContent: 'center', color: 'white', fontSize: '12px',
                            fontWeight: '700', flexShrink: 0,
                          }}>
                            {(lawyer.full_name || 'LA').split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
                          </div>
                          <div>
                            <p style={{ fontWeight: '600', margin: 0, fontSize: '13px' }}>{lawyer.full_name}</p>
                            <p style={{ fontSize: '11px', color: '#6b7280', margin: 0 }}>{lawyer.email}</p>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span style={{ fontFamily: 'monospace', fontWeight: '600', color: '#0F766E', fontSize: '12px' }}>
                          {lawyer.bar_license_no || '—'}
                        </span>
                      </td>
                      <td>
                        <span className="badge badge-blue">{lawyer.specialization || 'General'}</span>
                      </td>
                      <td>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#6b7280', fontSize: '12px' }}>
                          <MapPin size={11} />
                          {lawyer.service_city || lawyer.service_province || '—'}
                        </span>
                      </td>
                      <td style={{ color: '#9ca3af', fontSize: '12px' }}>{formatDate(lawyer.registered_at)}</td>
                      <td>
                        <div style={{ display: 'flex', gap: '8px' }}>
                          <button
                            onClick={() => handleAction(lawyer.user_id, 'approve')}
                            disabled={processingId === lawyer.user_id}
                            style={{
                              display: 'flex', alignItems: 'center', gap: '4px',
                              padding: '5px 10px', background: '#f0faf4',
                              border: '1px solid #dcf5e7', borderRadius: '6px',
                              fontSize: '11px', fontWeight: '600', color: '#0F766E',
                              cursor: 'pointer', opacity: processingId === lawyer.user_id ? 0.5 : 1,
                            }}
                          >
                            {processingId === lawyer.user_id ? <Loader2 size={12} className="animate-spin" /> : <CheckCircle size={12} />}
                            Approve
                          </button>
                          <button
                            onClick={() => handleAction(lawyer.user_id, 'reject')}
                            disabled={processingId === lawyer.user_id}
                            style={{
                              display: 'flex', alignItems: 'center', gap: '4px',
                              padding: '5px 10px', background: '#fef2f2',
                              border: '1px solid #fecaca', borderRadius: '6px',
                              fontSize: '11px', fontWeight: '600', color: '#dc2626',
                              cursor: 'pointer', opacity: processingId === lawyer.user_id ? 0.5 : 1,
                            }}
                          >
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
          )}
        </div>

        {/* Stats Sidebar */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div className="crm-card" style={{ padding: '20px' }}>
            <h3 style={{ fontSize: '13px', fontWeight: '700', marginBottom: '16px' }}>Verification Stats</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {[
                { label: 'Total Verified', value: verifiedCount, color: '#0F766E' },
                { label: 'Pending Review', value: pendingLawyers.length, color: '#854d0e' },
                { label: 'Rejected (Session)', value: rejectedCount, color: '#dc2626' },
              ].map(item => (
                <div key={item.label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '12px', color: '#6b7280' }}>{item.label}</span>
                  <span style={{ fontSize: '14px', fontWeight: '700', color: item.color }}>{item.value}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="crm-card" style={{ padding: '20px', background: '#0F766E', color: 'white' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
              <Shield size={16} />
              <h3 style={{ fontSize: '13px', fontWeight: '700', margin: 0 }}>Verification Policy</h3>
            </div>
            <p style={{ fontSize: '12px', opacity: 0.85, margin: 0, lineHeight: '1.5' }}>
              All lawyers must have a valid Bar Council license. Verify credentials before approving.
            </p>
          </div>

          <div className="crm-card" style={{ padding: '20px' }}>
            <h3 style={{ fontSize: '13px', fontWeight: '700', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Award size={14} color="#0F766E" />
              Verification Checklist
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {[
                'Valid Bar Council License',
                'CNIC Identity Match',
                'Specialization Credentials',
                'No Disciplinary Record',
              ].map((item, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', color: '#374151' }}>
                  <div style={{ width: '16px', height: '16px', borderRadius: '50%', border: '1.5px solid #0F766E', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#0F766E' }} />
                  </div>
                  {item}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
