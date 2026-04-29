'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import Link from 'next/link';
import { Scale, Users, MapPin, Shield, FileText, CheckCircle, ArrowRight, Globe, Landmark, Activity, Zap, Star, Sun, Moon, Send, X } from 'lucide-react';
import { useTheme } from '@/components/ThemeProvider';

/* ── Premium Legal Brand Palette ──────────────────────────────
   Navy:   #0F172A   Teal:  #0F766E   Gold:  #D4AF37
   BG:     #F8FAFC   Border:#E2E8F0
──────────────────────────────────────────────────────────── */

const N = '#0F172A';      // deep navy
const T = '#0F766E';      // emerald teal
const G = '#D4AF37';      // gold
const BG = '#F8FAFC';     // soft white bg
const BR = '#E2E8F0';     // light gray border
const NL = '#1E293B';     // navy light

// ── useCounter hook ──────────────────────────────────────────
function useCounter(target: number, duration: number, active: boolean): number {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!active) return;
    let start: number | null = null;
    const step = (ts: number) => {
      if (!start) start = ts;
      const progress = Math.min((ts - start) / duration, 1);
      setCount(Math.floor(progress * target));
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [target, duration, active]);
  return count;
}

// ── useScrollReveal hook ─────────────────────────────────────
function useScrollReveal() {
  useEffect(() => {
    const style = document.createElement('style');
    style.id = 'scroll-reveal-style';
    style.textContent = `
      [data-reveal] { opacity: 0; transform: translateY(24px); transition: opacity 0.55s ease, transform 0.55s ease; }
      [data-reveal].visible { opacity: 1; transform: translateY(0); }
    `;
    if (!document.getElementById('scroll-reveal-style')) {
      document.head.appendChild(style);
    }
    const observer = new IntersectionObserver(
      (entries) => entries.forEach(e => {
        if (e.isIntersecting) {
          e.target.classList.add('visible');
          observer.unobserve(e.target);
        }
      }),
      { threshold: 0.12 }
    );
    const els = document.querySelectorAll('[data-reveal]');
    els.forEach(el => observer.observe(el));
    return () => { observer.disconnect(); };
  }, []);
}

// ── useTyping hook ───────────────────────────────────────────
function useTyping(words: string[], typingSpeed = 90, deletingSpeed = 55, pauseMs = 1600): string {
  const [displayed, setDisplayed] = useState('');
  const [wordIdx, setWordIdx] = useState(0);
  const [phase, setPhase] = useState<'typing' | 'pausing' | 'deleting'>('typing');
  useEffect(() => {
    const word = words[wordIdx];
    if (phase === 'typing') {
      if (displayed.length < word.length) {
        const t = setTimeout(() => setDisplayed(word.slice(0, displayed.length + 1)), typingSpeed);
        return () => clearTimeout(t);
      } else {
        const t = setTimeout(() => setPhase('pausing'), pauseMs);
        return () => clearTimeout(t);
      }
    }
    if (phase === 'pausing') {
      const t = setTimeout(() => setPhase('deleting'), 200);
      return () => clearTimeout(t);
    }
    if (phase === 'deleting') {
      if (displayed.length > 0) {
        const t = setTimeout(() => setDisplayed(displayed.slice(0, -1)), deletingSpeed);
        return () => clearTimeout(t);
      } else {
        setWordIdx((wordIdx + 1) % words.length);
        setPhase('typing');
      }
    }
  }, [displayed, phase, wordIdx, words, typingSpeed, deletingSpeed, pauseMs]);
  return displayed;
}

// ── Activity pool ────────────────────────────────────────────
const ACTIVITY_POOL = [
  { title: 'Case #4920 Assigned', sub: 'Lahore District Court', time: 'Just now', type: 'match' },
  { title: 'Lawyer Verified', sub: 'Karachi — Criminal Law', time: '2m ago', type: 'verify' },
  { title: 'Hearing Scheduled', sub: 'Case #4891 — Islamabad', time: '5m ago', type: 'update' },
  { title: 'Case #5102 Resolved', sub: 'Peshawar High Court', time: '8m ago', type: 'match' },
  { title: 'New Lawyer Joined', sub: 'Lahore — Family Law', time: '12m ago', type: 'verify' },
  { title: 'Case #4756 Filed', sub: 'Multan District Court', time: '15m ago', type: 'update' },
  { title: 'Jurisdiction Matched', sub: 'Rawalpindi — Civil Law', time: '20m ago', type: 'match' },
  { title: 'Lawyer Verified', sub: 'Quetta — Property Law', time: '25m ago', type: 'verify' },
];

// ── Chatbot response logic ───────────────────────────────────
function getResponse(input: string): string {
  const q = input.toLowerCase();
  if (/property|zameen|land|plot/.test(q))
    return '**Property Law in Pakistan**\n\nProperty disputes fall under the Transfer of Property Act 1882 and Land Revenue Act. Key steps:\n• Verify title deed (Fard) at PLRA\n• File suit in Civil Court for disputes\n• Mutation (Intiqal) required for ownership transfer\n\nWould you like help finding a property lawyer?';
  if (/fir|criminal|police|arrest|theft|murder/.test(q))
    return '**FIR & Criminal Law**\n\nTo file an FIR:\n1. Visit the nearest police station\n2. Provide written complaint\n3. Get FIR copy (your right under law)\n\nIf police refuse, you can approach the DSP or file a complaint in court under Section 22-A CrPC.\n\nNeed a criminal lawyer?';
  if (/family|divorce|khula|custody|marriage|nikah/.test(q))
    return '**Family Law Assistance**\n\nFamily matters in Pakistan are governed by MFLO 1961:\n• **Divorce**: Husband files Talaq, wife files Khula\n• **Custody**: Courts prioritize child welfare\n• **Maintenance**: Enforceable under Family Courts Act\n\nAll cases go to Family Court. Want me to connect you with a family lawyer?';
  if (/lawyer|find|hire|advocate|attorney/.test(q))
    return '**Finding a Lawyer on QanoonBridge**\n\nOur platform has **2,500+ verified advocates** across Pakistan:\n• Filter by district, specialization & language\n• View bar council registration\n• Read client reviews\n• Direct secure messaging\n\nGet Started → /register?role=citizen';
  if (/web|error|fix|cors|build|deploy|code|bug/.test(q))
    return '**Web Development Help**\n\nCommon fixes:\n• **CORS**: Add proper headers in your API or use a proxy\n• **Build errors**: Check Node version compatibility\n• **Deploy issues**: Verify env variables are set\n\nShare your error message and I can give more specific guidance!';
  return '**Welcome to QanoonBridge AI**\n\nI can help you with:\n• 🏛️ Legal questions (property, family, criminal)\n• 📋 Filing cases & finding lawyers\n• 🌐 Web development issues\n\nWhat do you need help with today?';
}

// ── Stat item with animated counter ─────────────────────────
function StatItem({ value, label, borderRight }: { value: string; label: string; index: number; borderRight: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setActive(true); obs.disconnect(); }
    }, { threshold: 0.3 });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);
  const numMatch = value.match(/^([\d,]+)/);
  const numPart = numMatch ? parseInt(numMatch[1].replace(/,/g, '')) : 0;
  const suffix = value.replace(/^[\d,]+/, '');
  const counted = useCounter(numPart, 1800, active);
  const display = numPart > 0 ? counted.toLocaleString() + suffix : value;
  return (
    <div ref={ref} data-reveal style={{ padding: '36px 24px', textAlign: 'center', borderRight: borderRight ? `1px solid ${BR}` : 'none' }} className="stat-item">
      <div style={{ fontSize: '34px', fontWeight: '800', letterSpacing: '-0.04em', fontFamily: 'var(--font-display)', background: `linear-gradient(135deg, ${N} 0%, ${T} 100%)`, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', marginBottom: '7px' }}>
        {display}
      </div>
      <div style={{ fontSize: '12.5px', color: '#64748b', fontWeight: '600', letterSpacing: '0.04em', textTransform: 'uppercase' }}>{label}</div>
    </div>
  );
}

// ── LandingChatbot component ─────────────────────────────────
interface ChatMsg { role: 'user' | 'bot'; text: string; }

function LandingChatbot() {
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<ChatMsg[]>([{
    role: 'bot',
    text: '**Welcome to QanoonBridge AI**\n\nI can help you with legal questions, finding lawyers, filing cases, or web development issues. How can I assist you today?'
  }]);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [msgs, typing]);

  const send = useCallback(() => {
    const q = input.trim();
    if (!q) return;
    setMsgs(m => [...m, { role: 'user', text: q }]);
    setInput('');
    setTyping(true);
    setTimeout(() => {
      setTyping(false);
      setMsgs(m => [...m, { role: 'bot', text: getResponse(q) }]);
    }, 900 + Math.random() * 600);
  }, [input]);

  const renderText = (text: string) => {
    const parts = text.split(/(\*\*[^*]+\*\*)/g);
    return parts.map((p, i) =>
      p.startsWith('**') && p.endsWith('**')
        ? <strong key={i}>{p.slice(2, -2)}</strong>
        : <span key={i}>{p}</span>
    );
  };

  const chips = ['Property Law', 'File a Case', 'Find Lawyer', 'FIR Help', 'Fix Web Error'];

  return (
    <>
      <style>{`
        @keyframes pulse-ring {
          0%, 100% { box-shadow: 0 0 0 0 rgba(15,118,110,0.5), 0 4px 20px rgba(15,118,110,0.45); }
          50% { box-shadow: 0 0 0 10px rgba(15,118,110,0), 0 4px 20px rgba(15,118,110,0.45); }
        }
        @keyframes bounce-dot {
          0%, 80%, 100% { transform: translateY(0); }
          40% { transform: translateY(-6px); }
        }
        .chat-dot:nth-child(1) { animation: bounce-dot 1.2s infinite 0s; }
        .chat-dot:nth-child(2) { animation: bounce-dot 1.2s infinite 0.2s; }
        .chat-dot:nth-child(3) { animation: bounce-dot 1.2s infinite 0.4s; }
        .chat-chip:hover { background: ${BR} !important; }
        .chat-input:focus { border-color: ${T} !important; }
      `}</style>

      {/* Floating button */}
      {!open && (
        <button
          onClick={() => setOpen(true)}
          aria-label="Open legal assistant chat"
          style={{
            position: 'fixed', bottom: '24px', right: '24px', zIndex: 9999,
            width: '56px', height: '56px', borderRadius: '50%',
            background: `linear-gradient(135deg, ${T} 0%, #0D9488 100%)`,
            border: 'none', cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: 'white',
            animation: 'pulse-ring 2.5s ease-in-out infinite',
          }}
        >
          <Scale size={24} />
        </button>
      )}

      {/* Chat panel */}
      {open && (
        <div style={{
          position: 'fixed', bottom: '24px', right: '24px', zIndex: 9999,
          width: '380px', height: '520px', borderRadius: '20px',
          overflow: 'hidden', display: 'flex', flexDirection: 'column',
          boxShadow: '0 24px 80px rgba(15,23,42,0.35)',
          border: `1px solid ${BR}`,
        }}>
          {/* Header */}
          <div style={{
            background: `linear-gradient(135deg, ${N} 0%, #1E293B 100%)`,
            padding: '16px 18px', display: 'flex', alignItems: 'center', gap: '12px', flexShrink: 0,
          }}>
            <div style={{
              width: '38px', height: '38px', borderRadius: '10px',
              background: `linear-gradient(135deg, ${T}, #0D9488)`,
              display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
            }}>
              <Scale size={18} color="white" />
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: '14px', fontWeight: '700', color: 'white', letterSpacing: '-0.02em' }}>QanoonBridge AI</div>
              <div style={{ fontSize: '11.5px', color: 'rgba(255,255,255,0.5)', display: 'flex', alignItems: 'center', gap: '5px' }}>
                <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#10b981', display: 'inline-block' }} />
                Legal &amp; Web Assistant • Online
              </div>
            </div>
            <button
              onClick={() => setOpen(false)}
              aria-label="Close chat"
              style={{
                background: 'rgba(255,255,255,0.08)', border: 'none', borderRadius: '8px',
                width: '30px', height: '30px', display: 'flex', alignItems: 'center',
                justifyContent: 'center', cursor: 'pointer', color: 'rgba(255,255,255,0.6)',
              }}
            >
              <X size={15} />
            </button>
          </div>

          {/* Messages */}
          <div style={{
            flex: 1, overflowY: 'auto', padding: '14px', background: BG,
            display: 'flex', flexDirection: 'column', gap: '10px',
          }}>
            {msgs.map((m, i) => (
              <div key={i} style={{ display: 'flex', justifyContent: m.role === 'user' ? 'flex-end' : 'flex-start' }}>
                <div style={{
                  maxWidth: '82%', padding: '10px 13px',
                  borderRadius: m.role === 'user' ? '14px 14px 4px 14px' : '14px 14px 14px 4px',
                  background: m.role === 'user' ? `linear-gradient(135deg, ${T}, #0D9488)` : 'white',
                  color: m.role === 'user' ? 'white' : N,
                  fontSize: '13px', lineHeight: '1.6',
                  boxShadow: '0 2px 8px rgba(15,23,42,0.08)',
                  border: m.role === 'bot' ? `1px solid ${BR}` : 'none',
                  whiteSpace: 'pre-wrap',
                }}>
                  {renderText(m.text)}
                </div>
              </div>
            ))}
            {typing && (
              <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
                <div style={{
                  padding: '12px 16px', borderRadius: '14px 14px 14px 4px',
                  background: 'white', border: `1px solid ${BR}`,
                  display: 'flex', gap: '4px', alignItems: 'center',
                }}>
                  {[0, 1, 2].map(i => (
                    <span key={i} className="chat-dot" style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#94a3b8', display: 'inline-block' }} />
                  ))}
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Quick chips */}
          <div style={{
            padding: '8px 14px', background: 'white', borderTop: `1px solid ${BR}`,
            display: 'flex', gap: '6px', overflowX: 'auto', flexShrink: 0,
          }}>
            {chips.map(c => (
              <button
                key={c}
                className="chat-chip"
                onClick={() => setInput(c)}
                style={{
                  flexShrink: 0, padding: '5px 11px', borderRadius: '99px',
                  border: `1px solid ${BR}`, background: BG,
                  fontSize: '11.5px', fontWeight: '600', color: N,
                  cursor: 'pointer', whiteSpace: 'nowrap', transition: 'background 0.15s',
                }}
              >{c}</button>
            ))}
          </div>

          {/* Input */}
          <div style={{
            padding: '10px 14px', background: 'white', borderTop: `1px solid ${BR}`,
            display: 'flex', gap: '8px', flexShrink: 0,
          }}>
            <input
              className="chat-input"
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && send()}
              placeholder="Ask a legal question..."
              style={{
                flex: 1, padding: '9px 13px', borderRadius: '10px',
                border: `1.5px solid ${BR}`, fontSize: '13px',
                outline: 'none', background: BG, color: N,
                transition: 'border-color 0.15s',
              }}
            />
            <button
              onClick={send}
              aria-label="Send message"
              style={{
                width: '38px', height: '38px', borderRadius: '10px',
                background: `linear-gradient(135deg, ${T}, #0D9488)`,
                border: 'none', cursor: 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: 'white', flexShrink: 0,
              }}
            >
              <Send size={15} />
            </button>
          </div>
        </div>
      )}
    </>
  );
}

export default function Home() {
  const { dark, toggle } = useTheme();

  // Scroll reveal
  useScrollReveal();

  // Typing effect for hero
  const typedWord = useTyping(['Accessible', 'Affordable', 'Transparent', 'For Everyone']);

  // Live activity ticker state
  const [tickerItems, setTickerItems] = useState(ACTIVITY_POOL.slice(0, 3));
  const [tickerIdx, setTickerIdx] = useState(3);
  const [tickerAnimate, setTickerAnimate] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setTickerAnimate(true);
      setTimeout(() => {
        setTickerItems(prev => {
          const next = ACTIVITY_POOL[tickerIdx % ACTIVITY_POOL.length];
          return [next, prev[0], prev[1]];
        });
        setTickerIdx(i => i + 1);
        setTickerAnimate(false);
      }, 350);
    }, 3000);
    return () => clearInterval(interval);
  }, [tickerIdx]);

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', fontFamily: 'var(--font-sans)', background: BG }}>

      {/* ── Navigation ── */}
      <nav style={{
        position: 'sticky', top: 0, zIndex: 50,
        background: 'rgba(248,250,252,0.92)',
        backdropFilter: 'blur(24px) saturate(180%)',
        borderBottom: `1px solid ${BR}`,
        boxShadow: '0 1px 0 rgba(15,23,42,0.06)',
      }}>
        <div style={{ maxWidth: '1160px', margin: '0 auto', padding: '0 28px', height: '68px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: '11px', textDecoration: 'none' }}>
            <div style={{
              width: '38px', height: '38px', borderRadius: '10px', overflow: 'hidden',
              border: `2px solid ${T}`, flexShrink: 0,
              boxShadow: `0 0 0 3px rgba(15,118,110,0.12)`,
            }}>
              <img src="/QanoonBridge.jpeg" alt="Logo" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            </div>
            <span style={{ fontSize: '17px', fontWeight: '800', color: N, letterSpacing: '-0.03em', fontFamily: 'var(--font-display)' }}>
              QanoonBridge
            </span>
          </Link>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Link href="/login" className="nav-sign-in" style={{
              fontSize: '13.5px', fontWeight: '600', color: N,
              padding: '9px 20px', borderRadius: '9px',
              border: `1.5px solid ${BR}`, background: 'white',
              boxShadow: '0 1px 4px rgba(15,23,42,0.08)',
              transition: 'all 0.18s',
            }}>
              Sign In
            </Link>
            <button
              onClick={toggle}
              style={{
                width: '36px', height: '36px', borderRadius: '9px',
                border: `1.5px solid ${BR}`, background: 'white',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                cursor: 'pointer', color: N, flexShrink: 0,
                boxShadow: '0 1px 4px rgba(15,23,42,0.08)',
              }}
              title={dark ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {dark ? <Sun size={16} /> : <Moon size={16} />}
            </button>
            <Link href="/register" className="nav-get-started" style={{
              fontSize: '13.5px', fontWeight: '700', color: 'white',
              padding: '9px 20px', borderRadius: '9px',
              background: `linear-gradient(135deg, ${T} 0%, #0D9488 100%)`,
              boxShadow: `0 3px 12px rgba(15,118,110,0.35)`,
              transition: 'all 0.18s',
            }}>
              Get Started
            </Link>
          </div>
        </div>
      </nav>

      {/* ── Hero ── */}
      <section style={{ padding: '88px 28px 80px', position: 'relative', overflow: 'hidden',
        background: `linear-gradient(160deg, ${N} 0%, ${NL} 55%, #1a3a4a 100%)`,
      }}>
        {/* Decorative mesh */}
        <div style={{ position: 'absolute', inset: 0, backgroundImage: `radial-gradient(circle at 70% 20%, rgba(15,118,110,0.18) 0%, transparent 55%), radial-gradient(circle at 10% 80%, rgba(212,175,55,0.10) 0%, transparent 50%)`, pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '1px', background: `linear-gradient(90deg, transparent, rgba(212,175,55,0.4), transparent)` }} />

        <div style={{ maxWidth: '1160px', margin: '0 auto', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '64px', alignItems: 'center', position: 'relative', zIndex: 1 }} className="hero-grid">

          {/* Left */}
          <div className="animate-fade-in-up">
            {/* Badge */}
            <div style={{
              display: 'inline-flex', alignItems: 'center', gap: '8px',
              padding: '7px 16px', borderRadius: '99px', marginBottom: '32px',
              background: 'rgba(212,175,55,0.12)',
              border: `1px solid rgba(212,175,55,0.3)`,
            }}>
              <Shield size={13} color={G} />
              <span style={{ fontSize: '11.5px', fontWeight: '700', color: G, letterSpacing: '0.06em', textTransform: 'uppercase' }}>
                Pakistan&apos;s Premier Legal Platform
              </span>
            </div>

            <h1 style={{
              fontSize: '58px', fontWeight: '800', lineHeight: '1.07',
              letterSpacing: '-0.04em', margin: '0 0 24px',
              fontFamily: 'var(--font-display)', color: 'white',
            }} className="hero-title">
              Justice,{' '}
              <span style={{
                background: `linear-gradient(135deg, ${G} 0%, #F0D060 60%, ${G} 100%)`,
                WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
              }}>
                <span>{typedWord}</span>
                <span style={{ display: 'inline-block', width: '2px', height: '0.85em', background: G, marginLeft: '2px', verticalAlign: 'middle', animation: 'blink-cursor 0.8s step-end infinite' }} />
              </span>
            </h1>

            <p style={{ fontSize: '17px', color: 'rgba(255,255,255,0.68)', lineHeight: '1.72', margin: '0 0 40px', maxWidth: '500px', letterSpacing: '-0.01em' }} className="hero-copy">
              Connect with verified lawyers, submit cases, and track legal proceedings — all in one secure platform built for Pakistan.
            </p>

            <div style={{ display: 'flex', gap: '14px', flexWrap: 'wrap' }} className="hero-cta">
              <Link href="/register?role=citizen" style={{
                display: 'inline-flex', alignItems: 'center', gap: '9px',
                padding: '14px 28px', borderRadius: '11px', fontSize: '14.5px', fontWeight: '700',
                color: N, background: `linear-gradient(135deg, ${G} 0%, #E8C84A 100%)`,
                boxShadow: `0 6px 20px rgba(212,175,55,0.40)`,
                letterSpacing: '-0.01em', transition: 'all 0.2s',
              }}>
                <FileText size={16} />
                Submit a Case
                <ArrowRight size={16} />
              </Link>
              <Link href="/register?role=lawyer" style={{
                display: 'inline-flex', alignItems: 'center', gap: '9px',
                padding: '14px 28px', borderRadius: '11px', fontSize: '14.5px', fontWeight: '600',
                color: 'white', background: 'rgba(255,255,255,0.08)',
                border: '1.5px solid rgba(255,255,255,0.18)',
                letterSpacing: '-0.01em', transition: 'all 0.2s',
                backdropFilter: 'blur(8px)',
              }}>
                <Scale size={16} />
                Join as Lawyer
              </Link>
            </div>

            {/* Trust row */}
            <div style={{ display: 'flex', gap: '28px', marginTop: '44px', paddingTop: '32px', borderTop: '1px solid rgba(255,255,255,0.1)', flexWrap: 'wrap' }} className="trust-row">
              {[
                { icon: CheckCircle, text: 'Verified Advocates' },
                { icon: Shield, text: 'Secure & Private' },
                { icon: Globe, text: 'National Coverage' },
              ].map(({ icon: Icon, text }, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Icon size={15} color={T} />
                  <span style={{ fontSize: '13px', fontWeight: '600', color: 'rgba(255,255,255,0.65)', letterSpacing: '-0.01em' }}>{text}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Right — Luxury Activity Card */}
          <div className="animate-fade-in-up delay-200" style={{ position: 'relative' }}>
            <div style={{
              background: 'rgba(255,255,255,0.05)',
              backdropFilter: 'blur(24px)',
              borderRadius: '22px', padding: '28px',
              border: '1px solid rgba(255,255,255,0.12)',
              boxShadow: '0 32px 80px rgba(0,0,0,0.35), inset 0 1px 0 rgba(255,255,255,0.1)',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '22px' }}>
                <div>
                  <h3 style={{ fontSize: '15px', fontWeight: '700', color: 'white', margin: '0 0 3px', letterSpacing: '-0.02em' }}>Live Activity</h3>
                  <p style={{ fontSize: '12px', color: 'rgba(255,255,255,0.45)', margin: 0 }}>Real-time platform updates</p>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '7px', padding: '5px 12px', borderRadius: '99px', background: 'rgba(16,185,129,0.15)', border: '1px solid rgba(16,185,129,0.25)' }}>
                  <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#10b981', display: 'inline-block', boxShadow: '0 0 6px #10b981' }} />
                  <span style={{ fontSize: '11.5px', color: '#34d399', fontWeight: '600' }}>Live</span>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', overflow: 'hidden' }}>
                {tickerItems.map((item, i) => (
                  <div key={`${item.title}-${i}`} style={{
                    display: 'flex', alignItems: 'center', gap: '14px',
                    padding: '14px 16px', borderRadius: '13px',
                    background: 'rgba(255,255,255,0.06)',
                    border: '1px solid rgba(255,255,255,0.08)',
                    transition: 'opacity 0.35s ease, transform 0.35s ease',
                    opacity: tickerAnimate && i === 0 ? 0 : 1,
                    transform: tickerAnimate && i === 0 ? 'translateY(-12px)' : 'translateY(0)',
                  }}>
                    <div style={{
                      width: '40px', height: '40px', borderRadius: '11px', flexShrink: 0,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      background: item.type === 'match' ? `rgba(15,118,110,0.25)` : item.type === 'verify' ? 'rgba(212,175,55,0.2)' : 'rgba(99,102,241,0.2)',
                      border: item.type === 'match' ? `1px solid rgba(15,118,110,0.35)` : item.type === 'verify' ? '1px solid rgba(212,175,55,0.3)' : '1px solid rgba(99,102,241,0.3)',
                    }}>
                      {item.type === 'match' ? <MapPin size={17} color={T} /> : item.type === 'verify' ? <Shield size={17} color={G} /> : <Zap size={17} color="#818cf8" />}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p style={{ margin: '0 0 3px', fontSize: '13.5px', fontWeight: '600', color: 'rgba(255,255,255,0.9)', letterSpacing: '-0.01em' }}>{item.title}</p>
                      <p style={{ margin: 0, fontSize: '12px', color: 'rgba(255,255,255,0.45)' }}>{item.sub}</p>
                    </div>
                    <span style={{ fontSize: '11px', color: 'rgba(255,255,255,0.35)', flexShrink: 0 }}>{item.time}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Floating badge */}
            <div style={{
              position: 'absolute', bottom: '-20px', left: '-32px',
              background: 'white', borderRadius: '16px', padding: '16px 20px',
              display: 'flex', alignItems: 'center', gap: '14px',
              border: `1px solid ${BR}`,
              boxShadow: '0 12px 40px rgba(15,23,42,0.18)',
            }} className="floating-badge">
              <div style={{ width: '44px', height: '44px', borderRadius: '50%', background: `rgba(15,118,110,0.1)`, display: 'flex', alignItems: 'center', justifyContent: 'center', border: `1px solid rgba(15,118,110,0.2)` }}>
                <Landmark size={22} color={T} />
              </div>
              <div>
                <p style={{ fontSize: '11px', color: '#94a3b8', margin: '0 0 3px', fontWeight: '500' }}>Jurisdiction Match</p>
                <p style={{ fontSize: '16px', fontWeight: '800', color: N, margin: 0, letterSpacing: '-0.03em' }}>99.8% Accuracy</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Stats Bar ── */}
      <section style={{ background: 'white', borderTop: `1px solid ${BR}`, borderBottom: `1px solid ${BR}`, padding: '0 28px' }}>
        <div style={{ maxWidth: '1160px', margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)' }} className="stats-grid">
          {[
            { value: '15,000+', label: 'Active Cases' },
            { value: '2,500+', label: 'Verified Lawyers' },
            { value: '140+', label: 'Districts Served' },
            { value: '99.9%', label: 'Platform Uptime' },
          ].map((stat, i) => (
            <StatItem key={i} value={stat.value} label={stat.label} index={i} borderRight={i < 3} />
          ))}
        </div>
      </section>

      {/* ── Features ── */}
      <section style={{ padding: '100px 28px', background: BG }}>
        <div style={{ maxWidth: '1160px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '60px' }}>
            <div style={{
              display: 'inline-flex', alignItems: 'center', gap: '7px',
              padding: '6px 16px', borderRadius: '99px', marginBottom: '18px',
              background: `rgba(15,118,110,0.08)`, border: `1px solid rgba(15,118,110,0.2)`,
            }}>
              <Star size={12} color={T} />
              <span style={{ fontSize: '11.5px', fontWeight: '700', color: T, letterSpacing: '0.06em', textTransform: 'uppercase' }}>Core Features</span>
            </div>
            <h2 style={{ fontSize: '38px', fontWeight: '800', color: N, margin: '0 0 16px', letterSpacing: '-0.03em', fontFamily: 'var(--font-display)' }}>
              Built for Pakistan&apos;s Legal System
            </h2>
            <p style={{ fontSize: '16px', color: '#475569', margin: '0 auto', maxWidth: '520px', lineHeight: '1.68', letterSpacing: '-0.01em' }}>
              Precision tools for citizens, lawyers, and administrators — all under one roof.
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '22px' }} className="features-grid">
            {[
              {
                icon: Scale, title: 'Case Lifecycle Tracking',
                description: 'From submission to resolution — full visibility with immutable audit trails and real-time status updates.',
                accent: T, bg: `rgba(15,118,110,0.06)`, border: `rgba(15,118,110,0.15)`,
              },
              {
                icon: MapPin, title: 'Geospatial Routing',
                description: 'Automated jurisdiction detection connects citizens with the right lawyers in their district.',
                accent: G, bg: `rgba(212,175,55,0.07)`, border: `rgba(212,175,55,0.2)`,
              },
              {
                icon: Users, title: 'Identity Verification',
                description: 'Multi-step bar license validation ensures only qualified advocates join the platform.',
                accent: '#6366f1', bg: 'rgba(99,102,241,0.06)', border: 'rgba(99,102,241,0.15)',
              },
            ].map(({ icon: Icon, title, description, accent, bg, border }) => (
              <div key={title} data-reveal style={{
                background: 'white', borderRadius: '18px', padding: '34px',
                border: `1px solid ${BR}`,
                boxShadow: '0 2px 12px rgba(15,23,42,0.05)',
                transition: 'transform 0.22s, box-shadow 0.22s, opacity 0.55s ease',
                cursor: 'default',
              }}
                onMouseEnter={e => { (e.currentTarget as HTMLElement).style.transform = 'translateY(-4px)'; (e.currentTarget as HTMLElement).style.boxShadow = `0 16px 40px rgba(15,23,42,0.10)`; }}
                onMouseLeave={e => { (e.currentTarget as HTMLElement).style.transform = 'translateY(0)'; (e.currentTarget as HTMLElement).style.boxShadow = '0 2px 12px rgba(15,23,42,0.05)'; }}
              >
                <div style={{
                  width: '54px', height: '54px', borderRadius: '15px',
                  background: bg, border: `1px solid ${border}`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '22px',
                }}>
                  <Icon size={23} color={accent} />
                </div>
                <h3 style={{ fontSize: '17px', fontWeight: '700', color: N, margin: '0 0 11px', letterSpacing: '-0.02em' }}>{title}</h3>
                <p style={{ fontSize: '14px', color: '#475569', margin: 0, lineHeight: '1.68', letterSpacing: '-0.005em' }}>{description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section style={{ padding: '88px 28px', background: 'white' }}>
        <div style={{ maxWidth: '1160px', margin: '0 auto' }}>
          <div data-reveal style={{
            background: `linear-gradient(135deg, ${N} 0%, #1E293B 50%, #0F3460 100%)`,
            borderRadius: '24px', padding: '72px 64px',
            display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center',
            position: 'relative', overflow: 'hidden',
            boxShadow: `0 28px 72px rgba(15,23,42,0.35)`,
          }} className="cta-panel">
            <div style={{ position: 'absolute', inset: 0, backgroundImage: `radial-gradient(circle at 80% 20%, rgba(15,118,110,0.2) 0%, transparent 50%), radial-gradient(circle at 10% 80%, rgba(212,175,55,0.12) 0%, transparent 50%)`, pointerEvents: 'none' }} />
            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '1px', background: `linear-gradient(90deg, transparent, rgba(212,175,55,0.5), transparent)` }} />

            <div style={{
              display: 'inline-flex', alignItems: 'center', gap: '8px',
              padding: '7px 16px', borderRadius: '99px', marginBottom: '26px',
              background: 'rgba(212,175,55,0.12)', border: `1px solid rgba(212,175,55,0.3)`,
              position: 'relative', zIndex: 1,
            }}>
              <Activity size={13} color={G} />
              <span style={{ fontSize: '11.5px', fontWeight: '700', color: G, letterSpacing: '0.06em', textTransform: 'uppercase' }}>
                Now Available Nationwide
              </span>
            </div>

            <h2 style={{
              fontSize: '44px', fontWeight: '800', color: 'white',
              margin: '0 0 20px', letterSpacing: '-0.03em',
              fontFamily: 'var(--font-display)', position: 'relative', zIndex: 1,
            }} className="cta-title">
              Ready to Access Justice?
            </h2>
            <p style={{
              fontSize: '17px', color: 'rgba(255,255,255,0.65)',
              margin: '0 0 44px', maxWidth: '560px', lineHeight: '1.7',
              position: 'relative', zIndex: 1, letterSpacing: '-0.01em',
            }} className="cta-copy">
              Pakistan&apos;s first district-specific lawyer matching platform. Province-level jurisdictions and real-time judicial analysis.
            </p>
            <div style={{ display: 'flex', gap: '14px', position: 'relative', zIndex: 1 }} className="cta-buttons">
              <Link href="/register?role=citizen" style={{
                display: 'inline-flex', alignItems: 'center', gap: '10px',
                padding: '15px 32px', background: `linear-gradient(135deg, ${G} 0%, #E8C84A 100%)`,
                borderRadius: '12px', fontSize: '15px', fontWeight: '700', color: N,
                boxShadow: `0 8px 28px rgba(212,175,55,0.40)`,
                letterSpacing: '-0.01em',
              }}>
                <FileText size={18} />
                File a Case Now
              </Link>
              <Link href="/login" style={{
                display: 'inline-flex', alignItems: 'center', gap: '10px',
                padding: '15px 32px', background: 'rgba(255,255,255,0.08)',
                borderRadius: '12px', fontSize: '15px', fontWeight: '600', color: 'white',
                border: '1.5px solid rgba(255,255,255,0.18)',
                backdropFilter: 'blur(8px)',
                letterSpacing: '-0.01em',
              }}>
                Sign In Portal
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer style={{ background: N, padding: '64px 28px 0' }}>
        <div style={{ maxWidth: '1160px', margin: '0 auto' }}>

          {/* Top divider line */}
          <div style={{ height: '1px', background: 'linear-gradient(90deg, transparent, rgba(212,175,55,0.4), transparent)', marginBottom: '56px' }} />

          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr', gap: '48px', marginBottom: '56px' }} className="footer-grid">

            {/* Brand col */}
            <div className="footer-col">
              <div style={{ display: 'flex', alignItems: 'center', gap: '11px', marginBottom: '20px' }}>
                <div style={{ width: '36px', height: '36px', borderRadius: '9px', overflow: 'hidden', border: `2px solid ${T}`, flexShrink: 0, boxShadow: `0 0 0 3px rgba(15,118,110,0.2)` }}>
                  <img src="/QanoonBridge.jpeg" alt="Logo" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </div>
                <span style={{ fontSize: '17px', fontWeight: '800', color: 'white', letterSpacing: '-0.03em', fontFamily: 'var(--font-display)' }}>QanoonBridge</span>
              </div>
              <p style={{ fontSize: '13.5px', color: 'rgba(255,255,255,0.45)', maxWidth: '260px', lineHeight: '1.75', margin: '0 0 28px' }}>
                The official digital gateway for legal empowerment in Pakistan. Bridging citizens and the legal system.
              </p>
              {/* Social / status pill */}
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '7px', padding: '6px 14px', borderRadius: '99px', background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.2)' }}>
                <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#10b981', display: 'inline-block', boxShadow: '0 0 6px rgba(16,185,129,0.7)' }} />
                <span style={{ fontSize: '11.5px', color: '#34d399', fontWeight: '600' }}>All Systems Operational</span>
              </div>
            </div>

            {/* Link cols */}
            {[
              { heading: 'Platform', links: [{ label: 'Sign In', href: '/login' }, { label: 'Register', href: '/register' }, { label: 'Cases', href: '/' }, { label: 'Lawyers', href: '/' }] },
              { heading: 'Company', links: [{ label: 'About', href: '/' }, { label: 'Contact', href: '/contact' }, { label: 'Careers', href: '/' }, { label: 'Press', href: '/' }] },
              { heading: 'Legal', links: [{ label: 'Privacy Policy', href: '/privacy-policy' }, { label: 'Terms', href: '/' }, { label: 'Copyright', href: '/copyright' }] },
            ].map(({ heading, links }) => (
              <div key={heading} className="footer-col">
                <h4 style={{ fontSize: '10.5px', fontWeight: '700', color: G, textTransform: 'uppercase', letterSpacing: '0.12em', margin: '0 0 16px' }}>{heading}</h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '13px' }} className="footer-links">
                  {links.map(({ label, href }) => (
                    <Link key={label} href={href}
                      style={{ fontSize: '13.5px', color: 'rgba(255,255,255,0.45)', letterSpacing: '-0.005em', transition: 'color 0.15s' }}
                      onMouseEnter={e => (e.currentTarget.style.color = 'rgba(255,255,255,0.9)')}
                      onMouseLeave={e => (e.currentTarget.style.color = 'rgba(255,255,255,0.45)')}
                    >{label}</Link>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Bottom bar */}
          <div style={{ borderTop: '1px solid rgba(255,255,255,0.07)', padding: '24px 0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }} className="footer-bottom">
            <span style={{ fontSize: '12.5px', color: 'rgba(255,255,255,0.25)' }}>© 2026 QanoonBridge Pakistan. All Rights Reserved.</span>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '7px', padding: '5px 12px', borderRadius: '99px', background: 'rgba(212,175,55,0.08)', border: '1px solid rgba(212,175,55,0.2)' }}>
              <Shield size={11} color={G} />
              <span style={{ fontSize: '11.5px', color: G, fontWeight: '600' }}>Secure Legal Platform</span>
            </div>
          </div>
        </div>
      </footer>

      <style jsx>{`
        /* ── Tablet ── */
        @media (max-width: 1024px) {
          .hero-grid       { grid-template-columns: 1fr !important; gap: 36px !important; }
          .stats-grid      { grid-template-columns: repeat(2, 1fr) !important; }
          .features-grid   { grid-template-columns: 1fr 1fr !important; gap: 16px !important; }
          .footer-grid     { grid-template-columns: 1fr 1fr !important; gap: 32px !important; }
          .stat-item       { border-right: none !important; border-bottom: 1px solid #E2E8F0; }
        }

        /* ── Mobile ── */
        @media (max-width: 768px) {
          /* Nav — small buttons */
          nav > div        { padding: 0 14px !important; height: 58px !important; }
          .nav-contact     { display: none !important; }
          .nav-sign-in     { 
            padding: 6px 12px !important; 
            font-size: 12px !important; 
            border-radius: 7px !important;
          }
          .nav-get-started { 
            padding: 6px 12px !important; 
            font-size: 12px !important; 
            border-radius: 7px !important;
          }

          /* Hero */
          section:nth-child(2) { padding: 48px 16px 40px !important; }
          .hero-title      { font-size: 34px !important; line-height: 1.1 !important; }
          .hero-copy       { font-size: 14.5px !important; margin-bottom: 24px !important; }
          .hero-cta        { flex-direction: column !important; align-items: flex-start !important; gap: 10px !important; }
          .hero-cta a      { width: auto !important; }
          .trust-row       { gap: 12px !important; flex-wrap: wrap !important; margin-top: 28px !important; padding-top: 20px !important; }
          .floating-badge  { display: none !important; }

          /* Stats */
          .stats-grid      { grid-template-columns: 1fr 1fr !important; }
          .stat-item       { padding: 20px 14px !important; }

          /* Features */
          .features-grid   { grid-template-columns: 1fr !important; gap: 14px !important; }

          /* CTA */
          .cta-panel       { padding: 32px 18px !important; border-radius: 16px !important; }
          .cta-title       { font-size: 24px !important; line-height: 1.2 !important; }
          .cta-copy        { font-size: 14px !important; margin-bottom: 24px !important; }
          .cta-buttons     { flex-direction: column !important; align-items: flex-start !important; gap: 10px !important; }
          .cta-buttons a   { font-size: 14px !important; padding: 12px 22px !important; }

          /* Footer */
          .footer-grid     { grid-template-columns: 1fr !important; gap: 0 !important; }
          .footer-col      { padding: 20px 0 !important; border-bottom: 1px solid rgba(255,255,255,0.07) !important; }
          .footer-col:last-child { border-bottom: none !important; }
          .footer-links    { flex-direction: row !important; flex-wrap: wrap !important; gap: 10px 20px !important; }
          .footer-bottom   { flex-direction: column !important; gap: 12px !important; align-items: flex-start !important; }
          footer           { padding: 40px 20px 0 !important; }
        }

        /* ── Small Mobile ── */
        @media (max-width: 480px) {
          nav > div        { padding: 0 12px !important; }
          .nav-sign-in     { padding: 5px 10px !important; font-size: 11.5px !important; }
          .nav-get-started { padding: 5px 10px !important; font-size: 11.5px !important; }
          .hero-title      { font-size: 28px !important; }
          .stats-grid      { grid-template-columns: 1fr 1fr !important; }
          section:nth-child(2) { padding: 40px 12px 32px !important; }
          .cta-panel       { padding: 28px 14px !important; }
          .cta-title       { font-size: 22px !important; }
        }

        /* ── Typing cursor ── */
        @keyframes blink-cursor {
          0%, 100% { opacity: 1; }
          50% { opacity: 0; }
        }
      `}</style>

      <LandingChatbot />
    </div>
  );
}
