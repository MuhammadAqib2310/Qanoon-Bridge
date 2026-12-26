'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Mail, Lock, Eye, EyeOff, ArrowRight, Shield, Scale, CheckCircle, Loader2 } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { authService } from '@/services/api';

export default function LoginPage() {
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw]     = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors]     = useState<{ email?: string; password?: string }>({});
  const [mounted, setMounted]   = useState(false);

  useEffect(() => { setMounted(true); }, []);

  const validate = () => {
    const e: { email?: string; password?: string } = {};
    if (!email.trim())    e.email    = 'Email is required';
    if (!password.trim()) e.password = 'Password is required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    if (!validate()) return;
    setIsLoading(true);
    try {
      const res = await authService.login({ email: email.trim(), password });
      const { accessToken, refreshToken, user } = res.data;

      localStorage.setItem('accessToken', accessToken);
      localStorage.setItem('refreshToken', refreshToken);
      localStorage.setItem('user', JSON.stringify(user));

      toast.success(`Welcome back, ${user.full_name}!`);

      let dest = '/dashboard/citizen';
      if (user.role === 'super_admin') dest = '/dashboard/super-admin';
      else if (user.role === 'admin')  dest = '/dashboard/admin';
      else if (user.role === 'lawyer') dest = '/dashboard/lawyer';

      window.location.href = dest;
    } catch (err: any) {
      toast.error(err?.response?.data?.error || 'Invalid credentials. Please try again.');
      setIsLoading(false);
    }
  };

  const inputStyle = (hasError?: string) => ({
    width: '100%', height: '46px', paddingLeft: '40px', paddingRight: '14px',
    border: `1.5px solid ${hasError ? '#E11D48' : '#CBD5E1'}`,
    borderRadius: '11px', fontSize: '14px', color: '#0F172A',
    outline: 'none', boxSizing: 'border-box' as const, background: 'white',
    fontFamily: 'inherit', transition: 'border-color 0.15s, box-shadow 0.15s',
  });

  const Form = (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
      {/* Email */}
      <div>
        <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#0F172A', marginBottom: '7px' }}>
          Email address
        </label>
        <div style={{ position: 'relative' }}>
          <Mail size={15} style={{ position: 'absolute', left: '13px', top: '50%', transform: 'translateY(-50%)', color: '#94A3B8', pointerEvents: 'none' }} />
          <input
            type="email"
            value={email}
            onChange={e => { setEmail(e.target.value); setErrors(p => ({ ...p, email: undefined })); }}
            placeholder="name@example.com"
            autoComplete="email"
            style={inputStyle(errors.email)}
            onFocus={e => { e.currentTarget.style.borderColor = '#0F766E'; e.currentTarget.style.boxShadow = '0 0 0 3px rgba(15,118,110,0.14)'; }}
            onBlur={e => { e.currentTarget.style.borderColor = errors.email ? '#E11D48' : '#CBD5E1'; e.currentTarget.style.boxShadow = 'none'; }}
          />
        </div>
        {errors.email && <p style={{ fontSize: '12px', color: '#E11D48', margin: '5px 0 0' }}>{errors.email}</p>}
      </div>

      {/* Password */}
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '7px' }}>
          <label style={{ fontSize: '13px', fontWeight: '600', color: '#0F172A' }}>Password</label>
          <Link href="/forgot-password" style={{ fontSize: '12.5px', color: '#0F766E', fontWeight: '600', textDecoration: 'none' }}>
            Forgot password?
          </Link>
        </div>
        <div style={{ position: 'relative' }}>
          <Lock size={15} style={{ position: 'absolute', left: '13px', top: '50%', transform: 'translateY(-50%)', color: '#94A3B8', pointerEvents: 'none' }} />
          <input
            type={showPw ? 'text' : 'password'}
            value={password}
            onChange={e => { setPassword(e.target.value); setErrors(p => ({ ...p, password: undefined })); }}
            placeholder="••••••••"
            autoComplete="current-password"
            style={{ ...inputStyle(errors.password), paddingRight: '44px' }}
            onFocus={e => { e.currentTarget.style.borderColor = '#0F766E'; e.currentTarget.style.boxShadow = '0 0 0 3px rgba(15,118,110,0.14)'; }}
            onBlur={e => { e.currentTarget.style.borderColor = errors.password ? '#E11D48' : '#CBD5E1'; e.currentTarget.style.boxShadow = 'none'; }}
          />
          <button
            type="button"
            onClick={() => setShowPw(p => !p)}
            style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#94A3B8', padding: '4px' }}
          >
            {showPw ? <EyeOff size={15} /> : <Eye size={15} />}
          </button>
        </div>
        {errors.password && <p style={{ fontSize: '12px', color: '#E11D48', margin: '5px 0 0' }}>{errors.password}</p>}
      </div>

      {/* Submit */}
      <button
        type="submit"
        disabled={isLoading}
        style={{
          width: '100%', height: '48px', borderRadius: '12px',
          background: 'linear-gradient(135deg, #0F766E 0%, #0D9488 100%)',
          color: 'white', border: 'none', cursor: isLoading ? 'not-allowed' : 'pointer',
          fontSize: '15px', fontWeight: '700',
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
          boxShadow: '0 4px 16px rgba(15,118,110,0.40)',
          opacity: isLoading ? 0.8 : 1,
          fontFamily: 'inherit',
        }}
      >
        {isLoading
          ? <><Loader2 size={16} style={{ animation: 'spin 0.7s linear infinite' }} />Signing in...</>
          : <>Sign In <ArrowRight size={16} /></>
        }
      </button>

      <p style={{ textAlign: 'center', fontSize: '13.5px', color: '#475569', margin: 0 }}>
        Don&apos;t have an account?{' '}
        <Link href="/register" style={{ color: '#0F766E', fontWeight: '700' }}>Create account</Link>
      </p>

      {/* Quick Role Login — mounted check prevents hydration mismatch */}
      {mounted && (
      <div style={{ marginTop: '20px', padding: '14px 16px', background: '#f8fafc', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
        <p style={{ fontSize: '11px', fontWeight: '700', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.07em', margin: '0 0 10px' }}>
          Quick Login
        </p>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '7px' }}>
          {([
            { label: 'Super Admin', em: 'admin@qanoonbridge.com', pw: 'Admin@123456', color: '#7c3aed' },
            { label: 'Admin',       em: 'admin@test.com',         pw: 'Test@12345',   color: '#0F766E' },
            { label: 'Lawyer',      em: 'lawyer@test.com',        pw: 'Test@12345',   color: '#0369a1' },
            { label: 'Citizen',     em: 'citizen@test.com',       pw: 'Test@12345',   color: '#b45309' },
          ] as const).map(({ label, em, pw, color }) => (
            <button
              key={label}
              type="button"
              onClick={() => { setEmail(em); setPassword(pw); setErrors({}); }}
              style={{
                padding: '8px 10px', borderRadius: '8px',
                border: `1.5px solid ${color}33`,
                background: `${color}0d`, cursor: 'pointer',
                fontSize: '12px', fontWeight: '600', color,
                fontFamily: 'inherit', transition: 'all 0.15s',
                textAlign: 'left',
              }}
              onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = `${color}22`; }}
              onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = `${color}0d`; }}
            >
              {label}
              <span style={{ display: 'block', fontSize: '10px', fontWeight: '400', color: '#94a3b8', marginTop: '1px' }}>{em}</span>
            </button>
          ))}
        </div>
      </div>
      )}
    </form>
  );

  return (
    <div style={{ minHeight: '100vh', display: 'flex', fontFamily: 'var(--font-sans)' }}>

      {/* ── Left Brand Panel (desktop) ── */}
      <div className="login-brand" style={{
        width: '44%', flexShrink: 0,
        background: 'linear-gradient(160deg, #0A1628 0%, #0F2D1A 45%, #0F766E 100%)',
        display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
        padding: '40px 48px', position: 'relative', overflow: 'hidden',
      }}>
        <div style={{ position: 'absolute', inset: 0, backgroundImage: 'radial-gradient(circle at 80% 20%, rgba(15,118,110,0.25) 0%, transparent 55%), radial-gradient(circle at 10% 80%, rgba(212,175,55,0.10) 0%, transparent 50%)', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '1px', background: 'linear-gradient(90deg, transparent, rgba(212,175,55,0.4), transparent)' }} />

        <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: '10px', textDecoration: 'none', position: 'relative', zIndex: 1 }}>
          <div style={{ width: '36px', height: '36px', borderRadius: '9px', overflow: 'hidden', border: '2px solid rgba(255,255,255,0.25)', flexShrink: 0 }}>
            <img src="/QanoonBridge.jpeg" alt="Logo" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          </div>
          <span style={{ fontSize: '16px', fontWeight: '800', color: 'white', letterSpacing: '-0.03em' }}>QanoonBridge</span>
        </Link>

        <div style={{ position: 'relative', zIndex: 1 }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '7px', padding: '6px 14px', borderRadius: '99px', marginBottom: '28px', background: 'rgba(212,175,55,0.12)', border: '1px solid rgba(212,175,55,0.3)' }}>
            <Shield size={12} color="#D4AF37" />
            <span style={{ fontSize: '11px', fontWeight: '700', color: '#D4AF37', letterSpacing: '0.05em', textTransform: 'uppercase' }}>Secure Legal Portal</span>
          </div>
          <h2 style={{ fontSize: '36px', fontWeight: '800', color: 'white', margin: '0 0 16px', letterSpacing: '-0.03em', lineHeight: '1.15' }}>
            Pakistan&apos;s Legal<br />Platform
          </h2>
          <p style={{ fontSize: '15px', color: 'rgba(255,255,255,0.65)', margin: '0 0 36px', lineHeight: '1.65' }}>
            Access verified lawyers, submit cases, and track legal proceedings — all in one place.
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {[
              { icon: CheckCircle, text: 'Verified legal professionals' },
              { icon: Shield,      text: 'End-to-end data security' },
              { icon: Scale,       text: 'District-level jurisdiction matching' },
            ].map(({ icon: Icon, text }, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div style={{ width: '28px', height: '28px', borderRadius: '8px', background: 'rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <Icon size={14} color="rgba(255,255,255,0.85)" />
                </div>
                <span style={{ fontSize: '13.5px', color: 'rgba(255,255,255,0.75)' }}>{text}</span>
              </div>
            ))}
          </div>
        </div>

        <p style={{ fontSize: '12px', color: 'rgba(255,255,255,0.3)', margin: 0, position: 'relative', zIndex: 1 }}>© 2026 QanoonBridge Pakistan</p>
      </div>

      {/* ── Right Form Panel ── */}
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 24px', background: '#F8FAFC' }}>
        <div style={{ width: '100%', maxWidth: '400px' }}>
          {/* Back to Landing */}
          <div style={{ marginBottom: '24px' }}>
            <Link href="/" style={{
              display: 'inline-flex', alignItems: 'center', gap: '6px',
              fontSize: '13px', fontWeight: '500', color: '#64748b',
              textDecoration: 'none', padding: '6px 10px',
              borderRadius: '8px', border: '1px solid #e2e8f0',
              background: 'white', transition: 'all 0.15s',
            }}
              onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderColor = '#0F766E'; (e.currentTarget as HTMLElement).style.color = '#0F766E'; }}
              onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderColor = '#e2e8f0'; (e.currentTarget as HTMLElement).style.color = '#64748b'; }}
            >
              <ArrowRight size={14} style={{ transform: 'rotate(180deg)' }} />
              Back to Home
            </Link>
          </div>

          <div style={{ marginBottom: '32px' }}>
            <h1 style={{ fontSize: '26px', fontWeight: '800', color: '#0F172A', margin: '0 0 8px', letterSpacing: '-0.03em' }}>Welcome back</h1>
            <p style={{ fontSize: '14px', color: '#475569', margin: 0 }}>Sign in to your QanoonBridge account</p>
          </div>
          {Form}
        </div>
      </div>

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        @media (max-width: 768px) {
          .login-brand { display: none !important; }
        }
      `}</style>
    </div>
  );
}
