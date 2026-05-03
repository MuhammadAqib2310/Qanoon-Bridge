'use client';

import { useState, useEffect, useMemo } from 'react';
import {
  Shield, Search, Clock, User, Settings, FileText,
  Lock, AlertTriangle, Download, Loader2, RefreshCw, Filter,
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import api from '@/services/api';

interface AuditLog {
  id: string;
  action: string;
  resource_type: string;
  ip_address: string;
  created_at: string;
  actor_name: string;
  actor_email: string;
  actor_role: string;
  severity: 'info' | 'warning' | 'critical';
  description: string;
}

const severityStyle: Record<string, { background: string; color: string }> = {
  info:     { background: '#dbeafe', color: '#1e40af' },
  warning:  { background: '#fef9c3', color: '#854d0e' },
  critical: { background: '#fee2e2', color: '#991b1b' },
};

const actionIcon = (action: string): React.ElementType => {
  if (action.includes('login'))    return Lock;
  if (action.includes('case'))     return FileText;
  if (action.includes('verif') || action.includes('lawyer')) return Shield;
  if (action.includes('config') || action.includes('tenant')) return Settings;
  if (action.includes('suspend') || action.includes('lock')) return AlertTriangle;
  return User;
};

function formatDate(d: string) {
  return new Date(d).toLocaleString('en-PK', {
    year: 'numeric', month: 'short', day: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
}

export default function SuperAdminAuditLogs() {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [severityFilter, setSeverityFilter] = useState('all');
  const [page, setPage] = useState(0);
  const PAGE_SIZE = 50;

  const fetchLogs = async (reset = false) => {
    setIsLoading(true);
    try {
      const offset = reset ? 0 : page * PAGE_SIZE;
      const res = await api.get<{ logs: AuditLog[]; total: number }>('/audit-logs', {
        params: { limit: PAGE_SIZE, offset, search: searchQuery || undefined },
      });
      if (reset) {
        setLogs(res.data.logs || []);
        setPage(0);
      } else {
        setLogs(res.data.logs || []);
      }
      setTotal(res.data.total || 0);
    } catch {
      toast.error('Failed to load audit logs');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { fetchLogs(true); }, []);

  const filteredLogs = useMemo(() => {
    return logs.filter(log => {
      const matchesSearch = !searchQuery ||
        log.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        log.actor_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        log.action.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesSeverity = severityFilter === 'all' || log.severity === severityFilter;
      return matchesSearch && matchesSeverity;
    });
  }, [logs, searchQuery, severityFilter]);

  const counts = useMemo(() => ({
    info:     logs.filter(l => l.severity === 'info').length,
    warning:  logs.filter(l => l.severity === 'warning').length,
    critical: logs.filter(l => l.severity === 'critical').length,
  }), [logs]);

  const exportLogs = () => {
    const csv = [
      ['ID', 'Timestamp', 'Actor', 'Role', 'Action', 'Description', 'Severity', 'IP'].join(','),
      ...filteredLogs.map(l => [
        l.id, formatDate(l.created_at), l.actor_name, l.actor_role,
        l.action, `"${l.description}"`, l.severity, l.ip_address || '',
      ].join(',')),
    ].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `audit-logs-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Audit log exported');
  };

  return (
    <div style={{ maxWidth: '1200px' }}>
      <div className="page-header">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
            <Shield size={14} color="#0F766E" />
            <span style={{ fontSize: '11px', fontWeight: '600', color: '#0F766E', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Live Audit Trail
            </span>
          </div>
          <h1 className="page-title">System Audit Logs</h1>
          <p className="page-subtitle">Real-time record of all administrative actions, logins, and configuration changes</p>
        </div>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <button className="btn-secondary" onClick={() => fetchLogs(true)} disabled={isLoading}>
            <RefreshCw size={14} style={{ animation: isLoading ? 'spin 0.7s linear infinite' : 'none' }} />
            Refresh
          </button>
          <button className="btn-secondary" onClick={exportLogs} disabled={filteredLogs.length === 0}>
            <Download size={14} />Export CSV
          </button>
        </div>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginBottom: '24px' }} className="dash-grid-4">
        {[
          { label: 'Total Events', value: total, color: '#111827' },
          { label: 'Info',         value: counts.info,     color: '#1e40af' },
          { label: 'Warnings',     value: counts.warning,  color: '#854d0e' },
          { label: 'Critical',     value: counts.critical, color: '#991b1b' },
        ].map(stat => (
          <div key={stat.label} className="stat-card" style={{ padding: '16px' }}>
            <p style={{ fontSize: '11px', color: '#6b7280', fontWeight: '600', margin: '0 0 6px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{stat.label}</p>
            <p style={{ fontSize: '26px', fontWeight: '800', color: stat.color, margin: 0, letterSpacing: '-0.03em' }}>
              {isLoading ? '—' : stat.value.toLocaleString()}
            </p>
          </div>
        ))}
      </div>

      {/* Table */}
      <div className="crm-card">
        <div style={{ padding: '16px 20px', borderBottom: '1px solid #e5e7eb', display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
          <div style={{ position: 'relative', flex: 1, minWidth: '200px' }}>
            <Search size={14} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} />
            <input
              type="text"
              placeholder="Search by actor, action, description..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              style={{ width: '100%', padding: '8px 10px 8px 32px', borderRadius: '6px', border: '1px solid #e5e7eb', fontSize: '13px', outline: 'none', boxSizing: 'border-box' }}
            />
          </div>
          <select
            value={severityFilter}
            onChange={e => setSeverityFilter(e.target.value)}
            style={{ padding: '8px 12px', borderRadius: '6px', border: '1px solid #e5e7eb', fontSize: '13px', background: 'white' }}
          >
            <option value="all">All Severity</option>
            <option value="info">Info</option>
            <option value="warning">Warning</option>
            <option value="critical">Critical</option>
          </select>
        </div>

        {isLoading ? (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '60px', gap: '10px', color: '#6b7280' }}>
            <Loader2 size={18} style={{ animation: 'spin 0.7s linear infinite' }} />
            <span style={{ fontSize: '13px' }}>Loading audit logs...</span>
          </div>
        ) : filteredLogs.length === 0 ? (
          <div style={{ padding: '60px', textAlign: 'center' }}>
            <Shield size={32} color="#d1d5db" style={{ marginBottom: '12px' }} />
            <p style={{ fontSize: '14px', fontWeight: '600', color: '#6b7280', margin: 0 }}>No audit logs found</p>
            <p style={{ fontSize: '12px', color: '#9ca3af', margin: '4px 0 0' }}>
              Logs appear here as users perform actions in the system
            </p>
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div style={{ overflowX: 'auto' }} className="audit-desktop">
              <table className="crm-table">
                <thead>
                  <tr>
                    <th>Timestamp</th>
                    <th>Actor</th>
                    <th>Action</th>
                    <th>Description</th>
                    <th>Severity</th>
                    <th>IP</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredLogs.map(log => {
                    const Icon = actionIcon(log.action);
                    return (
                      <tr key={log.id}>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '5px', color: '#6b7280' }}>
                            <Clock size={11} />
                            <span style={{ fontSize: '11px', whiteSpace: 'nowrap' }}>{formatDate(log.created_at)}</span>
                          </div>
                        </td>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <div style={{ width: '26px', height: '26px', background: 'rgba(15,118,110,0.08)', borderRadius: '6px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                              <User size={12} color="#0F766E" />
                            </div>
                            <div>
                              <p style={{ fontSize: '12px', fontWeight: '600', margin: 0 }}>{log.actor_name}</p>
                              <p style={{ fontSize: '10px', color: '#9ca3af', margin: 0, textTransform: 'capitalize' }}>{log.actor_role?.replace('_', ' ')}</p>
                            </div>
                          </div>
                        </td>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                            <Icon size={12} color="#6b7280" />
                            <span style={{ fontSize: '11px', fontWeight: '600', color: '#374151', textTransform: 'uppercase', letterSpacing: '0.03em', whiteSpace: 'nowrap' }}>
                              {log.action.replace(/_/g, ' ')}
                            </span>
                          </div>
                        </td>
                        <td style={{ fontSize: '12px', color: '#374151', maxWidth: '280px', lineHeight: '1.45' }}>
                          {log.description}
                        </td>
                        <td>
                          <span className="badge" style={severityStyle[log.severity] || severityStyle.info}>
                            {log.severity}
                          </span>
                        </td>
                        <td style={{ fontSize: '11px', color: '#9ca3af', fontFamily: 'monospace' }}>
                          {log.ip_address || '—'}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards */}
            <div className="audit-mobile">
              {filteredLogs.map(log => {
                const Icon = actionIcon(log.action);
                return (
                  <div key={log.id} style={{ padding: '14px 16px', borderBottom: '1px solid #f3f4f6' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                      <span style={{ fontSize: '11px', color: '#6b7280' }}>{formatDate(log.created_at)}</span>
                      <span className="badge" style={severityStyle[log.severity] || severityStyle.info}>{log.severity}</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '4px' }}>
                      <Icon size={12} color="#6b7280" />
                      <span style={{ fontSize: '11px', fontWeight: '700', color: '#374151', textTransform: 'uppercase' }}>
                        {log.action.replace(/_/g, ' ')}
                      </span>
                    </div>
                    <p style={{ fontSize: '12px', color: '#374151', margin: '0 0 4px', lineHeight: '1.45' }}>{log.description}</p>
                    <p style={{ fontSize: '11px', color: '#9ca3af', margin: 0 }}>
                      {log.actor_name} · {log.actor_role?.replace('_', ' ')}
                    </p>
                  </div>
                );
              })}
            </div>
          </>
        )}

        <div style={{ padding: '12px 20px', borderTop: '1px solid #e5e7eb', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
          <span style={{ fontSize: '12px', color: '#6b7280' }}>
            Showing {filteredLogs.length} of {total} events
          </span>
          <span style={{ fontSize: '11px', color: '#9ca3af' }}>Auto-logged from all system actions</span>
        </div>
      </div>

      <style>{`
        @media (min-width: 768px) { .audit-mobile { display: none !important; } }
        @media (max-width: 767px) { .audit-desktop { display: none !important; } }
      `}</style>
    </div>
  );
}
