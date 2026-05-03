'use client';

import { useState, useEffect } from 'react';
import {
  Landmark, Globe, TrendingUp, Filter, Search,
  ChevronRight, FileText, Plus, Loader2, RefreshCw, X,
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import api from '@/services/api';

interface Aggregation {
  id: string;
  title: string;
  category: string;
  description?: string;
  status: string;
  case_count: number;
  lead_lawyer_name?: string;
  created_at: string;
}

interface CategoryStat {
  category: string;
  count: number;
}

const urgencyFromCount = (n: number) =>
  n >= 100 ? 'Critical' : n >= 50 ? 'High' : n >= 20 ? 'Medium' : 'Low';

const urgencyStyle: Record<string, { background: string; color: string }> = {
  Critical: { background: '#fee2e2', color: '#991b1b' },
  High:     { background: '#fef9c3', color: '#854d0e' },
  Medium:   { background: '#eff6ff', color: '#1e40af' },
  Low:      { background: '#f0fdf4', color: '#166534' },
};

const CATEGORIES = [
  'Criminal', 'Civil', 'Family', 'Labor', 'Property',
  'Corporate', 'Cyber', 'Consumer',
];

export default function CaseAggregation() {
  const [aggregations, setAggregations] = useState<Aggregation[]>([]);
  const [categoryStats, setCategoryStats] = useState<CategoryStat[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [form, setForm] = useState({ title: '', category: 'Criminal', description: '' });

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const [aggRes, caseRes] = await Promise.allSettled([
        api.get<{ aggregations: Aggregation[] }>('/aggregations'),
        api.get<{ by_category: CategoryStat[] }>('/analytics/cases'),
      ]);
      if (aggRes.status === 'fulfilled') setAggregations(aggRes.value.data.aggregations || []);
      if (caseRes.status === 'fulfilled') setCategoryStats(caseRes.value.data.by_category || []);
    } catch {
      toast.error('Failed to load aggregations');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const handleCreate = async () => {
    if (!form.title.trim()) {
      toast.error('Title is required');
      return;
    }
    setIsCreating(true);
    try {
      await api.post('/aggregations', form);
      toast.success('Aggregation created');
      setShowCreate(false);
      setForm({ title: '', category: 'Criminal', description: '' });
      fetchData();
    } catch (err: any) {
      toast.error(err?.response?.data?.error || 'Failed to create aggregation');
    } finally {
      setIsCreating(false);
    }
  };

  const filtered = aggregations.filter(a =>
    !searchQuery ||
    a.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    a.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const topCategory = categoryStats[0];

  return (
    <div style={{ maxWidth: '1200px' }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Case Aggregation Registry</h1>
          <p className="page-subtitle">Analyze regional trends and group similar legal matters for collective representation</p>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button className="btn-secondary" onClick={fetchData} disabled={isLoading}>
            <RefreshCw size={14} style={{ animation: isLoading ? 'spin 0.7s linear infinite' : 'none' }} />
            Refresh
          </button>
          <button className="btn-primary" onClick={() => setShowCreate(true)}>
            <Plus size={14} />
            New Aggregation
          </button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: '24px' }}>
        {/* Main Table */}
        <div className="crm-card">
          <div style={{ padding: '16px 20px', borderBottom: '1px solid #e5e7eb', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px' }}>
            <h2 style={{ fontSize: '14px', fontWeight: '700', margin: 0 }}>
              Aggregations ({filtered.length})
            </h2>
            <div style={{ position: 'relative', width: '200px' }}>
              <Search size={13} style={{ position: 'absolute', left: '9px', top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} />
              <input
                type="text"
                placeholder="Search..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                style={{ width: '100%', padding: '7px 9px 7px 28px', borderRadius: '6px', border: '1px solid #e5e7eb', fontSize: '12px', outline: 'none', boxSizing: 'border-box' }}
              />
            </div>
          </div>

          {isLoading ? (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '60px', gap: '10px', color: '#6b7280' }}>
              <Loader2 size={18} style={{ animation: 'spin 0.7s linear infinite' }} />
              <span style={{ fontSize: '13px' }}>Loading aggregations...</span>
            </div>
          ) : filtered.length === 0 ? (
            <div style={{ padding: '60px', textAlign: 'center' }}>
              <Landmark size={32} color="#d1d5db" style={{ marginBottom: '12px' }} />
              <p style={{ fontSize: '14px', fontWeight: '600', color: '#6b7280', margin: '0 0 4px' }}>
                No aggregations yet
              </p>
              <p style={{ fontSize: '12px', color: '#9ca3af', margin: '0 0 16px' }}>
                Create your first aggregation to group similar cases
              </p>
              <button className="btn-primary" onClick={() => setShowCreate(true)}>
                <Plus size={13} />Create Aggregation
              </button>
            </div>
          ) : (
            <table className="crm-table">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Category</th>
                  <th>Case Count</th>
                  <th>Urgency</th>
                  <th>Lead Lawyer</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(a => {
                  const urgency = urgencyFromCount(a.case_count);
                  return (
                    <tr key={a.id}>
                      <td style={{ fontWeight: '600', fontSize: '13px' }}>{a.title}</td>
                      <td>
                        <span className="badge badge-blue">{a.category}</span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <span style={{ fontWeight: '700' }}>{a.case_count}</span>
                          <div style={{ width: '40px', height: '4px', background: '#f3f4f6', borderRadius: '2px' }}>
                            <div style={{ width: `${Math.min((a.case_count / 200) * 100, 100)}%`, height: '100%', background: '#0F766E', borderRadius: '2px' }} />
                          </div>
                        </div>
                      </td>
                      <td>
                        <span className="badge" style={urgencyStyle[urgency]}>{urgency}</span>
                      </td>
                      <td style={{ fontSize: '12px', color: '#6b7280' }}>
                        {a.lead_lawyer_name ? `Adv. ${a.lead_lawyer_name}` : '—'}
                      </td>
                      <td>
                        <button
                          style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#9ca3af' }}
                          onClick={() => toast.success('Collective docket generated')}
                        >
                          <FileText size={14} />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>

        {/* Right Panel */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {/* Category Breakdown */}
          <div className="crm-card" style={{ padding: '20px' }}>
            <h3 style={{ fontSize: '13px', fontWeight: '700', marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Globe size={14} color="#0F766E" />
              Case Categories
            </h3>
            {categoryStats.length === 0 ? (
              <p style={{ fontSize: '12px', color: '#9ca3af', textAlign: 'center', padding: '16px 0' }}>No data yet</p>
            ) : (
              categoryStats.slice(0, 6).map(stat => (
                <div key={stat.category} style={{ marginBottom: '10px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                    <span style={{ fontSize: '12px', color: '#374151' }}>{stat.category}</span>
                    <span style={{ fontSize: '12px', fontWeight: '700', color: '#111827' }}>{stat.count}</span>
                  </div>
                  <div style={{ height: '4px', background: '#f3f4f6', borderRadius: '2px', overflow: 'hidden' }}>
                    <div style={{
                      height: '100%',
                      width: `${categoryStats[0]?.count ? (stat.count / categoryStats[0].count) * 100 : 0}%`,
                      background: '#0F766E', borderRadius: '2px',
                      transition: 'width 0.8s ease',
                    }} />
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Insights */}
          {topCategory && (
            <div className="crm-card" style={{ padding: '20px', background: 'rgba(15,118,110,0.04)', borderColor: 'rgba(15,118,110,0.2)' }}>
              <h3 style={{ fontSize: '13px', fontWeight: '700', marginBottom: '8px', color: '#0F766E' }}>
                <TrendingUp size={13} style={{ marginRight: '6px', verticalAlign: 'middle' }} />
                Top Pattern
              </h3>
              <p style={{ fontSize: '12px', color: '#374151', lineHeight: '1.5', margin: 0 }}>
                <strong>{topCategory.category}</strong> cases are the most common with{' '}
                <strong>{topCategory.count}</strong> filings. Consider creating an aggregation for collective representation.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Create Modal */}
      {showCreate && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
          <div style={{ background: 'white', borderRadius: '16px', padding: '28px', width: '100%', maxWidth: '440px', boxShadow: '0 20px 60px rgba(0,0,0,0.2)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
              <h2 style={{ fontSize: '16px', fontWeight: '700', margin: 0 }}>New Aggregation</h2>
              <button onClick={() => setShowCreate(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#9ca3af' }}>
                <X size={18} />
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div>
                <label style={{ fontSize: '12px', fontWeight: '600', color: '#374151', display: 'block', marginBottom: '6px' }}>Title *</label>
                <input
                  type="text"
                  placeholder="e.g. Industrial Wage Disputes — Punjab"
                  value={form.title}
                  onChange={e => setForm(p => ({ ...p, title: e.target.value }))}
                  style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #e5e7eb', fontSize: '13px', outline: 'none', boxSizing: 'border-box' }}
                />
              </div>
              <div>
                <label style={{ fontSize: '12px', fontWeight: '600', color: '#374151', display: 'block', marginBottom: '6px' }}>Category *</label>
                <select
                  value={form.category}
                  onChange={e => setForm(p => ({ ...p, category: e.target.value }))}
                  style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #e5e7eb', fontSize: '13px', outline: 'none', background: 'white' }}
                >
                  {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label style={{ fontSize: '12px', fontWeight: '600', color: '#374151', display: 'block', marginBottom: '6px' }}>Description (optional)</label>
                <textarea
                  value={form.description}
                  onChange={e => setForm(p => ({ ...p, description: e.target.value }))}
                  placeholder="Describe the pattern or issue..."
                  rows={3}
                  style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #e5e7eb', fontSize: '13px', resize: 'none', outline: 'none', fontFamily: 'inherit', boxSizing: 'border-box' }}
                />
              </div>
            </div>

            <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
              <button className="btn-secondary" style={{ flex: 1, justifyContent: 'center' }} onClick={() => setShowCreate(false)}>Cancel</button>
              <button className="btn-primary" style={{ flex: 1, justifyContent: 'center' }} onClick={handleCreate} disabled={isCreating}>
                {isCreating ? <Loader2 size={14} style={{ animation: 'spin 0.7s linear infinite' }} /> : <Plus size={14} />}
                {isCreating ? 'Creating...' : 'Create'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
