'use client';

import { useState } from 'react';
import { Database, Activity, Search, ChevronRight } from 'lucide-react';

export default function RegionStats() {
  const [search, setSearch] = useState('');

  const regions = [
    { name: 'Punjab', nodes: '85', status: 'Optimal', throughput: '1.2M req/h', load: '65%', loadNum: 65 },
    { name: 'Sindh', nodes: '42', status: 'Stable', throughput: '800K req/h', load: '42%', loadNum: 42 },
    { name: 'KPK', nodes: '24', status: 'Stable', throughput: '450K req/h', load: '28%', loadNum: 28 },
    { name: 'Balochistan', nodes: '12', status: 'Stable', throughput: '120K req/h', load: '15%', loadNum: 15 },
  ];

  const filtered = regions.filter(r => r.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <div style={{ maxWidth: '1200px' }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Global Region Health</h1>
          <p className="page-subtitle">Infrastructure distribution and throughput across national node clusters</p>
        </div>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <button className="btn-secondary">
            <Database size={14} />
            Node Map
          </button>
          <button className="btn-primary">
            <Activity size={14} />
            Active Monitoring
          </button>
        </div>
      </div>

      {/* Load Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginBottom: '24px' }}>
        {regions.map((r) => (
          <div key={r.name} className="crm-card" style={{ padding: '20px' }}>
            <p style={{ fontSize: '12px', fontWeight: '700', color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.05em', margin: '0 0 8px' }}>{r.name}</p>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '12px' }}>
              <span style={{ fontSize: '24px', fontWeight: '800', color: '#01411C' }}>{r.load}</span>
              <span style={{ fontSize: '11px', fontWeight: '700', color: '#059669' }}>{r.status}</span>
            </div>
            <div style={{ width: '100%', height: '4px', background: '#f3f4f6', borderRadius: '2px', overflow: 'hidden' }}>
              <div style={{ width: `${r.loadNum}%`, height: '100%', background: '#01411C', borderRadius: '2px' }} />
            </div>
          </div>
        ))}
      </div>

      {/* Cluster Performance Table */}
      <div className="crm-card">
        <div style={{ padding: '16px 20px', borderBottom: '1px solid #e5e7eb', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', flexWrap: 'wrap' }}>
          <h2 style={{ fontSize: '14px', fontWeight: '700', color: '#111827', margin: 0 }}>Cluster Performance Matrix</h2>
          <div style={{ position: 'relative', width: '240px' }}>
            <Search size={14} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} />
            <input
              type="text"
              placeholder="Search clusters..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              style={{ width: '100%', padding: '6px 10px 6px 30px', borderRadius: '6px', border: '1px solid #e5e7eb', fontSize: '12px', outline: 'none', boxSizing: 'border-box' }}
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
                <th>Load</th>
                <th>Last Sync</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((r) => (
                <tr key={r.name}>
                  <td style={{ fontWeight: '700' }}>{r.name} Cluster</td>
                  <td>{r.nodes} Nodes</td>
                  <td>{r.throughput}</td>
                  <td><span style={{ color: '#059669', fontWeight: '600' }}>~18ms</span></td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span style={{ fontSize: '12px', fontWeight: '600' }}>{r.load}</span>
                      <div style={{ width: '50px', height: '4px', background: '#f3f4f6', borderRadius: '2px' }}>
                        <div style={{ width: `${r.loadNum}%`, height: '100%', background: '#01411C', borderRadius: '2px' }} />
                      </div>
                    </div>
                  </td>
                  <td style={{ color: '#6b7280', fontSize: '12px' }}>2 mins ago</td>
                  <td>
                    <button style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#9ca3af' }}>
                      <ChevronRight size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div style={{ padding: '12px 20px', borderTop: '1px solid #e5e7eb' }}>
          <span style={{ fontSize: '12px', color: '#6b7280' }}>Showing {filtered.length} of {regions.length} clusters</span>
        </div>
      </div>
    </div>
  );
}
