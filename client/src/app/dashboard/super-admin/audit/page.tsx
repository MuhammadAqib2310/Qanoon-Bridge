'use client';

import { useState, useMemo } from 'react';
import { 
  Shield, 
  Search, 
  Filter, 
  Clock,
  User,
  Settings,
  FileText,
  Lock,
  AlertTriangle,
  Eye,
  Download
} from 'lucide-react';
import { toast } from 'react-hot-toast';

type AuditAction = 'LOGIN' | 'CASE_CREATE' | 'VERIFICATION' | 'CONFIG_CHANGE' | 'USER_SUSPEND' | 'DOCUMENT_UPLOAD';

interface AuditLog {
  id: string;
  timestamp: string;
  actor: string;
  actorRole: string;
  action: AuditAction;
  description: string;
  ipAddress: string;
  severity: 'Info' | 'Warning' | 'Critical';
}

const actionIcons: Record<AuditAction, React.ElementType> = {
  LOGIN: Lock,
  CASE_CREATE: FileText,
  VERIFICATION: Shield,
  CONFIG_CHANGE: Settings,
  USER_SUSPEND: AlertTriangle,
  DOCUMENT_UPLOAD: FileText,
};

const severityStyle: Record<string, { background: string; color: string }> = {
  Info: { background: '#dbeafe', color: '#1e40af' },
  Warning: { background: '#fef9c3', color: '#854d0e' },
  Critical: { background: '#fee2e2', color: '#991b1b' },
};

export default function SuperAdminAuditLogs() {
  const [searchQuery, setSearchQuery] = useState('');
  const [severityFilter, setSeverityFilter] = useState('All');

  const logs: AuditLog[] = [
    { id: 'AL-9901', timestamp: '2026-03-28 14:32:11', actor: 'Admin Punjab', actorRole: 'admin', action: 'VERIFICATION', description: 'Approved lawyer Adv. Sabir Ahmed (PBC-1029)', ipAddress: '103.25.XX.XX', severity: 'Info' },
    { id: 'AL-9902', timestamp: '2026-03-28 14:18:05', actor: 'Super Admin', actorRole: 'super_admin', action: 'CONFIG_CHANGE', description: 'Updated geofencing radius from 25km to 50km globally', ipAddress: '182.180.XX.XX', severity: 'Warning' },
    { id: 'AL-9903', timestamp: '2026-03-28 13:55:22', actor: 'Admin Sindh', actorRole: 'admin', action: 'USER_SUSPEND', description: 'Suspended user U-1006 (Adv. Mahrin Shah) — credential mismatch', ipAddress: '103.25.XX.XX', severity: 'Critical' },
    { id: 'AL-9904', timestamp: '2026-03-28 12:01:44', actor: 'Fatima Noor', actorRole: 'citizen', action: 'CASE_CREATE', description: 'Filed case QB-10293 — Property Dispute Gulberg III', ipAddress: '39.32.XX.XX', severity: 'Info' },
    { id: 'AL-9905', timestamp: '2026-03-28 11:45:33', actor: 'Adv. Usman Ghani', actorRole: 'lawyer', action: 'DOCUMENT_UPLOAD', description: 'Uploaded case evidence for LD-4029', ipAddress: '182.180.XX.XX', severity: 'Info' },
    { id: 'AL-9906', timestamp: '2026-03-28 10:12:09', actor: 'Super Admin', actorRole: 'super_admin', action: 'CONFIG_CHANGE', description: 'Enabled blockchain audit trail for all tenants', ipAddress: '182.180.XX.XX', severity: 'Warning' },
    { id: 'AL-9907', timestamp: '2026-03-28 09:30:00', actor: 'System', actorRole: 'system', action: 'LOGIN', description: 'Failed login attempt — IP blocked after 5 tries', ipAddress: '203.101.XX.XX', severity: 'Critical' },
  ];

  const filteredLogs = useMemo(() => {
    return logs.filter(log => {
      const matchesSearch = log.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                           log.actor.toLowerCase().includes(searchQuery.toLowerCase()) ||
                           log.id.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesSeverity = severityFilter === 'All' || log.severity === severityFilter;
      return matchesSearch && matchesSeverity;
    });
  }, [searchQuery, severityFilter]);

  return (
    <div style={{ maxWidth: '1200px' }}>
      <div className="page-header" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
            <Shield size={14} color="#01411C" />
            <span style={{ fontSize: '11px', fontWeight: '600', color: '#01411C', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Immutable Record
            </span>
          </div>
          <h1 className="page-title">System Audit Logs</h1>
          <p className="page-subtitle">Tamper-proof record of all administrative actions, logins, and configuration changes</p>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button className="btn-secondary" onClick={() => toast.success('Audit log export starting...')}>
            <Download size={14} />
            Export Logs
          </button>
          <button className="btn-primary">
            <Shield size={14} />
            Run Integrity Check
          </button>
        </div>
      </div>

      {/* Summary Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginBottom: '24px' }}>
        {[
          { label: 'Total Events (24h)', value: '1,247', color: '#111827' },
          { label: 'Info Events', value: '1,180', color: '#1e40af' },
          { label: 'Warnings', value: '52', color: '#854d0e' },
          { label: 'Critical Alerts', value: '15', color: '#991b1b' },
        ].map((stat) => (
          <div key={stat.label} className="stat-card">
            <p style={{ fontSize: '12px', color: '#6b7280', fontWeight: '500', margin: '0 0 8px' }}>{stat.label}</p>
            <p style={{ fontSize: '24px', fontWeight: '700', color: stat.color, margin: 0 }}>{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Audit Log Table */}
      <div className="crm-card">
        <div style={{ padding: '16px 20px', borderBottom: '1px solid #e5e7eb', display: 'flex', gap: '12px', alignItems: 'center' }}>
          <div style={{ position: 'relative', flex: 1 }}>
            <Search size={14} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} />
            <input 
              type="text" 
              placeholder="Search audit logs..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{ width: '100%', padding: '8px 10px 8px 32px', borderRadius: '6px', border: '1px solid #e5e7eb', fontSize: '13px' }}
            />
          </div>
          <select
            value={severityFilter}
            onChange={(e) => setSeverityFilter(e.target.value)}
            style={{ padding: '8px 12px', borderRadius: '6px', border: '1px solid #e5e7eb', fontSize: '13px', background: 'white' }}
          >
            <option value="All">All Severity</option>
            <option value="Info">Info</option>
            <option value="Warning">Warning</option>
            <option value="Critical">Critical</option>
          </select>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table className="crm-table">
            <thead>
              <tr>
                <th>Log ID</th>
                <th>Timestamp</th>
                <th>Actor</th>
                <th>Action</th>
                <th>Description</th>
                <th>Severity</th>
                <th>IP</th>
              </tr>
            </thead>
            <tbody>
              {filteredLogs.map((log) => {
                const ActionIcon = actionIcons[log.action] || FileText;
                return (
                  <tr key={log.id}>
                    <td>
                      <span style={{ fontFamily: 'monospace', fontWeight: '600', color: '#01411C', fontSize: '12px' }}>{log.id}</span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#6b7280' }}>
                        <Clock size={11} />
                        <span style={{ fontSize: '12px' }}>{log.timestamp}</span>
                      </div>
                    </td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <div style={{ 
                          width: '24px', height: '24px', background: '#f0faf4', borderRadius: '4px',
                          display: 'flex', alignItems: 'center', justifyContent: 'center'
                        }}>
                          <User size={12} color="#01411C" />
                        </div>
                        <div>
                          <p style={{ fontSize: '12px', fontWeight: '600', margin: 0 }}>{log.actor}</p>
                          <p style={{ fontSize: '10px', color: '#9ca3af', margin: 0 }}>{log.actorRole}</p>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <ActionIcon size={12} color="#6b7280" />
                        <span style={{ fontSize: '11px', fontWeight: '600', color: '#374151', textTransform: 'uppercase', letterSpacing: '0.03em' }}>{log.action.replace('_', ' ')}</span>
                      </div>
                    </td>
                    <td style={{ fontSize: '12px', color: '#374151', maxWidth: '260px' }}>{log.description}</td>
                    <td>
                      <span className="badge" style={severityStyle[log.severity]}>{log.severity}</span>
                    </td>
                    <td style={{ fontSize: '11px', color: '#9ca3af', fontFamily: 'monospace' }}>{log.ipAddress}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div style={{ padding: '12px 20px', borderTop: '1px solid #e5e7eb', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: '12px', color: '#6b7280' }}>Showing {filteredLogs.length} of {logs.length} events</span>
          <span style={{ fontSize: '11px', color: '#9ca3af' }}>Logs are immutable and blockchain-verifiable</span>
        </div>
      </div>
    </div>
  );
}
