'use client';

import { useState, useEffect } from 'react';
import {
  TrendingUp, Users, FileText, Scale, BarChart3,
  ArrowUpRight, Clock, Loader2, RefreshCw
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from 'recharts';
import { analyticsService } from '@/services/api';

const COLORS = ['#0F766E', '#059669', '#0d9488', '#06b6d4', '#6366f1', '#9ca3af'];

export default function AdminAnalytics() {
  const [dashStats, setDashStats] = useState<{
    total_cases: number; resolved_cases: number; pending_cases: number;
    total_users: number; verified_lawyers: number; resolution_rate: number;
  } | null>(null);
  const [caseData, setCaseData] = useState<{
    by_category: { category: string; count: number }[];
    monthly: { month: string; filings: number; resolved: number }[];
  } | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const [dashRes, caseRes] = await Promise.all([
        analyticsService.getDashboard(),
        analyticsService.getCases(),
      ]);
      setDashStats(dashRes.data.stats);
      setCaseData(caseRes.data as any);
    } catch {
      setError('Failed to load analytics data.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const pieData = (caseData?.by_category || []).slice(0, 6).map((item, i) => ({
    name: item.category,
    value: item.count,
    color: COLORS[i % COLORS.length],
  }));

  const monthlyData = caseData?.monthly || [];

  if (isLoading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '80px', gap: '10px', color: '#6b7280' }}>
        <Loader2 size={20} className="animate-spin" />
        <span>Loading analytics...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ padding: '60px', textAlign: 'center' }}>
        <p style={{ fontSize: '14px', color: '#DC2626', margin: '0 0 16px' }}>{error}</p>
        <button className="btn-secondary" onClick={fetchData}><RefreshCw size={13} />Retry</button>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '1200px' }}>
      <div className="page-header" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h1 className="page-title">Platform Analytics</h1>
          <p className="page-subtitle">Case filing trends, resolution metrics, and platform performance</p>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button className="btn-secondary" onClick={fetchData} disabled={isLoading}>
            <RefreshCw size={14} />
            Refresh
          </button>
          <button className="btn-primary">
            <BarChart3 size={14} />
            Export Report
          </button>
        </div>
      </div>

      {/* KPI Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginBottom: '24px' }}>
        {[
          { label: 'Total Cases Filed', value: dashStats?.total_cases?.toLocaleString() || '0', icon: FileText },
          { label: 'Cases Resolved', value: dashStats?.resolved_cases?.toLocaleString() || '0', icon: Scale },
          { label: 'Resolution Rate', value: `${dashStats?.resolution_rate || 0}%`, icon: Clock },
          { label: 'Active Lawyers', value: dashStats?.verified_lawyers?.toLocaleString() || '0', icon: Users },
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
              <ArrowUpRight size={12} color="#0F766E" />
              <span style={{ fontSize: '11px', fontWeight: '600', color: '#0F766E' }}>Live data</span>
            </div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: '24px', marginBottom: '24px' }}>
        {/* Monthly Chart */}
        <div className="crm-card" style={{ padding: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '24px' }}>
            <div>
              <h2 style={{ fontSize: '15px', fontWeight: '700', color: '#111827', margin: '0 0 4px' }}>Filing &amp; Resolution Trends</h2>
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
          {monthlyData.length > 0 ? (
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
          ) : (
            <div style={{ height: '200px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#9ca3af', fontSize: '13px' }}>
              No data available yet
            </div>
          )}
        </div>

        {/* Category Breakdown */}
        <div className="crm-card" style={{ padding: '20px' }}>
          <h3 style={{ fontSize: '14px', fontWeight: '700', color: '#111827', marginBottom: '20px' }}>Case Categories</h3>
          {pieData.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie
                  data={pieData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  label={({ name, value }: { name: string; value: number }) => `${value}`}
                >
                  {pieData.map((entry, index) => (
                    <Cell key={index} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div style={{ height: '220px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#9ca3af', fontSize: '13px' }}>
              No category data yet
            </div>
          )}
        </div>
      </div>

      {/* Status Breakdown */}
      <div className="crm-card" style={{ padding: '24px' }}>
        <h2 style={{ fontSize: '15px', fontWeight: '700', color: '#111827', margin: '0 0 20px' }}>Platform Overview</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px' }}>
          {[
            { label: 'Total Users', value: dashStats?.total_users || 0, color: '#0F766E' },
            { label: 'Pending Cases', value: dashStats?.pending_cases || 0, color: '#854d0e' },
            { label: 'Verified Lawyers', value: dashStats?.verified_lawyers || 0, color: '#1e40af' },
          ].map(item => (
            <div key={item.label} style={{ padding: '20px', background: '#f9fafb', borderRadius: '10px', border: '1px solid #e5e7eb' }}>
              <p style={{ fontSize: '12px', color: '#6b7280', margin: '0 0 8px' }}>{item.label}</p>
              <p style={{ fontSize: '28px', fontWeight: '800', color: item.color, margin: 0 }}>
                {item.value.toLocaleString()}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
