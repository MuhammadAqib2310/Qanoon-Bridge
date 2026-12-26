'use client';

import { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, AreaChart, Area } from 'recharts';
import { TrendingUp, FileText, Users, CheckCircle } from 'lucide-react';
import { analyticsService } from '@/services/api';

const COLORS = ['#0F766E', '#0369a1', '#7c3aed', '#d97706', '#dc2626', '#16a34a'];

export default function AdminAnalyticsPage() {
  const [stats, setStats] = useState<any>(null);
  const [caseData, setCaseData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [sRes, cRes] = await Promise.all([
          analyticsService.getDashboard(),
          analyticsService.getCases(),
        ]);
        setStats(sRes.data.stats);
        setCaseData(cRes.data);
      } catch {
        setStats(null);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return (
    <div style={{ display: 'flex', justifyContent: 'center', padding: '60px', color: 'var(--text-secondary)' }}>
      Loading analytics...
    </div>
  );

  const kpis = [
    { label: 'Total Cases',       val: stats?.total_cases || 0,      icon: FileText,    color: '#0F766E' },
    { label: 'Resolved',          val: stats?.resolved_cases || 0,   icon: CheckCircle, color: '#16a34a' },
    { label: 'Total Users',       val: stats?.total_users || 0,      icon: Users,       color: '#0369a1' },
    { label: 'Resolution Rate',   val: `${stats?.resolution_rate || 0}%`, icon: TrendingUp, color: '#7c3aed' },
  ];

  return (
    <div>
      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ fontSize: '22px', fontWeight: '800', color: 'var(--text-primary)', margin: '0 0 4px' }}>Analytics</h1>
        <p style={{ fontSize: '13px', color: 'var(--text-secondary)', margin: 0 }}>Case statistics and platform insights</p>
      </div>

      {/* KPI Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '12px', marginBottom: '24px' }}>
        {kpis.map(({ label, val, icon: Icon, color }) => (
          <div key={label} style={{ padding: '16px', background: 'var(--surface)', borderRadius: '12px', border: '1px solid var(--border)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
              <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: `${color}15`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Icon size={15} color={color} />
              </div>
              <span style={{ fontSize: '11px', color: 'var(--text-secondary)', fontWeight: '600' }}>{label}</span>
            </div>
            <p style={{ margin: 0, fontSize: '24px', fontWeight: '800', color: 'var(--text-primary)' }}>{val}</p>
          </div>
        ))}
      </div>

      {/* Charts Row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
        {/* By Status */}
        {caseData?.by_status && (
          <div style={{ padding: '20px', background: 'var(--surface)', borderRadius: '12px', border: '1px solid var(--border)' }}>
            <h3 style={{ margin: '0 0 16px', fontSize: '14px', fontWeight: '700', color: 'var(--text-primary)' }}>Cases by Status</h3>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={caseData.by_status}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="status" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 10 }} />
                <Tooltip />
                <Bar dataKey="count" fill="#0F766E" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* By Category */}
        {caseData?.by_category && (
          <div style={{ padding: '20px', background: 'var(--surface)', borderRadius: '12px', border: '1px solid var(--border)' }}>
            <h3 style={{ margin: '0 0 16px', fontSize: '14px', fontWeight: '700', color: 'var(--text-primary)' }}>Cases by Category</h3>
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={caseData.by_category} dataKey="count" nameKey="category" cx="50%" cy="50%" outerRadius={80} label={({ category }) => category}>
                  {caseData.by_category.map((_: any, i: number) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Monthly Trend */}
      {caseData?.monthly && (
        <div style={{ padding: '20px', background: 'var(--surface)', borderRadius: '12px', border: '1px solid var(--border)' }}>
          <h3 style={{ margin: '0 0 16px', fontSize: '14px', fontWeight: '700', color: 'var(--text-primary)' }}>Monthly Trend</h3>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={caseData.monthly}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="month" tick={{ fontSize: 10 }} />
              <YAxis tick={{ fontSize: 10 }} />
              <Tooltip />
              <Area type="monotone" dataKey="filings" stroke="#0F766E" fill="#0F766E22" name="Filed" />
              <Area type="monotone" dataKey="resolved" stroke="#16a34a" fill="#16a34a22" name="Resolved" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
