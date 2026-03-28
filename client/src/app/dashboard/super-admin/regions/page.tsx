'use client';

import { useState } from 'react';
import { Globe, MapPin, Database, Activity, TrendingUp, Shield, ChevronRight, Search } from 'lucide-react';

export default function RegionStats() {
  const regions = [
    { name: 'Punjab', nodes: '85', status: 'Optimal', throughput: '1.2M req/h', load: '65%' },
    { name: 'Sindh', nodes: '42', status: 'Stable', throughput: '800K req/h', load: '42%' },
    { name: 'KPK', nodes: '24', status: 'Stable', throughput: '450K req/h', load: '28%' },
    { name: 'Balochistan', nodes: '12', status: 'Stable', throughput: '120K req/h', load: '15%' },
  ];

  return (
    <div style={{ maxWidth: '1200px' }}>
      <div className="page-header" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h1 className="page-title">Global Region Health</h1>
          <p className="page-subtitle">Infrastructure distribution and throughput across national node clusters</p>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button className="btn-secondary"><Database size={14} /> Node Map</button>
          <button className="btn-primary"><Activity size={14} /> Active Monitoring</button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginBottom: '24px' }}>
        {regions.map((r) => (
          <div key={r.name} className="crm-card" style={{ padding: '20px' }}>
            <p style={{ fontSize: '12px', fontWeight: '700', color: '#6b7280', textTransform: 'uppercase', marginBottom: '8px' }}>{r.name}</p>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '12px' }}>
              <span style={{ fontSize: '24px', fontWeight: '800', color: '#01411C' }}>{r.load}</span>
              <span style={{ fontSize: '11px', fontWeight: '700', color: '#059669' }}>{r.status}</span>
            </div>
            <div style={{ width: '100%', height: '4px', background: '#f3f4f6', borderRadius: '2px', overflow: 'hidden' }}>
              <div style={{ width: r.load, height: '100%', background: '#01411C' }} />
            </div>
          </div>
        ))}
      </div>

      <div className="crm-card">
        <div style={{ padding: '16px 20px', borderBottom: '1px solid #e5e7eb', display: 'flex', justifyContent: 'space-between' }}>
           <h2 style={{ fontSize: '14px', fontWeight: '700', margin: 0 }}>Cluster Performance Matrix</h2>
           <div style={{ position: 'relative', width: '240px' }}>
              <Search size={14} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} />
              <input type="text" placeholder="Search clusters..." style={{ width: '100%', padding: '6px 10px 6px 30px', borderRadius: '6px', border: '1px solid #e5e7eb', fontSize: '12px' }} />
           </div>
        </div>
        <table className="crm-table">
          <thead>
            <tr>
               <th>Region Cluster</th>
               <th>Active Nodes</th>
               <th>Throughput</th>
               <th>API Latency</th>
               <th>Last Sync</th>
               <th></th>
            </tr>
          </thead>
          <tbody>
            {regions.map((r) => (
              <tr key={r.name}>
                <td style={{ fontWeight: '700' }}>{r.name} Cluster</td>
                <td>{r.nodes} Nodes</td>
                <td>{r.throughput}</td>
                <td><span style={{ color: '#059669', fontWeight: '600' }}>~18ms</span></td>
                <td style={{ color: '#6b7280' }}>2 mins ago</td>
                <td>
                  <button style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#9ca3af' }}><ChevronRight size={16} /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
