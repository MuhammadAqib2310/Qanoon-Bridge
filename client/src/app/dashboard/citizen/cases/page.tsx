'use client';

import { useEffect, useState, useRef, useCallback } from 'react';
import { useAuth } from '@/context/AuthContext';
import {
  FileText, Plus, RefreshCw, X, Send, Clock, MapPin,
  CheckCircle, AlertCircle, Scale, Loader2, ChevronRight,
  MessageSquare, Paperclip, User, Briefcase, Shield,
  TrendingUp, Filter, Search, Eye,
} from 'lucide-react';
import { caseService, commentService } from '@/services/api';
import CaseTimeline from '@/components/CaseTimeline';
import CaseDocuments from '@/components/CaseDocuments';
import type { CaseComment } from '@/services/api';
import type { Case } from '@/types';

const T = '#0F766E';

// ─── Status styles ────────────────────────────────────────────────────────────
const statusStyle: Record<string, { background: string; color: string; dot: string }> = {
  resolved:     { background: '#F0FDF4', color: '#166534', dot: '#10B981' },
  assigned:     { background: '#EFF6FF', color: '#1D4ED8', dot: '#3B82F6' },
  submitted:    { background: '#FEFCE8', color: '#854D0E', dot: '#F59E0B' },
  under_review: { background: '#FEFCE8', color: '#854D0E', dot: '#F59E0B' },
  in_progress:  { background: '#F5F3FF', color: '#6D28D9', dot: '#8B5CF6' },
  closed:       { background: '#F9FAFB', color: '#6B7280', dot: '#9CA3AF' },
  rejected:     { background: '#FFF1F2', color: '#BE123C', dot: '#EF4444' },
};

// ─── Author role gradient bubbles ─────────────────────────────────────────────
const roleGradient: Record<string, { bg: string; color: string; label: string }> = {
  citizen:    { bg: 'linear-gradient(135deg,#0F766E,#0D9488)', color: '#fff', label: 'Citizen' },
  lawyer:     { bg: 'linear-gradient(135deg,#1D4ED8,#3B82F6)', color: '#fff', label: 'Lawyer' },
  admin:      { bg: 'linear-gradient(135deg,#7C3AED,#8B5CF6)', color: '#fff', label: 'Admin' },
  super_admin:{ bg: 'linear-gradient(135deg,#B45309,#D97706)', color: '#fff', label: 'Super Admin' },
};

// ─── Skeleton ─────────────────────────────────────────────────────────────────
function Skeleton({ w = '100%', h = '16px', r = '6px' }: { w?: string; h?: string; r?: string }) {
  return <div className="skeleton" style={{ width: w, height: h, borderRadius: r }} />;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────
function formatDate(d: string) {
  if (!d) return '—';
  return new Date(d).toLocaleDateString('en-PK', { month: 'short', day: 'numeric', year: 'numeric' });
}
function formatStatus(s: string) {
  return s.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
}
function formatRelative(d: string) {
  if (!d) return '';
  const diff = Date.now() - new Date(d).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return formatDate(d);
}

// ─── Stat Card ────────────────────────────────────────────────────────────────
function StatCard({
  label, value, icon: Icon, gradientBar, iconBg, iconColor, loading,
}: {
  label: string; value: number; icon: React.ElementType;
  gradientBar: string; iconBg: string; iconColor: string; loading: boolean;
}) {
  return (
    <div className="stat-card animate-fade-in-up" style={{ padding: 0, overflow: 'hidden' }}>
      {/* Gradient top bar */}
      <div style={{ height: '3px', background: gradientBar }} />
      <div style={{ padding: '20px 22px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
          <span style={{ fontSize: '11px', fontWeight: '700', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{label}</span>
          <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: iconBg, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Icon size={15} color={iconColor} />
          </div>
        </div>
        {loading ? (
          <Skeleton w="60px" h="32px" r="6px" />
        ) : (
          <p style={{ fontSize: '30px', fontWeight: '800', color: 'var(--text-primary)', margin: 0, letterSpacing: '-0.04em', lineHeight: 1 }}>{value}</p>
        )}
      </div>
    </div>
  );
}

// ─── File New Case Modal ──────────────────────────────────────────────────────
interface NewCaseForm {
  title: string; description: string; category: string;
  priority: string; location_city: string; location_district: string; location_province: string;
}

const CATEGORIES = [
  'Property Dispute', 'Family Law', 'Criminal Defense', 'Labor Rights',
  'Consumer Protection', 'Land Acquisition', 'Inheritance', 'Contract Dispute',
  'Domestic Violence', 'Cyber Crime', 'Other',
];
const PRIORITIES = ['low', 'medium', 'high', 'critical'];
const PROVINCES = ['Punjab', 'Sindh', 'KPK', 'Balochistan', 'Gilgit-Baltistan', 'AJK', 'ICT'];

function NewCaseModal({ onClose, onSubmit, loading }: {
  onClose: () => void;
  onSubmit: (data: NewCaseForm) => Promise<void>;
  loading: boolean;
}) {
  const [form, setForm] = useState<NewCaseForm>({
    title: '', description: '', category: '', priority: 'medium',
    location_city: '', location_district: '', location_province: '',
  });
  const [errors, setErrors] = useState<Partial<NewCaseForm>>({});

  const set = (k: keyof NewCaseForm, v: string) => {
    setForm(f => ({ ...f, [k]: v }));
    if (errors[k]) setErrors(e => ({ ...e, [k]: '' }));
  };

  const validate = () => {
    const e: Partial<NewCaseForm> = {};
    if (!form.title.trim()) e.title = 'Title is required';
    if (!form.description.trim()) e.description = 'Description is required';
    if (!form.category) e.category = 'Category is required';
    if (!form.location_city.trim()) e.location_city = 'City is required';
    if (!form.location_province) e.location_province = 'Province is required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    await onSubmit(form);
  };

  const inputStyle = (hasError?: string): React.CSSProperties => ({
    width: '100%', padding: '10px 14px', borderRadius: '9px',
    border: `1.5px solid ${hasError ? '#EF4444' : 'var(--border)'}`,
    fontSize: '13px', color: 'var(--text-primary)', background: 'var(--surface)',
    outline: 'none', transition: 'border-color 0.15s, box-shadow 0.15s',
    boxSizing: 'border-box', fontFamily: 'inherit',
  });

  const labelStyle: React.CSSProperties = {
    display: 'block', fontSize: '12px', fontWeight: '600',
    color: 'var(--text-secondary)', marginBottom: '6px',
  };

  return (
    <div
      style={{
        position: 'fixed', inset: 0, zIndex: 1000,
        background: 'rgba(10,15,26,0.65)', backdropFilter: 'blur(8px)',
        display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px',
      }}
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div
        className="animate-scale-in"
        style={{
          background: 'var(--surface)', borderRadius: '18px',
          width: '100%', maxWidth: '560px', maxHeight: '90vh',
          overflow: 'hidden', display: 'flex', flexDirection: 'column',
          boxShadow: '0 32px 80px rgba(0,0,0,0.25), 0 0 0 1px rgba(255,255,255,0.08)',
        }}
      >
        {/* Modal Header */}
        <div style={{
          padding: '20px 24px', borderBottom: '1px solid var(--border)',
          background: 'linear-gradient(135deg, #0A1628 0%, #0F2D1A 60%, #0F766E 100%)',
          position: 'relative', overflow: 'hidden',
        }}>
          <div style={{ position: 'absolute', inset: 0, backgroundImage: 'radial-gradient(circle at 90% 50%, rgba(15,118,110,0.3) 0%, transparent 60%)', pointerEvents: 'none' }} />
          <div style={{ position: 'relative', zIndex: 1, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: 'rgba(255,255,255,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Scale size={18} color="white" />
              </div>
              <div>
                <h2 style={{ fontSize: '16px', fontWeight: '700', color: 'white', margin: 0 }}>File New Case</h2>
                <p style={{ fontSize: '12px', color: 'rgba(255,255,255,0.55)', margin: 0 }}>Submit your legal case for review</p>
              </div>
            </div>
            <button
              onClick={onClose}
              style={{ width: '32px', height: '32px', borderRadius: '8px', border: 'none', background: 'rgba(255,255,255,0.1)', color: 'white', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <form onSubmit={handleSubmit} style={{ flex: 1, overflowY: 'auto', padding: '24px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>

            {/* Title */}
            <div>
              <label style={labelStyle}>Case Title <span style={{ color: '#EF4444' }}>*</span></label>
              <input
                style={inputStyle(errors.title)}
                placeholder="Brief title describing your legal issue"
                value={form.title}
                onChange={e => set('title', e.target.value)}
                onFocus={e => { e.target.style.borderColor = T; e.target.style.boxShadow = '0 0 0 3px rgba(15,118,110,0.12)'; }}
                onBlur={e => { e.target.style.borderColor = errors.title ? '#EF4444' : 'var(--border)'; e.target.style.boxShadow = 'none'; }}
              />
              {errors.title && <p style={{ fontSize: '11px', color: '#EF4444', margin: '4px 0 0' }}>{errors.title}</p>}
            </div>

            {/* Category + Priority */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
              <div>
                <label style={labelStyle}>Category <span style={{ color: '#EF4444' }}>*</span></label>
                <select
                  style={{ ...inputStyle(errors.category), height: '42px', cursor: 'pointer' }}
                  value={form.category}
                  onChange={e => set('category', e.target.value)}
                  onFocus={e => { e.target.style.borderColor = T; e.target.style.boxShadow = '0 0 0 3px rgba(15,118,110,0.12)'; }}
                  onBlur={e => { e.target.style.borderColor = errors.category ? '#EF4444' : 'var(--border)'; e.target.style.boxShadow = 'none'; }}
                >
                  <option value="">Select category</option>
                  {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
                {errors.category && <p style={{ fontSize: '11px', color: '#EF4444', margin: '4px 0 0' }}>{errors.category}</p>}
              </div>
              <div>
                <label style={labelStyle}>Priority</label>
                <select
                  style={{ ...inputStyle(), height: '42px', cursor: 'pointer' }}
                  value={form.priority}
                  onChange={e => set('priority', e.target.value)}
                  onFocus={e => { e.target.style.borderColor = T; e.target.style.boxShadow = '0 0 0 3px rgba(15,118,110,0.12)'; }}
                  onBlur={e => { e.target.style.borderColor = 'var(--border)'; e.target.style.boxShadow = 'none'; }}
                >
                  {PRIORITIES.map(p => <option key={p} value={p}>{p.charAt(0).toUpperCase() + p.slice(1)}</option>)}
                </select>
              </div>
            </div>

            {/* Description */}
            <div>
              <label style={labelStyle}>Description <span style={{ color: '#EF4444' }}>*</span></label>
              <textarea
                style={{ ...inputStyle(errors.description), height: '100px', resize: 'vertical', padding: '10px 14px', lineHeight: '1.6' }}
                placeholder="Describe your legal issue in detail..."
                value={form.description}
                onChange={e => set('description', e.target.value)}
                onFocus={e => { e.target.style.borderColor = T; e.target.style.boxShadow = '0 0 0 3px rgba(15,118,110,0.12)'; }}
                onBlur={e => { e.target.style.borderColor = errors.description ? '#EF4444' : 'var(--border)'; e.target.style.boxShadow = 'none'; }}
              />
              {errors.description && <p style={{ fontSize: '11px', color: '#EF4444', margin: '4px 0 0' }}>{errors.description}</p>}
            </div>

            {/* Location */}
            <div>
              <label style={{ ...labelStyle, marginBottom: '10px' }}>Location</label>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '10px' }}>
                <div>
                  <label style={{ ...labelStyle, fontSize: '11px', color: 'var(--text-muted)' }}>City <span style={{ color: '#EF4444' }}>*</span></label>
                  <input
                    style={inputStyle(errors.location_city)}
                    placeholder="e.g. Lahore"
                    value={form.location_city}
                    onChange={e => set('location_city', e.target.value)}
                    onFocus={e => { e.target.style.borderColor = T; e.target.style.boxShadow = '0 0 0 3px rgba(15,118,110,0.12)'; }}
                    onBlur={e => { e.target.style.borderColor = errors.location_city ? '#EF4444' : 'var(--border)'; e.target.style.boxShadow = 'none'; }}
                  />
                  {errors.location_city && <p style={{ fontSize: '11px', color: '#EF4444', margin: '4px 0 0' }}>{errors.location_city}</p>}
                </div>
                <div>
                  <label style={{ ...labelStyle, fontSize: '11px', color: 'var(--text-muted)' }}>District</label>
                  <input
                    style={inputStyle()}
                    placeholder="e.g. Lahore"
                    value={form.location_district}
                    onChange={e => set('location_district', e.target.value)}
                    onFocus={e => { e.target.style.borderColor = T; e.target.style.boxShadow = '0 0 0 3px rgba(15,118,110,0.12)'; }}
                    onBlur={e => { e.target.style.borderColor = 'var(--border)'; e.target.style.boxShadow = 'none'; }}
                  />
                </div>
                <div>
                  <label style={{ ...labelStyle, fontSize: '11px', color: 'var(--text-muted)' }}>Province <span style={{ color: '#EF4444' }}>*</span></label>
                  <select
                    style={{ ...inputStyle(errors.location_province), height: '42px', cursor: 'pointer' }}
                    value={form.location_province}
                    onChange={e => set('location_province', e.target.value)}
                    onFocus={e => { e.target.style.borderColor = T; e.target.style.boxShadow = '0 0 0 3px rgba(15,118,110,0.12)'; }}
                    onBlur={e => { e.target.style.borderColor = errors.location_province ? '#EF4444' : 'var(--border)'; e.target.style.boxShadow = 'none'; }}
                  >
                    <option value="">Province</option>
                    {PROVINCES.map(p => <option key={p} value={p}>{p}</option>)}
                  </select>
                  {errors.location_province && <p style={{ fontSize: '11px', color: '#EF4444', margin: '4px 0 0' }}>{errors.location_province}</p>}
                </div>
              </div>
            </div>
          </div>
        </form>

        {/* Modal Footer */}
        <div style={{ padding: '16px 24px', borderTop: '1px solid var(--border)', display: 'flex', gap: '10px', justifyContent: 'flex-end', background: 'var(--surface-2)' }}>
          <button
            type="button"
            onClick={onClose}
            className="btn-secondary"
            style={{ padding: '9px 20px', fontSize: '13px' }}
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit as unknown as React.MouseEventHandler}
            disabled={loading}
            className="btn-primary"
            style={{ padding: '9px 24px', fontSize: '13px', minWidth: '120px' }}
          >
            {loading ? <><Loader2 size={13} style={{ animation: 'spin 0.7s linear infinite' }} />Submitting...</> : <><Scale size={13} />Submit Case</>}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function CitizenCasesPage() {
  const { user } = useAuth();
  const [cases, setCases] = useState<Case[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [selectedCase, setSelectedCase] = useState<Case | null>(null);
  const [activeTab, setActiveTab] = useState<'timeline' | 'documents' | 'comments'>('timeline');
  const [comments, setComments] = useState<CaseComment[]>([]);
  const [commentsLoading, setCommentsLoading] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [postingComment, setPostingComment] = useState(false);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const commentEndRef = useRef<HTMLDivElement>(null);

  // ── Fetch cases ──────────────────────────────────────────────────────────────
  const fetchCases = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await caseService.getMy();
      setCases(res.data.cases || []);
    } catch {
      setError('Failed to load cases. Please try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { if (user) fetchCases(); }, [user, fetchCases]);

  // ── Fetch comments ───────────────────────────────────────────────────────────
  const fetchComments = useCallback(async (caseId: string) => {
    try {
      setCommentsLoading(true);
      const res = await commentService.getByCase(caseId);
      setComments(res.data.comments || []);
    } catch {
      setComments([]);
    } finally {
      setCommentsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (selectedCase && activeTab === 'comments') {
      fetchComments(selectedCase.id);
    }
  }, [selectedCase, activeTab, fetchComments]);

  useEffect(() => {
    if (commentEndRef.current) {
      commentEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [comments]);

  // ── Submit new case ──────────────────────────────────────────────────────────
  const handleFormSubmit = async (data: NewCaseForm) => {
    try {
      setSubmitting(true);
      await caseService.create(data as Partial<Case>);
      setShowModal(false);
      await fetchCases();
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { error?: string } } })?.response?.data?.error;
      alert(msg || 'Failed to submit case. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  // ── Post comment ─────────────────────────────────────────────────────────────
  const handlePostComment = async () => {
    if (!commentText.trim() || !selectedCase) return;
    try {
      setPostingComment(true);
      await commentService.create(selectedCase.id, commentText.trim());
      setCommentText('');
      await fetchComments(selectedCase.id);
    } catch {
      alert('Failed to post comment.');
    } finally {
      setPostingComment(false);
    }
  };

  // ── Derived stats ────────────────────────────────────────────────────────────
  const total      = cases.length;
  const underReview = cases.filter(c => ['submitted', 'under_review'].includes(c.status)).length;
  const assigned   = cases.filter(c => ['assigned', 'in_progress'].includes(c.status)).length;
  const resolved   = cases.filter(c => c.status === 'resolved').length;

  // ── Filtered cases ───────────────────────────────────────────────────────────
  const filtered = cases.filter(c => {
    const matchSearch = !search || c.title.toLowerCase().includes(search.toLowerCase()) || c.category.toLowerCase().includes(search.toLowerCase());
    const matchStatus = !filterStatus || c.status === filterStatus;
    return matchSearch && matchStatus;
  });

  // ── Select case ──────────────────────────────────────────────────────────────
  const handleSelectCase = (c: Case) => {
    setSelectedCase(c);
    setActiveTab('timeline');
    setComments([]);
  };

  return (
    <div style={{ maxWidth: '1280px' }}>

      {/* ── Hero Header ──────────────────────────────────────────────────────── */}
      <div
        className="animate-fade-in"
        style={{
          background: 'linear-gradient(135deg, #0A1628 0%, #0F2D1A 45%, #0F766E 100%)',
          borderRadius: '16px', padding: '28px 32px', marginBottom: '24px',
          position: 'relative', overflow: 'hidden',
        }}
      >
        <div style={{ position: 'absolute', inset: 0, backgroundImage: 'radial-gradient(circle at 85% 50%, rgba(15,118,110,0.35) 0%, transparent 55%), radial-gradient(circle at 5% 80%, rgba(212,175,55,0.1) 0%, transparent 45%)', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '1px', background: 'linear-gradient(90deg, transparent, rgba(212,175,55,0.4), transparent)' }} />
        {/* Decorative circles */}
        <div style={{ position: 'absolute', right: '-40px', top: '-40px', width: '200px', height: '200px', borderRadius: '50%', border: '1px solid rgba(255,255,255,0.04)', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', right: '-10px', top: '-10px', width: '120px', height: '120px', borderRadius: '50%', border: '1px solid rgba(255,255,255,0.06)', pointerEvents: 'none' }} />

        <div style={{ position: 'relative', zIndex: 1, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
              <div style={{ padding: '3px 10px', borderRadius: '99px', background: 'rgba(15,118,110,0.25)', border: '1px solid rgba(15,118,110,0.4)', display: 'flex', alignItems: 'center', gap: '5px' }}>
                <Scale size={10} color="#2DD4BF" />
                <span style={{ fontSize: '10px', fontWeight: '700', color: '#2DD4BF', textTransform: 'uppercase', letterSpacing: '0.07em' }}>Legal Cases</span>
              </div>
            </div>
            <h1 style={{ fontSize: '26px', fontWeight: '800', color: 'white', margin: '0 0 6px', letterSpacing: '-0.03em', fontFamily: 'var(--font-display)' }}>
              My Legal Cases
            </h1>
            <p style={{ fontSize: '13.5px', color: 'rgba(255,255,255,0.55)', margin: 0 }}>
              {total === 0 ? 'No cases filed yet. Start by filing your first case.' : `${total} case${total !== 1 ? 's' : ''} filed · ${resolved} resolved`}
            </p>
          </div>
          <div style={{ display: 'flex', gap: '10px' }}>
            <button
              onClick={fetchCases}
              disabled={loading}
              style={{
                display: 'flex', alignItems: 'center', gap: '7px',
                padding: '10px 18px', borderRadius: '10px',
                border: '1px solid rgba(255,255,255,0.15)',
                background: 'rgba(255,255,255,0.08)', backdropFilter: 'blur(8px)',
                color: 'white', fontSize: '13px', fontWeight: '600', cursor: 'pointer',
              }}
            >
              <RefreshCw size={13} style={{ animation: loading ? 'spin 0.7s linear infinite' : 'none' }} />
              Refresh
            </button>
            <button
              onClick={() => setShowModal(true)}
              style={{
                display: 'flex', alignItems: 'center', gap: '8px',
                padding: '10px 22px', borderRadius: '10px', border: 'none',
                background: 'linear-gradient(135deg, #0F766E 0%, #0D9488 100%)',
                color: 'white', fontSize: '13px', fontWeight: '700',
                cursor: 'pointer', boxShadow: '0 4px 16px rgba(15,118,110,0.45)',
              }}
            >
              <Plus size={14} />File New Case
            </button>
          </div>
        </div>
      </div>

      {/* ── Stat Cards ───────────────────────────────────────────────────────── */}
      <div className="dash-grid-4" style={{ marginBottom: '24px' }}>
        <StatCard label="Total Filed"   value={total}       icon={FileText}    gradientBar="linear-gradient(90deg,#0F766E,#14B8A6)" iconBg="rgba(15,118,110,0.1)"  iconColor={T}        loading={loading} />
        <StatCard label="Under Review"  value={underReview} icon={Clock}       gradientBar="linear-gradient(90deg,#F59E0B,#FCD34D)" iconBg="rgba(245,158,11,0.1)"  iconColor="#F59E0B"  loading={loading} />
        <StatCard label="Assigned"      value={assigned}    icon={Scale}       gradientBar="linear-gradient(90deg,#3B82F6,#60A5FA)" iconBg="rgba(59,130,246,0.1)"  iconColor="#3B82F6"  loading={loading} />
        <StatCard label="Resolved"      value={resolved}    icon={CheckCircle} gradientBar="linear-gradient(90deg,#10B981,#34D399)" iconBg="rgba(16,185,129,0.1)"  iconColor="#10B981"  loading={loading} />
      </div>

      {/* ── Main Layout ──────────────────────────────────────────────────────── */}
      <div style={{ display: 'grid', gridTemplateColumns: selectedCase ? '1fr 380px' : '1fr', gap: '20px', alignItems: 'start' }}>

        {/* ── Cases Table Panel ─────────────────────────────────────────────── */}
        <div className="crm-card animate-fade-in-up" style={{ animationDelay: '100ms', overflow: 'hidden' }}>
          {/* Table Header */}
          <div className="card-header" style={{ flexWrap: 'wrap', gap: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <div style={{ width: '28px', height: '28px', borderRadius: '7px', background: 'rgba(15,118,110,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <FileText size={14} color={T} />
              </div>
              <h3>All Cases</h3>
              {!loading && (
                <span style={{ fontSize: '11px', fontWeight: '700', padding: '2px 8px', borderRadius: '99px', background: 'rgba(15,118,110,0.08)', color: T }}>
                  {filtered.length}
                </span>
              )}
            </div>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              {/* Search */}
              <div style={{ position: 'relative' }}>
                <Search size={13} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', pointerEvents: 'none' }} />
                <input
                  className="filter-input"
                  style={{ width: '180px', paddingLeft: '30px', height: '34px', fontSize: '12px' }}
                  placeholder="Search cases..."
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                />
              </div>
              {/* Status filter */}
              <div style={{ position: 'relative' }}>
                <Filter size={12} style={{ position: 'absolute', left: '9px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', pointerEvents: 'none' }} />
                <select
                  style={{
                    height: '34px', paddingLeft: '28px', paddingRight: '10px',
                    borderRadius: '7px', border: '1.5px solid var(--border)',
                    fontSize: '12px', color: 'var(--text-secondary)', background: 'var(--surface)',
                    outline: 'none', cursor: 'pointer', fontFamily: 'inherit',
                  }}
                  value={filterStatus}
                  onChange={e => setFilterStatus(e.target.value)}
                >
                  <option value="">All Status</option>
                  <option value="submitted">Submitted</option>
                  <option value="under_review">Under Review</option>
                  <option value="assigned">Assigned</option>
                  <option value="in_progress">In Progress</option>
                  <option value="resolved">Resolved</option>
                  <option value="closed">Closed</option>
                  <option value="rejected">Rejected</option>
                </select>
              </div>
            </div>
          </div>

          {/* Table Content */}
          {loading ? (
            <div style={{ padding: '20px' }}>
              {[...Array(5)].map((_, i) => (
                <div key={i} style={{ display: 'flex', gap: '16px', alignItems: 'center', padding: '14px 0', borderBottom: '1px solid var(--surface-2)' }}>
                  <Skeleton w="80px" h="22px" r="6px" />
                  <div style={{ flex: 1 }}>
                    <Skeleton w="60%" h="14px" r="4px" />
                    <div style={{ marginTop: '6px' }}><Skeleton w="40%" h="11px" r="4px" /></div>
                  </div>
                  <Skeleton w="70px" h="22px" r="99px" />
                  <Skeleton w="60px" h="14px" r="4px" />
                </div>
              ))}
            </div>
          ) : error ? (
            <div style={{ padding: '48px', textAlign: 'center' }}>
              <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: '#FFF1F2', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px' }}>
                <AlertCircle size={22} color="#EF4444" />
              </div>
              <p style={{ fontSize: '14px', fontWeight: '600', color: 'var(--text-primary)', margin: '0 0 6px' }}>Failed to load cases</p>
              <p style={{ fontSize: '13px', color: 'var(--text-muted)', margin: '0 0 16px' }}>{error}</p>
              <button className="btn-secondary" onClick={fetchCases} style={{ fontSize: '12px' }}>
                <RefreshCw size={12} />Try Again
              </button>
            </div>
          ) : filtered.length === 0 ? (
            <div style={{ padding: '64px 24px', textAlign: 'center' }}>
              <div style={{ width: '64px', height: '64px', borderRadius: '16px', background: 'linear-gradient(135deg, rgba(15,118,110,0.08), rgba(15,118,110,0.15))', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px', border: '1px solid rgba(15,118,110,0.15)' }}>
                <Scale size={28} color={T} />
              </div>
              <p style={{ fontSize: '16px', fontWeight: '700', color: 'var(--text-primary)', margin: '0 0 8px' }}>
                {search || filterStatus ? 'No matching cases' : 'No cases filed yet'}
              </p>
              <p style={{ fontSize: '13px', color: 'var(--text-muted)', margin: '0 0 20px', maxWidth: '280px', marginLeft: 'auto', marginRight: 'auto' }}>
                {search || filterStatus ? 'Try adjusting your search or filter.' : 'File your first legal case to get started with QanoonBridge.'}
              </p>
              {!search && !filterStatus && (
                <button className="btn-primary" onClick={() => setShowModal(true)} style={{ fontSize: '13px' }}>
                  <Plus size={13} />File First Case
                </button>
              )}
            </div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table className="crm-table">
                <thead>
                  <tr>
                    <th>Case ID</th>
                    <th>Title</th>
                    <th>Category</th>
                    <th>Location</th>
                    <th>Filed</th>
                    <th>Status</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((c, i) => {
                    const st = statusStyle[c.status] || { background: '#F9FAFB', color: '#6B7280', dot: '#9CA3AF' };
                    const isSelected = selectedCase?.id === c.id;
                    return (
                      <tr
                        key={c.id}
                        className="animate-fade-in"
                        style={{
                          cursor: 'pointer',
                          animationDelay: `${i * 40}ms`,
                          background: isSelected ? 'rgba(15,118,110,0.04)' : undefined,
                          outline: isSelected ? `2px solid rgba(15,118,110,0.2)` : undefined,
                          outlineOffset: '-2px',
                        }}
                        onClick={() => handleSelectCase(c)}
                      >
                        <td>
                          <span style={{
                            display: 'inline-block', fontFamily: 'monospace', fontWeight: '700',
                            fontSize: '11px', color: T, background: 'rgba(15,118,110,0.08)',
                            padding: '3px 8px', borderRadius: '6px', letterSpacing: '0.04em',
                          }}>
                            {String(c.id).slice(0, 8).toUpperCase()}
                          </span>
                        </td>
                        <td>
                          <p style={{ fontWeight: '600', margin: 0, fontSize: '13px', color: 'var(--text-primary)', maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{c.title}</p>
                        </td>
                        <td>
                          <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{c.category}</span>
                        </td>
                        <td>
                          <span style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--text-muted)', fontSize: '12px' }}>
                            <MapPin size={11} />{c.location_city || '—'}
                          </span>
                        </td>
                        <td style={{ color: 'var(--text-muted)', fontSize: '12px', whiteSpace: 'nowrap' }}>
                          {formatDate(c.submitted_at)}
                        </td>
                        <td>
                          <span style={{
                            display: 'inline-flex', alignItems: 'center', gap: '5px',
                            padding: '4px 10px', borderRadius: '99px', fontSize: '11px', fontWeight: '600',
                            background: st.background, color: st.color, whiteSpace: 'nowrap',
                          }}>
                            <span style={{ width: '5px', height: '5px', borderRadius: '50%', background: st.dot, flexShrink: 0 }} />
                            {formatStatus(c.status)}
                          </span>
                        </td>
                        <td>
                          <button
                            style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px', color: T, fontSize: '11px', fontWeight: '600', padding: '4px 8px', borderRadius: '6px' }}
                            onClick={e => { e.stopPropagation(); handleSelectCase(c); }}
                          >
                            <Eye size={12} />View
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* ── Right Panel ──────────────────────────────────────────────────── */}
        {selectedCase && (() => {
          const st = statusStyle[selectedCase.status] || { background: '#F9FAFB', color: '#6B7280', dot: '#9CA3AF' };
          return (
            <div className="animate-slide-in-right" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>

              {/* Case Summary Card */}
              <div className="crm-card" style={{ overflow: 'hidden' }}>
                {/* Card top gradient */}
                <div style={{ height: '3px', background: 'linear-gradient(90deg, #0F766E, #14B8A6, #3B82F6)' }} />
                <div style={{ padding: '16px 18px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '10px' }}>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{ fontSize: '13px', fontWeight: '700', color: 'var(--text-primary)', margin: '0 0 4px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{selectedCase.title}</p>
                    <span style={{
                      display: 'inline-flex', alignItems: 'center', gap: '4px',
                      padding: '3px 9px', borderRadius: '99px', fontSize: '10px', fontWeight: '600',
                      background: st.background, color: st.color,
                    }}>
                      <span style={{ width: '4px', height: '4px', borderRadius: '50%', background: st.dot }} />
                      {formatStatus(selectedCase.status)}
                    </span>
                  </div>
                  <button
                    onClick={() => setSelectedCase(null)}
                    style={{ width: '28px', height: '28px', borderRadius: '7px', border: '1px solid var(--border)', background: 'var(--surface-2)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, color: 'var(--text-muted)' }}
                  >
                    <X size={13} />
                  </button>
                </div>

                {/* Info rows */}
                <div style={{ padding: '12px 18px' }}>
                  {[
                    { label: 'Case ID', value: <span style={{ fontFamily: 'monospace', fontSize: '11px', fontWeight: '700', color: T, background: 'rgba(15,118,110,0.08)', padding: '2px 7px', borderRadius: '5px' }}>{String(selectedCase.id).slice(0, 8).toUpperCase()}</span> },
                    { label: 'Category', value: selectedCase.category },
                    { label: 'Priority', value: <span style={{ textTransform: 'capitalize', fontWeight: '600' }}>{selectedCase.priority}</span> },
                    { label: 'Location', value: [selectedCase.location_city, selectedCase.location_province].filter(Boolean).join(', ') || '—' },
                    { label: 'Filed', value: formatDate(selectedCase.submitted_at) },
                    { label: 'Updated', value: formatDate(selectedCase.updated_at) },
                  ].map(row => (
                    <div key={row.label} className="info-row">
                      <span className="info-row-label">{row.label}</span>
                      <span className="info-row-value">{row.value}</span>
                    </div>
                  ))}
                </div>

                {/* Description */}
                {selectedCase.description && (
                  <div style={{ padding: '0 18px 16px' }}>
                    <p style={{ fontSize: '11px', fontWeight: '600', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', margin: '0 0 6px' }}>Description</p>
                    <p style={{ fontSize: '12px', color: 'var(--text-secondary)', margin: 0, lineHeight: '1.6' }}>{selectedCase.description}</p>
                  </div>
                )}
              </div>

              {/* Tabs Card */}
              <div className="crm-card" style={{ overflow: 'hidden' }}>
                {/* Tab bar */}
                <div style={{ display: 'flex', borderBottom: '1px solid var(--border)', background: 'var(--surface-2)' }}>
                  {(['timeline', 'documents', 'comments'] as const).map(tab => (
                    <button
                      key={tab}
                      onClick={() => setActiveTab(tab)}
                      style={{
                        flex: 1, padding: '11px 8px', border: 'none', cursor: 'pointer',
                        fontSize: '12px', fontWeight: activeTab === tab ? '700' : '500',
                        color: activeTab === tab ? T : 'var(--text-muted)',
                        background: activeTab === tab ? 'var(--surface)' : 'transparent',
                        borderBottom: activeTab === tab ? `2px solid ${T}` : '2px solid transparent',
                        transition: 'all 0.15s', fontFamily: 'inherit',
                        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '5px',
                      }}
                    >
                      {tab === 'timeline' && <TrendingUp size={11} />}
                      {tab === 'documents' && <Paperclip size={11} />}
                      {tab === 'comments' && <MessageSquare size={11} />}
                      {tab.charAt(0).toUpperCase() + tab.slice(1)}
                    </button>
                  ))}
                </div>

                {/* Tab content */}
                <div style={{ padding: '16px' }}>
                  {activeTab === 'timeline' && (
                    <CaseTimeline status={selectedCase.status} />
                  )}

                  {activeTab === 'documents' && (
                    <CaseDocuments
                      caseId={selectedCase.id}
                      caseStatus={selectedCase.status}
                      canUpload={true}
                    />
                  )}

                  {activeTab === 'comments' && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                      {/* Comments list */}
                      <div style={{ maxHeight: '320px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '10px' }} className="no-scrollbar">
                        {commentsLoading ? (
                          [...Array(3)].map((_, i) => (
                            <div key={i} style={{ display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
                              <Skeleton w="32px" h="32px" r="50%" />
                              <div style={{ flex: 1 }}>
                                <Skeleton w="40%" h="12px" r="4px" />
                                <div style={{ marginTop: '6px' }}><Skeleton w="90%" h="32px" r="8px" /></div>
                              </div>
                            </div>
                          ))
                        ) : comments.length === 0 ? (
                          <div style={{ padding: '32px 16px', textAlign: 'center' }}>
                            <div style={{ width: '44px', height: '44px', borderRadius: '12px', background: 'rgba(15,118,110,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 10px' }}>
                              <MessageSquare size={20} color={T} />
                            </div>
                            <p style={{ fontSize: '13px', fontWeight: '600', color: 'var(--text-primary)', margin: '0 0 4px' }}>No comments yet</p>
                            <p style={{ fontSize: '12px', color: 'var(--text-muted)', margin: 0 }}>Be the first to add a comment</p>
                          </div>
                        ) : (
                          comments.map(comment => {
                            const role = roleGradient[comment.author_role] || roleGradient.citizen;
                            const initials = comment.author_name?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() || '?';
                            return (
                              <div key={comment.id} style={{ display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
                                {/* Avatar bubble */}
                                <div style={{
                                  width: '32px', height: '32px', borderRadius: '50%',
                                  background: role.bg, color: role.color,
                                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                                  fontSize: '11px', fontWeight: '700', flexShrink: 0,
                                  boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
                                }}>
                                  {initials}
                                </div>
                                <div style={{ flex: 1, minWidth: 0 }}>
                                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '4px', flexWrap: 'wrap' }}>
                                    <span style={{ fontSize: '12px', fontWeight: '700', color: 'var(--text-primary)' }}>{comment.author_name}</span>
                                    <span style={{
                                      fontSize: '9px', fontWeight: '700', padding: '1px 6px', borderRadius: '99px',
                                      background: role.bg, color: role.color, letterSpacing: '0.04em',
                                    }}>
                                      {role.label.toUpperCase()}
                                    </span>
                                    <span style={{ fontSize: '10px', color: 'var(--text-muted)', marginLeft: 'auto' }}>{formatRelative(comment.created_at)}</span>
                                  </div>
                                  <div style={{
                                    padding: '9px 12px', borderRadius: '10px',
                                    background: 'var(--surface-2)', border: '1px solid var(--border)',
                                    fontSize: '12px', color: 'var(--text-secondary)', lineHeight: '1.55',
                                  }}>
                                    {comment.content}
                                  </div>
                                </div>
                              </div>
                            );
                          })
                        )}
                        <div ref={commentEndRef} />
                      </div>

                      {/* Comment input */}
                      <div style={{ borderTop: '1px solid var(--border)', paddingTop: '12px' }}>
                        <div style={{ display: 'flex', gap: '8px', alignItems: 'flex-end' }}>
                          <div style={{ flex: 1 }}>
                            <textarea
                              value={commentText}
                              onChange={e => setCommentText(e.target.value)}
                              onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handlePostComment(); } }}
                              placeholder="Add a comment... (Enter to send)"
                              rows={2}
                              style={{
                                width: '100%', padding: '9px 12px', borderRadius: '9px',
                                border: '1.5px solid var(--border)', fontSize: '12px',
                                color: 'var(--text-primary)', background: 'var(--surface)',
                                outline: 'none', resize: 'none', fontFamily: 'inherit',
                                lineHeight: '1.5', boxSizing: 'border-box',
                                transition: 'border-color 0.15s',
                              }}
                              onFocus={e => { e.target.style.borderColor = T; }}
                              onBlur={e => { e.target.style.borderColor = 'var(--border)'; }}
                            />
                          </div>
                          <button
                            onClick={handlePostComment}
                            disabled={!commentText.trim() || postingComment}
                            style={{
                              width: '38px', height: '38px', borderRadius: '9px', border: 'none',
                              background: commentText.trim() ? `linear-gradient(135deg, ${T}, #0D9488)` : 'var(--surface-3)',
                              color: commentText.trim() ? 'white' : 'var(--text-muted)',
                              cursor: commentText.trim() ? 'pointer' : 'not-allowed',
                              display: 'flex', alignItems: 'center', justifyContent: 'center',
                              flexShrink: 0, transition: 'all 0.15s',
                              boxShadow: commentText.trim() ? '0 2px 8px rgba(15,118,110,0.3)' : 'none',
                            }}
                          >
                            {postingComment
                              ? <Loader2 size={14} style={{ animation: 'spin 0.7s linear infinite' }} />
                              : <Send size={14} />
                            }
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })()}
      </div>

      {/* ── Modal ────────────────────────────────────────────────────────────── */}
      {showModal && (
        <NewCaseModal
          onClose={() => setShowModal(false)}
          onSubmit={handleFormSubmit}
          loading={submitting}
        />
      )}
    </div>
  );
}
