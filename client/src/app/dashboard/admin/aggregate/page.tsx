'use client';

import { useState } from 'react';
import { Landmark, Globe, TrendingUp, Filter, Search, ChevronRight, FileText, Share2 } from 'lucide-react';
import { toast } from 'react-hot-toast';

export default function CaseAggregation() {
  const [aggregates, setAggregates] = useState([
    { id: 'AGG-001', topic: 'Industrial Wage Dispute', region: 'Punjab', cases: 145, urgency: 'Critical', trend: '+12%' },
    { id: 'AGG-002', topic: 'Small Scale Phishing', region: 'Sindh', cases: 89, urgency: 'High', trend: '+5%' },
    { id: 'AGG-003', topic: 'Tenant Eviction Pattern', region: 'KPK', cases: 54, urgency: 'Medium', trend: '+2%' },
  ]);

  return (
    <div style={{ maxWidth: '1200px' }}>
      <div className="page-header" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h1 className="page-title">Case Aggregation Registry</h1>
          <p className="page-subtitle">Analyze regional trends and group similar legal matters for collective representation</p>
        </div>
        <button className="btn-primary" onClick={() => toast.success('New aggregation logic applied')}>
          <TrendingUp size={14} />
          Identify Patterns
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: '24px' }}>
        <div className="crm-card">
          <div style={{ padding: '16px 20px', borderBottom: '1px solid #e5e7eb', display: 'flex', justifyContent: 'space-between' }}>
            <h2 style={{ fontSize: '14px', fontWeight: '700', margin: 0 }}>National Aggregations</h2>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button className="btn-secondary" style={{ padding: '4px 10px', fontSize: '11px' }}><Filter size={12} /> Filter</button>
            </div>
          </div>
          <table className="crm-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Legal Topic</th>
                <th>Region</th>
                <th>Cluster Size</th>
                <th>Growth</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {aggregates.map((a) => (
                <tr key={a.id}>
                  <td><span style={{ fontFamily: 'monospace', fontWeight: '600' }}>{a.id}</span></td>
                  <td style={{ fontWeight: '600' }}>{a.topic}</td>
                  <td>{a.region}</td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span style={{ fontWeight: '700' }}>{a.cases}</span>
                      <div style={{ width: '40px', height: '4px', background: '#f3f4f6', borderRadius: '2px' }}>
                        <div style={{ width: `${Math.min(a.cases / 2, 100)}%`, height: '100%', background: '#01411C', borderRadius: '2px' }} />
                      </div>
                    </div>
                  </td>
                  <td style={{ color: '#01411C', fontWeight: '700' }}>{a.trend}</td>
                  <td>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button className="btn-secondary" style={{ padding: '4px' }} onClick={() => toast.success('Collective docket generated')}><FileText size={14} /></button>
                      <button className="btn-secondary" style={{ padding: '4px' }}><Share2 size={14} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div className="crm-card" style={{ padding: '20px' }}>
            <h3 style={{ fontSize: '13px', fontWeight: '700', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Globe size={16} color="#01411C" />
              Regional Heatmap
            </h3>
            <div style={{ height: '140px', background: '#f9fafb', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid #e5e7eb' }}>
              <span style={{ fontSize: '12px', color: '#9ca3af' }}>National GIS Layer Component</span>
            </div>
            <div style={{ marginTop: '16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <span style={{ fontSize: '12px' }}>Punjab Activity</span>
                <span style={{ fontSize: '12px', fontWeight: '700' }}>High</span>
              </div>
              <div style={{ width: '100%', height: '4px', background: '#f3f4f6', borderRadius: '2px' }}>
                <div style={{ width: '85%', height: '100%', background: '#01411C', borderRadius: '2px' }} />
              </div>
            </div>
          </div>

          <div className="crm-card" style={{ padding: '20px' }}>
             <h3 style={{ fontSize: '13px', fontWeight: '700', marginBottom: '12px' }}>Insights</h3>
             <p style={{ fontSize: '12px', color: '#6b7280', lineHeight: '1.5', margin: 0 }}>
               Cyber-fraud patterns in Karachi's District East increased by 14% this week. Proposed action: Group filing.
             </p>
          </div>
        </div>
      </div>
    </div>
  );
}
