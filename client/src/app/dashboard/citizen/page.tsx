'use client';

import { useAuth } from '@/context/AuthContext';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { caseService } from '@/services/api';
import type { Case } from '@/types';
import Link from 'next/link';
import {
  FileText,
  Clock,
  MapPin,
  ChevronRight,
  UserCheck,
  FileCheck,
  Plus,
  Loader2,
} from 'lucide-react';

const statusStyle: Record<string, { background: string; color: string }> = {
  resolved:     { background: '#dcf5e7', color: '#01411C' },
  assigned:     { background: '#dbeafe', color: '#1e40af' },
  submitted:    { background: '#fef9c3', color: '#854d0e' },
  under_review: { background: '#fef9c3', color: '#854d0e' },
  in_progress:  { background: '#ede9fe', color: '#6d28d9' },
  closed:       { background: '#f3f4f6', color: '#6b7280' },
  rejected:     { background: '#fee2e2', color: '#991b1b' },
};

export default function CitizenDashboard() {
  const { user } = useAuth();
  const router = useRouter();
  const [cases, setCases] = useState<Case[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchCases = async () => {
      try {
        setIsLoading(true);
        const response = await caseService.getMy();
        setCases(response.data.cases || []);
      } catch (err: any) {
        console.error('Failed to fetch cases:', err);
        setError('Failed to load cases');
      } finally {
        setIsLoading(false);
      }
    };

    if (user) {
      fetchCases();
    }
  }, [user]);

  const stats = [
    {
      label: 'Total Submissions',
      value: cases.length.toString(),
      icon: FileText,
    },
    {
      label: 'Under Review',
      value: cases.filter(c => c.status === 'submitted' || c.status === 'under_review').length.toString(),
      icon: Clock,
    },
    {
      label: 'Counsel Assigned',
      value: cases.filter(c => c.status === 'assigned' || c.status === 'in_progress').length.toString(),
      icon: UserCheck,
    },
    {
      label: 'Resolved',
      value: cases.filter(c => c.status === 'resolved').length.toString(),
      icon: FileCheck,
    },
  ];

  const formatDate = (dateString: string) => {
    if (!dateString) return '—';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    });
  };

  const formatStatus = (status: string) => {
    const map: Record<string, string> = {
      submitted:    'Submitted',
      under_review: 'Under Review',
      validated:    'Validated',
      assigned:     'Lawyer Assigned',
      in_progress:  'In Progress',
      aggregated:   'Aggregated',
      resolved:     'Resolved',
      closed:       'Closed',
      rejected:     'Rejected',
    };
    return map[status] ?? status.charAt(0).toUpperCase() + status.slice(1);
  };

  return (
    <div style={{ maxWidth: '1200px' }}>
      {/* Page Header */}
      <div className="page-header" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h1 className="page-title">Welcome, {user?.full_name || 'Citizen'}</h1>
          <p className="page-subtitle">Citizen Legal Portal — track your case submissions and legal proceedings</p>
        </div>
        <button className="btn-primary" onClick={() => router.push('/dashboard/citizen/cases')}>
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
                Your Cases
              </h2>
              <p style={{ fontSize: '12px', color: '#6b7280', margin: 0 }}>
                {cases.length} cases on record
              </p>
            </div>
            <button className="btn-secondary" style={{ fontSize: '12px' }}>View All</button>
          </div>
          
          <div style={{ overflowX: 'auto' }}>
            {isLoading ? (
              <div style={{ 
                display: 'flex', alignItems: 'center', justifyContent: 'center', 
                padding: '40px', gap: '8px', color: '#6b7280' 
              }}>
                <Loader2 size={16} className="animate-spin" />
                Loading cases...
              </div>
            ) : error ? (
              <div style={{ 
                padding: '40px', textAlign: 'center', color: '#dc2626' 
              }}>
                {error}
              </div>
            ) : cases.length === 0 ? (
              <div style={{ 
                padding: '40px', textAlign: 'center', color: '#6b7280' 
              }}>
                <FileText size={24} style={{ margin: '0 auto 8px', opacity: 0.5 }} />
                <p style={{ margin: 0, fontSize: '14px' }}>No cases filed yet</p>
                <p style={{ margin: '4px 0 0', fontSize: '12px' }}>Click "New Case Filing" to get started</p>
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
                  {cases.map((caseItem) => (
                    <tr key={caseItem.id}>
                      <td>
                        <span style={{ fontFamily: 'monospace', fontSize: '12px', fontWeight: '600', color: '#01411C' }}>
                          {caseItem.id}
                        </span>
                      </td>
                      <td style={{ fontWeight: '500', color: '#111827' }}>{caseItem.title}</td>
                      <td>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#6b7280' }}>
                          <MapPin size={11} />
                          {caseItem.location_city || caseItem.location_district || 'Not specified'}
                        </span>
                      </td>
                      <td style={{ color: '#9ca3af' }}>{formatDate(caseItem.submitted_at)}</td>
                      <td>
                        <span className="badge" style={statusStyle[caseItem.status] || { background: '#f3f4f6', color: '#6b7280' }}>
                          {formatStatus(caseItem.status)}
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
            )}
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
                  Verified lawyers available in your area
                </p>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0' }}>
                {[
                  { label: 'Your Location', value: 'Pakistan' },
                  { label: 'Area Coverage', value: 'Available' },
                  { label: 'Legal Support', value: '24/7' },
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
              <button className="btn-primary" style={{ width: '100%', justifyContent: 'center', marginTop: '14px' }} onClick={() => router.push('/dashboard/citizen/find')}>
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
              {[
                { label: 'Submit New Case', href: '/dashboard/citizen/cases' },
                { label: 'Upload Documents', href: '/dashboard/citizen/cases' },
                { label: 'Contact Support', href: '/contact' },
              ].map(({ label, href }) => (
                <Link
                  key={label}
                  href={href}
                  className="btn-secondary"
                  style={{ justifyContent: 'flex-start', width: '100%' }}
                >
                  {label}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
