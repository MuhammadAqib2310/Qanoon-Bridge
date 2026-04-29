'use client';

import { useState } from 'react';
import { Bot, Sparkles, Scale, AlertTriangle, CheckCircle, Clock, ChevronDown, ChevronUp, Loader2, X } from 'lucide-react';
import api from '@/services/api';

const T = '#0F766E';
const N = '#0F172A';

interface AIAnalysis {
  detectedCategory: string;
  priority: string;
  riskLevel: string;
  advice: string[];
  nextSteps: string[];
  timeline: { min: string; max: string; note: string };
  confidence: string;
  analyzedAt: string;
}

interface Props {
  caseId?: string;
  initialTitle?: string;
  initialDescription?: string;
  initialCategory?: string;
  onClose?: () => void;
}

const priorityColors: Record<string, string> = {
  critical: '#DC2626',
  high: '#EA580C',
  medium: '#CA8A04',
  low: '#16A34A',
};

const riskColors: Record<string, string> = {
  'Very High': '#DC2626',
  High: '#EA580C',
  Medium: '#CA8A04',
  Low: '#16A34A',
};

export default function AILegalAssistant({ caseId, initialTitle = '', initialDescription = '', initialCategory = '', onClose }: Props) {
  const [title, setTitle] = useState(initialTitle);
  const [description, setDescription] = useState(initialDescription);
  const [category, setCategory] = useState(initialCategory);
  const [analysis, setAnalysis] = useState<AIAnalysis | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showAdvice, setShowAdvice] = useState(true);
  const [showSteps, setShowSteps] = useState(true);

  const analyze = async () => {
    if (!title && !description && !caseId) {
      setError('Please enter case title or description');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await api.post('/ai/analyze-case', { title, description, category, caseId });
      if (res.data.success) {
        setAnalysis(res.data.analysis);
      } else {
        setError('Analysis failed. Please try again.');
      }
    } catch {
      setError('Could not connect to AI service.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      background: 'white',
      borderRadius: '16px',
      border: '1.5px solid #E2E8F0',
      boxShadow: '0 8px 32px rgba(15,23,42,0.12)',
      overflow: 'hidden',
      maxWidth: '600px',
      width: '100%',
    }}>
      {/* Header */}
      <div style={{
        background: `linear-gradient(135deg, ${N} 0%, #1E293B 100%)`,
        padding: '20px 24px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{
            width: '40px', height: '40px', borderRadius: '10px',
            background: 'rgba(15,118,110,0.3)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <Bot size={20} color={T} />
          </div>
          <div>
            <div style={{ color: 'white', fontWeight: '700', fontSize: '15px' }}>AI Legal Assistant</div>
            <div style={{ color: 'rgba(255,255,255,0.5)', fontSize: '12px' }}>Powered by QanoonBridge AI</div>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div style={{
            display: 'flex', alignItems: 'center', gap: '6px',
            background: 'rgba(15,118,110,0.2)', borderRadius: '99px',
            padding: '4px 10px',
          }}>
            <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#4ADE80', animation: 'pulse 2s infinite' }} />
            <span style={{ color: '#4ADE80', fontSize: '11px', fontWeight: '600' }}>AI Active</span>
          </div>
          {onClose && (
            <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(255,255,255,0.5)', padding: '4px' }}>
              <X size={18} />
            </button>
          )}
        </div>
      </div>

      <div style={{ padding: '24px' }}>
        {/* Input Form */}
        {!analysis && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div>
              <label style={{ fontSize: '13px', fontWeight: '600', color: N, display: 'block', marginBottom: '6px' }}>
                Case Title
              </label>
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Property dispute with neighbor"
                style={{
                  width: '100%', padding: '10px 14px', borderRadius: '8px',
                  border: '1.5px solid #E2E8F0', fontSize: '14px', color: N,
                  outline: 'none', boxSizing: 'border-box',
                }}
              />
            </div>
            <div>
              <label style={{ fontSize: '13px', fontWeight: '600', color: N, display: 'block', marginBottom: '6px' }}>
                Case Description
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe your legal issue in detail..."
                rows={4}
                style={{
                  width: '100%', padding: '10px 14px', borderRadius: '8px',
                  border: '1.5px solid #E2E8F0', fontSize: '14px', color: N,
                  outline: 'none', resize: 'vertical', boxSizing: 'border-box',
                }}
              />
            </div>
            {error && (
              <div style={{ color: '#DC2626', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <AlertTriangle size={14} /> {error}
              </div>
            )}
            <button
              onClick={analyze}
              disabled={loading}
              style={{
                background: `linear-gradient(135deg, ${T} 0%, #0D9488 100%)`,
                color: 'white', border: 'none', borderRadius: '10px',
                padding: '12px 24px', fontSize: '14px', fontWeight: '700',
                cursor: loading ? 'not-allowed' : 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
                opacity: loading ? 0.7 : 1,
              }}
            >
              {loading ? <Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} /> : <Sparkles size={16} />}
              {loading ? 'Analyzing...' : 'Analyze with AI'}
            </button>
          </div>
        )}

        {/* Analysis Results */}
        {analysis && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {/* Stats Row */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px' }}>
              {[
                { label: 'Category', value: analysis.detectedCategory, icon: Scale, color: T },
                { label: 'Priority', value: analysis.priority.toUpperCase(), icon: AlertTriangle, color: priorityColors[analysis.priority] || '#CA8A04' },
                { label: 'Risk Level', value: analysis.riskLevel, icon: CheckCircle, color: riskColors[analysis.riskLevel] || '#CA8A04' },
              ].map(({ label, value, icon: Icon, color }) => (
                <div key={label} style={{
                  background: '#F8FAFC', borderRadius: '10px', padding: '12px',
                  border: '1px solid #E2E8F0', textAlign: 'center',
                }}>
                  <Icon size={18} color={color} style={{ marginBottom: '6px' }} />
                  <div style={{ fontSize: '11px', color: '#64748B', marginBottom: '2px' }}>{label}</div>
                  <div style={{ fontSize: '13px', fontWeight: '700', color }}>{value}</div>
                </div>
              ))}
            </div>

            {/* Timeline */}
            <div style={{
              background: 'rgba(15,118,110,0.06)', borderRadius: '10px',
              padding: '14px', border: '1px solid rgba(15,118,110,0.15)',
              display: 'flex', alignItems: 'flex-start', gap: '10px',
            }}>
              <Clock size={16} color={T} style={{ marginTop: '2px', flexShrink: 0 }} />
              <div>
                <div style={{ fontSize: '12px', fontWeight: '700', color: T, marginBottom: '2px' }}>Estimated Timeline</div>
                <div style={{ fontSize: '13px', color: N }}>
                  {analysis.timeline.min} – {analysis.timeline.max}
                </div>
                <div style={{ fontSize: '11px', color: '#64748B', marginTop: '2px' }}>{analysis.timeline.note}</div>
              </div>
            </div>

            {/* Legal Advice */}
            <div style={{ border: '1px solid #E2E8F0', borderRadius: '10px', overflow: 'hidden' }}>
              <button
                onClick={() => setShowAdvice(!showAdvice)}
                style={{
                  width: '100%', padding: '12px 16px', background: '#F8FAFC',
                  border: 'none', cursor: 'pointer', display: 'flex',
                  alignItems: 'center', justifyContent: 'space-between',
                }}
              >
                <span style={{ fontSize: '13px', fontWeight: '700', color: N }}>⚖️ Legal Advice</span>
                {showAdvice ? <ChevronUp size={16} color="#64748B" /> : <ChevronDown size={16} color="#64748B" />}
              </button>
              {showAdvice && (
                <div style={{ padding: '12px 16px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {analysis.advice.map((item, i) => (
                    <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
                      <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: T, marginTop: '6px', flexShrink: 0 }} />
                      <span style={{ fontSize: '13px', color: '#374151' }}>{item}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Next Steps */}
            <div style={{ border: '1px solid #E2E8F0', borderRadius: '10px', overflow: 'hidden' }}>
              <button
                onClick={() => setShowSteps(!showSteps)}
                style={{
                  width: '100%', padding: '12px 16px', background: '#F8FAFC',
                  border: 'none', cursor: 'pointer', display: 'flex',
                  alignItems: 'center', justifyContent: 'space-between',
                }}
              >
                <span style={{ fontSize: '13px', fontWeight: '700', color: N }}>📋 Next Steps</span>
                {showSteps ? <ChevronUp size={16} color="#64748B" /> : <ChevronDown size={16} color="#64748B" />}
              </button>
              {showSteps && (
                <div style={{ padding: '12px 16px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {analysis.nextSteps.map((step, i) => (
                    <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
                      <div style={{
                        width: '20px', height: '20px', borderRadius: '50%',
                        background: `rgba(15,118,110,0.1)`, color: T,
                        fontSize: '11px', fontWeight: '700',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        flexShrink: 0,
                      }}>
                        {i + 1}
                      </div>
                      <span style={{ fontSize: '13px', color: '#374151' }}>{step}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Confidence + Reset */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ fontSize: '12px', color: '#64748B' }}>
                AI Confidence: <span style={{ fontWeight: '700', color: T }}>{analysis.confidence}</span>
              </div>
              <button
                onClick={() => setAnalysis(null)}
                style={{
                  fontSize: '12px', color: T, background: 'none', border: 'none',
                  cursor: 'pointer', fontWeight: '600', textDecoration: 'underline',
                }}
              >
                Analyze Another Case
              </button>
            </div>

            <div style={{ fontSize: '11px', color: '#94A3B8', textAlign: 'center', padding: '8px', background: '#F8FAFC', borderRadius: '8px' }}>
              ⚠️ AI analysis is for guidance only. Always consult a qualified lawyer for legal decisions.
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
