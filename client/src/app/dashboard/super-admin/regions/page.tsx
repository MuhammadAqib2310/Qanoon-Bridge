'use client';

import { useState } from 'react';
import { Database, Activity, Search, ChevronRight, Wifi, Server, Zap, Shield } from 'lucide-react';
import { toast } from 'react-hot-toast';

const T = '#0F766E';

const regions = [
  { name: 'Punjab',       nodes: 85,  status: 'Optimal', throughput: '1.2M req/h', load: 65,  latency: '~18ms', color: '#0F766E' },
  { name: 'Sindh',        nodes: 42,  status: 'Stable',  throughput: '800K req/h', load: 42,  latency: '~22ms', color: '#6366F1' },
  { name: 'KPK',          nodes: 24,  status: 'Stable',  throughput: '450K req/h', load: 28,  latency: '~25ms', color: '#F59E0B' },
  { name: 'Balochistan',  nodes: 12,  status: 'Stable',  throughput: '120K req/h', load: 15,  latency: '~30ms', color: '#10B981' },
];

const statusColor: Record<string, { bg: string; color: string; dot: string }> = {
  Optimal: { bg: '#F0FDF4', color: '#166534', dot: '#10B981' },
  Stable:  { bg: '#EFF6FF', color: '#1D4ED8', dot: '#3B82F6' },
  Warning: { bg: '#FEFCE8', color: '#854D0E', dot: '#F59E0B' },
};

function LoadBar({ value, color }: { value: number; color: string }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
      <span style={{ fontSize: '12px', fontWeight: '700', color: 'var(--text-primary)', minWidth: '32px' }}>{value}%</span>
      <div style={{ flex: 1, height: '6px', background: 'var(--surface-3)', borderRadius: '99px', overflow: 'hidden' }}>
        <div style={{ height: '100%', width: `${value}%`, background: color, borderRadius: '99px', transition: 'width 1s cubic-bezier(0.16,1,0.3,1)' }} />
      </div>
    </div>
  );
}

export default function RegionStats() {
  const [search, setSearch] = useState('');
  const filtered = regions.filter(r => r.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <div style={{ maxWidth: '1200px' }}>
      <div className="page-header">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
            <div style={{ width: '28px', height: '28px', borderRadius: '7px', background: 'rgba(15,118,110,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Activity size={14} color={T} />
            </div>
            <span style={{ fontSize: '11px', fontWeight: '700', color: T, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Infrastructure</span>
          </div>
          <h1 className="page-title">Global Region Health</h1>
          <p className="page-subtitle">Infrastructure distribution and throughput across national node clusters</p>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button className="btn-secondary" onClick={() => toast.success('Node map coming soon')}>
            <Database size={14} />Node Map
          </button>
          <button className="btn-primary" onClick={() => toast.success('Live monitoring active')}>
            <Activity size={14} />Active Monitoring
          </button>
        </div>
      </div>

      {/* Region Cards */}
      <div className="dash-grid-4" style={{ marginBottom: '24px' }}>
        {regions.map((r, i) => (
          <div key={r.name} className="crm-card animate-fade-in-up" style={{ padding: '20px', position: 'relative', overflow: 'hidden', animationDelay: `${i * 60}ms` }}>
            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '3px', background: `linear-gradient(90deg, ${r.color}, ${r.color}88)` }} />
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div style={{ width: '28px', height: '28px', borderRadius: '7px', background: `${r.color}18`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Server size={13} color={r.color} />
                </div>
                <span style={{ fontSize: '13px', fontWeight: '700', color: 'var(--text-primary)' }}>{r.name}</span>
              </div>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', padding: '2px 8px', borderRadius: '99px', fontSize: '10px', fontWeight: '700', background: statusColor[r.status]?.bg, color: statusColor[r.status]?.color }}>
                <span style={{ width: '5px', height: '5px', borderRadius: '50%', background: statusColor[r.status]?.dot }} />
                {r.status}
              </span>
            </div>
            <p style={{ fontSize: '28px', fontWeight: '800', color: r.color, margin: '0 0 4px', letterSpacing: '-0.04em', fontFamily: 'var(--font-display)' }}>{r.load}%</p>
            <p style={{ fontSize: '11px', color: 'var(--text-muted)', margin: '0 0 12px' }}>CPU Load · {r.nodes} nodes</p>
            <LoadBar value={r.load} color={r.color} />
          </div>
        ))}
      </div>

      {/* Cluster Table */}
      <div className="crm-card animate-fade-in-up" style={{ animationDelay: '200ms' }}>
        <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{ width: '30px', height: '30px', borderRadius: '8px', background: 'rgba(15,118,110,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Zap size={14} color={T} />
            </div>
            <div>
              <h2 style={{ fontSize: '14px', fontWeight: '700', color: 'var(--text-primary)', margin: 0 }}>Cluster Performance Matrix</h2>
              <p style={{ fontSize: '11px', color: 'var(--text-muted)', margin: 0 }}>Real-time throughput and latency data</p>
            </div>
          </div>
          <div style={{ position: 'relative', width: '220px' }}>
            <Search size={13} style={{ position: 'absolute', left: '9px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', pointerEvents: 'none' }} />
            <input
              type="text"
              placeholder="Search clusters..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              style={{ width: '100%', padding: '7px 10px 7px 28px', borderRadius: '8px', border: '1px solid var(--border)', fontSize: '12px', outline: 'none', background: 'var(--surface)', color: 'var(--text-primary)', boxSizing: 'border-box' }}
              onFocus={e => e.currentTarget.style.borderColor = T}
              onBlur={e => e.currentTarget.style.borderColor = 'var(--border)'}
            />
          </div>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table className="crm-table">
            <thead>
              <tr>
                <th>Region Cluster</th>
                <th>Active Nodes</th>
                <th>Throughput</th>
                <th>API Latency</th>
                <th>CPU Load</th>
                <th>Status</th>
                <th>Last Sync</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(r => {
                const st = statusColor[r.status] || statusColor.Stable;
                return (
                  <tr key={r.name}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: `${r.color}18`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                          <Server size={14} color={r.color} />
                        </div>
                        <span style={{ fontWeight: '700', color: 'var(--text-primary)', fontSize: '13px' }}>{r.name} Cluster</span>
                      </div>
                    </td>
                    <td>
                      <span style={{ fontWeight: '600', color: 'var(--text-primary)' }}>{r.nodes}</span>
                      <span style={{ fontSize: '11px', color: 'var(--text-muted)', marginLeft: '4px' }}>nodes</span>
                    </td>
                    <td style={{ fontWeight: '600', color: 'var(--text-primary)', fontSize: '12px' }}>{r.throughput}</td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                        <Wifi size={12} color="#10B981" />
                        <span style={{ color: '#10B981', fontWeight: '700', fontSize: '12px' }}>{r.latency}</span>
                      </div>
                    </td>
                    <td style={{ minWidth: '120px' }}>
                      <LoadBar value={r.load} color={r.color} />
                    </td>
                    <td>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', padding: '3px 9px', borderRadius: '99px', fontSize: '11px', fontWeight: '600', background: st.bg, color: st.color }}>
                        <span style={{ width: '5px', height: '5px', borderRadius: '50%', background: st.dot }} />
                        {r.status}
                      </span>
                    </td>
                    <td style={{ fontSize: '11px', color: 'var(--text-muted)' }}>2 mins ago</td>
                    <td>
                      <button style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', padding: '4px' }}>
                        <ChevronRight size={15} />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div style={{ padding: '12px 20px', borderTop: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Showing {filtered.length} of {regions.length} clusters</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#10B981', boxShadow: '0 0 5px rgba(16,185,129,0.5)' }} />
            <span style={{ fontSize: '11px', color: '#10B981', fontWeight: '600' }}>All systems operational</span>
          </div>
        </div>
      </div>
    </div>
  );
}
