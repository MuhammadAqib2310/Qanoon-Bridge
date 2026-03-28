'use client';

import { useAuth } from '@/context/AuthContext';
import {
  FileText,
  Clock,
  MapPin,
  ChevronRight,
  UserCheck,
  FileCheck,
  Plus,
} from 'lucide-react';

const statusStyle: Record<string, { background: string; color: string }> = {
  'Resolved': { background: '#dcf5e7', color: '#01411C' },
  'Lawyer Assigned': { background: '#dbeafe', color: '#1e40af' },
  'Under Review': { background: '#fef9c3', color: '#854d0e' },
};

export default function CitizenDashboard() {
  const { user } = useAuth();

  const recentCases = [
    { id: 'QB-10293', title: 'Property Dispute - Gulberg III', status: 'Under Review', date: '2026-03-25', location: 'Lahore' },
    { id: 'QB-10256', title: 'Consumer Rights Violation', status: 'Lawyer Assigned', date: '2026-03-24', location: 'Lahore' },
    { id: 'QB-10112', title: 'Tenant/Landlord Conflict', status: 'Resolved', date: '2026-03-20', location: 'Lahore' },
  ];

  const stats = [
    { label: 'Total Submissions', value: '3', icon: FileText },
    { label: 'Under Review', value: '1', icon: Clock },
    { label: 'Counsel Assigned', value: '1', icon: UserCheck },
    { label: 'Resolved', value: '1', icon: FileCheck },
  ];

  return (
    <div style={{ maxWidth: '1200px' }}>
      {/* Page Header */}
      <div className="page-header" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h1 className="page-title">Welcome, {user?.full_name || 'Citizen'}</h1>
          <p className="page-subtitle">Citizen Legal Portal — track your case submissions and legal proceedings</p>
        </div>
        <button className="btn-primary">
          <Plus size={14} />
          New Case Filing
        </button>
      </div>

      {/* Stats Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginBottom: '24px' }}>
        {stats.map((stat) => (
          <div key={stat.label} className="stat-card">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
              <span style={{ fontSize: '12px', color: '#6b7280', fontWeight: '500' }}>{stat.label}</span>
              <div style={{ 
                width: '28px', height: '28px', background: '#f0faf4', borderRadius: '6px',
                display: 'flex', alignItems: 'center', justifyContent: 'center'
              }}>
                <stat.icon size={14} color="#01411C" />
              </div>
            </div>
            <p style={{ fontSize: '24px', fontWeight: '700', color: '#111827', margin: 0 }}>{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Main Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: '20px' }}>
        {/* Cases Table */}
        <div className="crm-card">
          <div style={{ 
            padding: '16px 20px', borderBottom: '1px solid #e5e7eb',
            display: 'flex', alignItems: 'center', justifyContent: 'space-between'
          }}>
            <div>
              <h2 style={{ fontSize: '14px', fontWeight: '600', color: '#111827', margin: '0 0 2px' }}>
                Active Submissions
              </h2>
              <p style={{ fontSize: '12px', color: '#6b7280', margin: 0 }}>
                {recentCases.length} cases on record
              </p>
            </div>
            <button className="btn-secondary" style={{ fontSize: '12px' }}>View All</button>
          </div>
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
                {recentCases.map((record) => (
                  <tr key={record.id}>
                    <td>
                      <span style={{ fontFamily: 'monospace', fontSize: '12px', fontWeight: '600', color: '#01411C' }}>
                        {record.id}
                      </span>
                    </td>
                    <td style={{ fontWeight: '500', color: '#111827' }}>{record.title}</td>
                    <td>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#6b7280' }}>
                        <MapPin size={11} />
                        {record.location}
                      </span>
                    </td>
                    <td style={{ color: '#9ca3af' }}>{record.date}</td>
                    <td>
                      <span className="badge" style={statusStyle[record.status] || {}}>
                        {record.status}
                      </span>
                    </td>
                    <td>
                      <button style={{
                        background: 'none', border: 'none', cursor: 'pointer',
                        color: '#9ca3af', padding: '4px'
                      }}>
                        <ChevronRight size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Sidebar Info */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {/* Local Jurisdiction */}
          <div className="crm-card">
            <div style={{ padding: '14px 16px', borderBottom: '1px solid #e5e7eb' }}>
              <h3 style={{ fontSize: '13px', fontWeight: '600', color: '#111827', margin: 0 }}>Local Jurisdiction</h3>
            </div>
            <div style={{ padding: '16px' }}>
              <div style={{ 
                padding: '10px 12px', background: '#f0faf4', borderRadius: '6px',
                border: '1px solid #dcf5e7', marginBottom: '14px'
              }}>
                <p style={{ fontSize: '12px', color: '#01411C', margin: 0, fontWeight: '500' }}>
                  12 verified lawyers available in Gulberg, Lahore
                </p>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0' }}>
                {[
                  { label: 'Avg. Wait Time', value: '1.4 Days' },
                  { label: 'Area Coverage', value: 'High Density' },
                  { label: 'Nearby Court', value: 'Lahore HC' },
                ].map((item, i) => (
                  <div key={i} style={{
                    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                    padding: '10px 0', borderBottom: i < 2 ? '1px solid #f3f4f6' : 'none'
                  }}>
                    <span style={{ fontSize: '12px', color: '#6b7280' }}>{item.label}</span>
                    <span style={{ fontSize: '12px', fontWeight: '600', color: '#111827' }}>{item.value}</span>
                  </div>
                ))}
              </div>
              <button className="btn-primary" style={{ width: '100%', justifyContent: 'center', marginTop: '14px' }}>
                Find a Lawyer
              </button>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="crm-card">
            <div style={{ padding: '14px 16px', borderBottom: '1px solid #e5e7eb' }}>
              <h3 style={{ fontSize: '13px', fontWeight: '600', color: '#111827', margin: 0 }}>Quick Actions</h3>
            </div>
            <div style={{ padding: '12px 16px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {['Submit New Case', 'Upload Documents', 'Contact Support'].map((action) => (
                <button
                  key={action}
                  className="btn-secondary"
                  style={{ justifyContent: 'flex-start', width: '100%' }}
                >
                  {action}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
