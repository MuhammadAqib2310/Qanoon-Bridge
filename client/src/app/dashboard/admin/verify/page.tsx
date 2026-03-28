'use client';

import { useState } from 'react';
import { Users, CheckCircle, XCircle, FileText, Search, Shield, Award, ExternalLink } from 'lucide-react';
import { toast } from 'react-hot-toast';

export default function LawyerVerification() {
  const [pendingVerifications, setPendingVerifications] = useState([
    { id: 'V-9021', name: 'Zafar Iqbal', barId: 'PBC-7721', specialty: 'Criminal', submissionDate: '2026-03-27' },
    { id: 'V-9022', name: 'Mahrin Shah', barId: 'SBC-4412', specialty: 'Corporate', submissionDate: '2026-03-28' },
    { id: 'V-9023', name: 'Ahmed Raza', barId: 'KBC-9901', specialty: 'Tax Law', submissionDate: '2026-03-28' },
  ]);

  const handleAction = (id: string, action: 'Approve' | 'Reject') => {
    setPendingVerifications(prev => prev.filter(v => v.id !== id));
    toast.success(`Lawyer ${action === 'Approve' ? 'verified' : 'rejected'} successfully`);
  };

  return (
    <div style={{ maxWidth: '1200px' }}>
      <div className="page-header" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h1 className="page-title">Lawyer Verifications</h1>
          <p className="page-subtitle">Review and validate Bar Council credentials for new legal practitioners</p>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button className="btn-secondary">Export Log</button>
          <button className="btn-primary">Verification Rules</button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: '24px' }}>
        <div className="crm-card">
          <div style={{ padding: '16px 20px', borderBottom: '1px solid #e5e7eb', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 style={{ fontSize: '14px', fontWeight: '700', margin: 0 }}>Pending Queue</h2>
            <div style={{ position: 'relative', width: '200px' }}>
              <Search size={14} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} />
              <input type="text" placeholder="Search by name..." style={{ width: '100%', padding: '6px 10px 6px 30px', borderRadius: '6px', border: '1px solid #e5e7eb', fontSize: '12px' }} />
            </div>
          </div>
          <table className="crm-table">
            <thead>
              <tr>
                <th>Identifier</th>
                <th>Practitioner Name</th>
                <th>Bar Number</th>
                <th>Specialty</th>
                <th>Documents</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {pendingVerifications.map((v) => (
                <tr key={v.id}>
                  <td><span style={{ fontFamily: 'monospace', fontWeight: '600', color: '#01411C' }}>{v.id}</span></td>
                  <td style={{ fontWeight: '600' }}>{v.name}</td>
                  <td>{v.barId}</td>
                  <td><span className="badge badge-blue">{v.specialty}</span></td>
                  <td>
                    <button style={{ background: 'none', border: 'none', color: '#01411C', display: 'flex', alignItems: 'center', gap: '4px', cursor: 'pointer', fontSize: '12px', fontWeight: '600' }}>
                      <FileText size={14} /> View
                    </button>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button 
                        onClick={() => handleAction(v.id, 'Approve')}
                        style={{ padding: '4px 8px', background: '#f0faf4', border: '1px solid #dcf5e7', borderRadius: '4px', color: '#01411C', cursor: 'pointer' }}
                      >
                        <CheckCircle size={14} />
                      </button>
                      <button 
                        onClick={() => handleAction(v.id, 'Reject')}
                        style={{ padding: '4px 8px', background: '#fef2f2', border: '1px solid #fecaca', borderRadius: '4px', color: '#dc2626', cursor: 'pointer' }}
                      >
                        <XCircle size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div className="crm-card" style={{ padding: '20px' }}>
            <h3 style={{ fontSize: '13px', fontWeight: '700', marginBottom: '12px' }}>Verification Stats</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ fontSize: '12px', color: '#6b7280' }}>Total Verified</span>
                <span style={{ fontSize: '12px', fontWeight: '700' }}>450</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ fontSize: '12px', color: '#6b7280' }}>Pending</span>
                <span style={{ fontSize: '12px', fontWeight: '700' }}>{pendingVerifications.length}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ fontSize: '12px', color: '#6b7280' }}>Rejected (MoM)</span>
                <span style={{ fontSize: '12px', fontWeight: '700' }}>12</span>
              </div>
            </div>
          </div>

          <div className="crm-card" style={{ padding: '20px', background: '#01411C', color: 'white' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
              <Shield size={16} />
              <h3 style={{ fontSize: '13px', fontWeight: '700', margin: 0 }}>Bar API Status</h3>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <div style={{ width: '8px', height: '8px', background: '#4ade80', borderRadius: '50%' }} />
              <span style={{ fontSize: '12px' }}>Connected to PBC Database</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
