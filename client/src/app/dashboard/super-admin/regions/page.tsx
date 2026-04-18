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
      <div className="page-header flex flex-col gap-4 md:hidden">
        <div>
          <h1 className="page-title">Global Region Health</h1>
          <p className="page-subtitle">Infrastructure distribution and throughput across national node clusters</p>
        </div>
        <div className="flex flex-col gap-2">
          <button className="btn-secondary w-full justify-center"><Database size={14} /> Node Map</button>
          <button className="btn-primary w-full justify-center"><Activity size={14} /> Active Monitoring</button>
        </div>
      </div>

      <div className="hidden md:block">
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

      <div className="md:hidden space-y-4">
        {regions.map((r) => (
          <div key={r.name} className="crm-card p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 flex-1 text-left">
                <p style={{ fontSize: '12px', fontWeight: '700', color: '#6b7280', textTransform: 'uppercase', margin: '0 0 4px', letterSpacing: '0.04em' }}>{r.name}</p>
                <p style={{ fontSize: '16px', fontWeight: '800', color: '#01411C', margin: 0, lineHeight: 1.1 }}>{r.load}</p>
              </div>
              <span style={{ fontSize: '11px', fontWeight: '700', color: '#059669', whiteSpace: 'nowrap', paddingTop: '2px' }}>{r.status}</span>
            </div>
            <div style={{ width: '100%', height: '4px', background: '#f3f4f6', borderRadius: '2px', overflow: 'hidden', marginTop: '12px', marginBottom: '12px' }}>
              <div style={{ width: r.load, height: '100%', background: '#01411C' }} />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '8px', fontSize: '12px' }}>
              <div style={{ textAlign: 'left' }}>
                <p style={{ margin: '0 0 2px', color: '#6b7280' }}>Nodes</p>
                <p style={{ margin: 0, fontWeight: '700', lineHeight: 1.1 }}>{r.nodes}</p>
              </div>
              <div style={{ textAlign: 'left' }}>
                <p style={{ margin: '0 0 2px', color: '#6b7280' }}>Throughput</p>
                <p style={{ margin: 0, fontWeight: '700', lineHeight: 1.1, overflowWrap: 'anywhere' }}>{r.throughput}</p>
              </div>
            </div>
          </div>
        ))}

        <div className="crm-card p-4">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '12px' }}>
            <h2 style={{ fontSize: '14px', fontWeight: '700', margin: 0 }}>Cluster Performance Matrix</h2>
            <div style={{ position: 'relative', width: '100%' }}>
              <Search size={14} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} />
              <input type="text" placeholder="Search clusters..." style={{ width: '100%', padding: '6px 10px 6px 30px', borderRadius: '6px', border: '1px solid #e5e7eb', fontSize: '12px' }} />
            </div>
          </div>
          <div className="space-y-3">
            {regions.map((r) => (
              <div key={r.name} className="rounded-lg border border-gray-200 p-3">
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: '12px', marginBottom: '8px', alignItems: 'flex-start' }}>
                  <div style={{ minWidth: 0, textAlign: 'left' }}>
                    <p style={{ fontSize: '13px', fontWeight: '700', margin: '0 0 2px', lineHeight: 1.2 }}>{r.name} Cluster</p>
                    <p style={{ fontSize: '11px', color: '#6b7280', margin: 0, lineHeight: 1.2 }}>{r.nodes} Nodes</p>
                  </div>
                  <button style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#9ca3af', padding: 0 }}><ChevronRight size={16} /></button>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '8px', fontSize: '12px' }}>
                  <div style={{ textAlign: 'left' }}>
                    <p style={{ margin: '0 0 2px', color: '#6b7280' }}>Throughput</p>
                    <p style={{ margin: 0, fontWeight: '700', lineHeight: 1.1, overflowWrap: 'anywhere' }}>{r.throughput}</p>
                  </div>
                  <div style={{ textAlign: 'left' }}>
                    <p style={{ margin: '0 0 2px', color: '#6b7280' }}>API Latency</p>
                    <p style={{ margin: 0, fontWeight: '700', color: '#059669', lineHeight: 1.1 }}>~18ms</p>
                  </div>
                </div>
                <p style={{ fontSize: '11px', color: '#6b7280', margin: '8px 0 0', textAlign: 'left' }}>Last Sync: 2 mins ago</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
