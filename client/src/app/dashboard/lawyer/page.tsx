'use client';

import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import {
  FileText,
  MapPin,
  ChevronRight,
  CheckCircle,
  Scale,
  Plus,
} from 'lucide-react';

const urgencyStyle: Record<string, { background: string; color: string }> = {
  'Critical': { background: '#fee2e2', color: '#991b1b' },
  'High': { background: '#fef3c7', color: '#92400e' },
  'Medium': { background: '#dbeafe', color: '#1e40af' },
};

export default function LawyerDashboard() {
  const { user } = useAuth();
  const router = useRouter();

  const caseload = [
    { id: 'LD-4029', title: 'Cyber Fraud (Batched Filing)', urgency: 'High', location: 'Rawalpindi', date: '2026-03-26' },
    { id: 'LD-4102', title: 'Labor Rights Collective', urgency: 'Medium', location: 'Multan', date: '2026-03-24' },
    { id: 'LD-4221', title: 'Workplace Harassment Case', urgency: 'Critical', location: 'Islamabad', date: '2026-03-28' },
  ];

  const stats = [
    { label: 'Assigned Cases', value: '14' },
    { label: 'Districts Covered', value: '3' },
    { label: 'Platform Rating', value: '4.9' },
    { label: 'Win Rate', value: '87%' },
  ];

  return (
    <div style={{ maxWidth: '1200px' }}>
      {/* Page Header */}
      <div className="page-header" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h1 className="page-title">{user?.full_name || 'Lawyer'}</h1>
          <p className="page-subtitle">Verified Legal Practitioner · Punjab Bar Council</p>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button className="btn-secondary">
            <MapPin size={14} />
            Area Coverage
          </button>
          <button className="btn-primary">
            <Plus size={14} />
            Browse Cases
          </button>
        </div>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginBottom: '24px' }}>
        {stats.map((stat) => (
          <div key={stat.label} className="stat-card">
            <p style={{ fontSize: '12px', color: '#6b7280', fontWeight: '500', margin: '0 0 8px' }}>{stat.label}</p>
            <p style={{ fontSize: '24px', fontWeight: '700', color: '#111827', margin: 0 }}>{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Main Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 280px', gap: '20px' }}>
        {/* Case Table */}
        <div className="crm-card">
          <div style={{
            padding: '16px 20px', borderBottom: '1px solid #e5e7eb',
            display: 'flex', alignItems: 'center', justifyContent: 'space-between'
          }}>
            <div>
              <h2 style={{ fontSize: '14px', fontWeight: '600', color: '#111827', margin: '0 0 2px' }}>
                Active Docket
              </h2>
              <p style={{ fontSize: '12px', color: '#6b7280', margin: 0 }}>
                {caseload.length} cases assigned
              </p>
            </div>
            <button className="btn-secondary" style={{ fontSize: '12px' }}>View All Cases</button>
          </div>
          <div style={{ overflowX: 'auto' }}>
            <table className="crm-table">
              <thead>
                <tr>
                  <th>Case ID</th>
                  <th>Title</th>
                  <th>Urgency</th>
                  <th>Location</th>
                  <th>Filed</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {caseload.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <span style={{ fontFamily: 'monospace', fontSize: '12px', fontWeight: '600', color: '#01411C' }}>
                        {item.id}
                      </span>
                    </td>
                    <td style={{ fontWeight: '500', color: '#111827' }}>{item.title}</td>
                    <td>
                      <span className="badge" style={urgencyStyle[item.urgency] || {}}>
                        {item.urgency}
                      </span>
                    </td>
                    <td>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#6b7280' }}>
                        <MapPin size={11} />
                        {item.location}
                      </span>
                    </td>
                    <td style={{ color: '#9ca3af' }}>{item.date}</td>
                    <td>
                      <div style={{ display: 'flex', gap: '4px' }}>
                        <button style={{
                          background: 'none', border: '1px solid #e5e7eb', borderRadius: '4px',
                          padding: '4px 8px', cursor: 'pointer', fontSize: '11px', color: '#374151'
                        }}>
                          View
                        </button>
                        <button style={{
                          background: 'none', border: 'none', cursor: 'pointer',
                          color: '#9ca3af', padding: '4px'
                        }}>
                          <ChevronRight size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right Panel */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {/* Verification Status */}
          <div className="crm-card">
            <div style={{ padding: '14px 16px', borderBottom: '1px solid #e5e7eb' }}>
              <h3 style={{ fontSize: '13px', fontWeight: '600', color: '#111827', margin: 0 }}>
                Verification Status
              </h3>
            </div>
            <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {[
                { label: 'License Credential', status: 'Validated' },
                { label: 'Firm Compliance', status: 'Verified' },
                { label: 'Security Clearance', status: 'Approved' },
              ].map((item, i) => (
                <div key={i} style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  padding: '8px 10px', background: '#f0faf4', borderRadius: '6px',
                  border: '1px solid #dcf5e7'
                }}>
                  <span style={{ fontSize: '12px', color: '#374151' }}>{item.label}</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <CheckCircle size={13} color="#01411C" />
                    <span style={{ fontSize: '11px', fontWeight: '600', color: '#01411C' }}>
                      {item.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Jurisdiction */}
          <div className="crm-card">
            <div style={{ padding: '14px 16px', borderBottom: '1px solid #e5e7eb' }}>
              <h3 style={{ fontSize: '13px', fontWeight: '600', color: '#111827', margin: 0 }}>
                Jurisdiction Coverage
              </h3>
            </div>
            <div style={{ padding: '16px' }}>
              <div style={{ marginBottom: '12px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                  <span style={{ fontSize: '12px', color: '#6b7280' }}>Strength</span>
                  <span style={{ fontSize: '12px', fontWeight: '600', color: '#01411C' }}>88%</span>
                </div>
                <div style={{ height: '4px', background: '#e5e7eb', borderRadius: '4px' }}>
                  <div style={{ height: '100%', width: '88%', background: '#01411C', borderRadius: '4px' }} />
                </div>
              </div>
              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                {['Rawalpindi', 'Multan', 'Islamabad'].map((tag) => (
                  <span key={tag} style={{
                    padding: '3px 8px', background: '#f9fafb', border: '1px solid #e5e7eb',
                    borderRadius: '4px', fontSize: '11px', color: '#374151'
                  }}>
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Quick Action */}
          <button className="btn-primary" style={{ justifyContent: 'center', padding: '12px' }}>
            <Scale size={14} />
            Generate Case Report
          </button>
        </div>
      </div>
    </div>
  );
}
