'use client';

import { 
  TrendingUp, 
  Users, 
  FileText, 
  Scale, 
  BarChart3,
  ArrowUpRight,
  ArrowDownRight,
  Clock,
  MapPin
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from 'recharts';

export default function AdminAnalytics() {
  const monthlyData = [
    { month: 'Oct', filings: 340, resolved: 280 },
    { month: 'Nov', filings: 420, resolved: 350 },
    { month: 'Dec', filings: 380, resolved: 310 },
    { month: 'Jan', filings: 510, resolved: 390 },
    { month: 'Feb', filings: 480, resolved: 420 },
    { month: 'Mar', filings: 620, resolved: 480 },
  ];

  const topCategories = [
    { name: 'Property Disputes', count: 342, pct: 28, color: '#0F766E' },
    { name: 'Consumer Rights', count: 218, pct: 18, color: '#059669' },
    { name: 'Cyber Fraud', count: 189, pct: 15, color: '#0d9488' },
    { name: 'Labor Rights', count: 156, pct: 13, color: '#06b6d4' },
    { name: 'Family Law', count: 134, pct: 11, color: '#6366f1' },
    { name: 'Other', count: 184, pct: 15, color: '#9ca3af' },
  ];

  const districtPerformance = [
    { name: 'Lahore', cases: 890, resolved: 780, rate: '87%', trend: 'up' },
    { name: 'Karachi', cases: 720, resolved: 610, rate: '85%', trend: 'up' },
    { name: 'Islamabad', cases: 450, resolved: 410, rate: '91%', trend: 'up' },
    { name: 'Rawalpindi', cases: 320, resolved: 245, rate: '77%', trend: 'down' },
    { name: 'Multan', cases: 280, resolved: 210, rate: '75%', trend: 'down' },
  ];

  return (
    <div style={{ maxWidth: '1200px' }}>
      <div className="page-header" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h1 className="page-title">Platform Analytics</h1>
          <p className="page-subtitle">Case filing trends, resolution metrics, and district performance analysis</p>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <select style={{ padding: '8px 12px', borderRadius: '6px', border: '1px solid #e5e7eb', fontSize: '13px', background: 'white' }}>
            <option>Last 6 Months</option>
            <option>Last 12 Months</option>
            <option>This Year</option>
          </select>
          <button className="btn-primary">
            <BarChart3 size={14} />
            Export Report
          </button>
        </div>
      </div>

      {/* KPI Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginBottom: '24px' }}>
        {[
          { label: 'Total Cases Filed', value: '2,750', change: '+18.4%', up: true, icon: FileText },
          { label: 'Cases Resolved', value: '2,230', change: '+12.1%', up: true, icon: Scale },
          { label: 'Avg. Resolution Time', value: '4.2 Days', change: '-0.8d', up: true, icon: Clock },
          { label: 'Active Lawyers', value: '450', change: '+22', up: true, icon: Users },
        ].map((kpi) => (
          <div key={kpi.label} className="stat-card">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
              <span style={{ fontSize: '12px', color: '#6b7280', fontWeight: '500' }}>{kpi.label}</span>
              <div style={{ width: '28px', height: '28px', background: 'rgba(15,118,110,0.08)', borderRadius: '6px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <kpi.icon size={14} color="#0F766E" />
              </div>
            </div>
            <p style={{ fontSize: '24px', fontWeight: '700', color: '#111827', margin: '0 0 4px' }}>{kpi.value}</p>
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              {kpi.up ? <ArrowUpRight size={12} color="#0F766E" /> : <ArrowDownRight size={12} color="#dc2626" />}
              <span style={{ fontSize: '11px', fontWeight: '600', color: kpi.up ? '#0F766E' : '#dc2626' }}>{kpi.change}</span>
              <span style={{ fontSize: '11px', color: '#9ca3af' }}>vs last period</span>
            </div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: '24px', marginBottom: '24px' }}>
        {/* Monthly Chart */}
        <div className="crm-card" style={{ padding: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '24px' }}>
            <div>
              <h2 style={{ fontSize: '15px', fontWeight: '700', color: '#111827', margin: '0 0 4px' }}>Filing & Resolution Trends</h2>
              <p style={{ fontSize: '12px', color: '#6b7280', margin: 0 }}>Monthly case filing vs resolution volume</p>
            </div>
            <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <div style={{ width: '10px', height: '10px', background: '#0F766E', borderRadius: '2px' }} />
                <span style={{ fontSize: '11px', color: '#6b7280' }}>Filings</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <div style={{ width: '10px', height: '10px', background: '#99F6E4', borderRadius: '2px', border: '1px solid #0F766E' }} />
                <span style={{ fontSize: '11px', color: '#6b7280' }}>Resolved</span>
              </div>
            </div>
          </div>
          {/* Recharts Bar Chart */}
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={monthlyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="month" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip />
              <Bar dataKey="filings" fill="#0F766E" radius={[4, 4, 0, 0]} name="Filings" />
              <Bar dataKey="resolved" fill="#99F6E4" radius={[4, 4, 0, 0]} name="Resolved" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Category Breakdown */}
        <div className="crm-card" style={{ padding: '20px' }}>
          <h3 style={{ fontSize: '14px', fontWeight: '700', color: '#111827', marginBottom: '20px' }}>Case Categories</h3>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie
                data={topCategories}
                dataKey="count"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius={80}
                label={({ pct }: { pct: number }) => `${pct}%`}
              >
                {topCategories.map((entry, index) => (
                  <Cell key={index} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* District Performance Table */}
      <div className="crm-card">
        <div style={{ padding: '16px 20px', borderBottom: '1px solid #e5e7eb', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h2 style={{ fontSize: '15px', fontWeight: '700', color: '#111827', margin: '0 0 2px' }}>District Performance</h2>
            <p style={{ fontSize: '12px', color: '#6b7280', margin: 0 }}>Resolution rates by jurisdiction</p>
          </div>
          <button className="btn-secondary" style={{ fontSize: '12px' }}>View All Districts</button>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table className="crm-table">
            <thead>
              <tr>
                <th>District</th>
                <th>Total Cases</th>
                <th>Resolved</th>
                <th>Resolution Rate</th>
                <th>Trend</th>
              </tr>
            </thead>
            <tbody>
              {districtPerformance.map((d) => (
                <tr key={d.name}>
                  <td>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <MapPin size={12} color="#6b7280" />
                      <span style={{ fontWeight: '600' }}>{d.name}</span>
                    </span>
                  </td>
                  <td style={{ fontWeight: '600' }}>{d.cases}</td>
                  <td>{d.resolved}</td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span style={{ fontSize: '13px', fontWeight: '700', color: '#0F766E' }}>{d.rate}</span>
                      <div style={{ width: '60px', height: '4px', background: '#f3f4f6', borderRadius: '2px' }}>
                        <div style={{ width: d.rate, height: '100%', background: '#0F766E', borderRadius: '2px' }} />
                      </div>
                    </div>
                  </td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      {d.trend === 'up' ? (
                        <><ArrowUpRight size={13} color="#0F766E" /><span style={{ fontSize: '12px', fontWeight: '600', color: '#0F766E' }}>Improving</span></>
                      ) : (
                        <><ArrowDownRight size={13} color="#dc2626" /><span style={{ fontSize: '12px', fontWeight: '600', color: '#dc2626' }}>Declining</span></>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
