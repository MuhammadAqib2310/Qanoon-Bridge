'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Mail, Lock, Eye, EyeOff, ArrowRight, Shield, Scale, CheckCircle } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { authService } from '@/services/api';

const loginSchema = z.object({
  email: z.string().min(1, 'Email is required'),
  password: z.string().min(1, 'Password is required'),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginFormValues) => {
    setIsLoading(true);
    try {
      const response = await authService.login(data);
      localStorage.setItem('accessToken', response.data.accessToken);
      localStorage.setItem('refreshToken', response.data.refreshToken);
      localStorage.setItem('user', JSON.stringify(response.data.user));
      toast.success('Signed in successfully');
      const role = response.data.user.role;
      if (role === 'super_admin') router.push('/dashboard/super-admin');
      else if (role === 'admin') router.push('/dashboard/admin');
      else if (role === 'lawyer') router.push('/dashboard/lawyer');
      else router.push('/dashboard/citizen');
    } catch (error: unknown) {
      const e = error as { response?: { data?: { error?: string } } };
      toast.error(e?.response?.data?.error || 'Invalid credentials. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', fontFamily: 'var(--font-sans)' }}>

      {/* ── Left Panel (Brand) ── */}
      <div style={{
        width: '44%', flexShrink: 0,
        background: 'linear-gradient(160deg, #002E14 0%, #014D22 55%, #016B30 100%)',
        display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
        padding: '40px 48px', position: 'relative', overflow: 'hidden',
      }} className="login-brand-panel">
        {/* Decorative blobs */}
        <div style={{ position: 'absolute', top: '-100px', right: '-100px', width: '400px', height: '400px', background: 'radial-gradient(circle, rgba(255,255,255,0.06) 0%, transparent 70%)', borderRadius: '50%', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', bottom: '-80px', left: '-80px', width: '320px', height: '320px', background: 'radial-gradient(circle, rgba(184,146,42,0.12) 0%, transparent 70%)', borderRadius: '50%', pointerEvents: 'none' }} />

        {/* Logo */}
        <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: '10px', textDecoration: 'none', position: 'relative', zIndex: 1 }}>
          <div style={{ width: '36px', height: '36px', borderRadius: '9px', overflow: 'hidden', border: '2px solid rgba(255,255,255,0.3)', flexShrink: 0 }}>
            <img src="/QanoonBridge.jpeg" alt="Logo" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          </div>
          <span style={{ fontSize: '16px', fontWeight: '800', color: 'white', letterSpacing: '-0.03em', fontFamily: 'var(--font-display)' }}>QanoonBridge</span>
        </Link>

        {/* Center content */}
        <div style={{ position: 'relative', zIndex: 1 }}>
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: '7px',
            padding: '6px 14px', borderRadius: '99px', marginBottom: '28px',
            background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.15)',
          }}>
            <Shield size={12} color="rgba(255,255,255,0.8)" />
            <span style={{ fontSize: '11px', fontWeight: '700', color: 'rgba(255,255,255,0.8)', letterSpacing: '0.05em', textTransform: 'uppercase' }}>
              Secure Legal Portal
            </span>
          </div>

          <h2 style={{
            fontSize: '36px', fontWeight: '800', color: 'white',
            margin: '0 0 16px', letterSpacing: '-0.03em', lineHeight: '1.15',
            fontFamily: 'var(--font-display)',
          }}>
            Pakistan&apos;s Legal<br />Platform
          </h2>
          <p style={{ fontSize: '15px', color: 'rgba(255,255,255,0.65)', margin: '0 0 36px', lineHeight: '1.65', letterSpacing: '-0.01em' }}>
            Access verified lawyers, submit cases, and track legal proceedings — all in one place.
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {[
              { icon: CheckCircle, text: 'Verified legal professionals' },
              { icon: Shield, text: 'End-to-end data security' },
              { icon: Scale, text: 'District-level jurisdiction matching' },
            ].map(({ icon: Icon, text }, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div style={{ width: '28px', height: '28px', borderRadius: '8px', background: 'rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <Icon size={14} color="rgba(255,255,255,0.85)" />
                </div>
                <span style={{ fontSize: '13.5px', color: 'rgba(255,255,255,0.75)', letterSpacing: '-0.01em' }}>{text}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom */}
        <p style={{ fontSize: '12px', color: 'rgba(255,255,255,0.35)', margin: 0, position: 'relative', zIndex: 1 }}>
          © 2026 QanoonBridge Pakistan
        </p>
      </div>

      {/* ── Right Panel (Form) ── */}
      <div style={{
        flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: '40px 24px', background: '#FAFBFA',
      }}>
        <div style={{ width: '100%', maxWidth: '400px' }}>

          <div style={{ marginBottom: '32px' }}>
            <h1 style={{
              fontSize: '26px', fontWeight: '800', color: 'var(--text-primary)',
              margin: '0 0 8px', letterSpacing: '-0.03em', fontFamily: 'var(--font-display)',
            }}>
              Welcome back
            </h1>
            <p style={{ fontSize: '14px', color: 'var(--text-secondary)', margin: 0, letterSpacing: '-0.005em' }}>
              Sign in to your QanoonBridge account
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>

            {/* Email */}
            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: 'var(--text-primary)', marginBottom: '7px', letterSpacing: '-0.01em' }}>
                Email address
              </label>
              <div style={{ position: 'relative' }}>
                <div style={{ position: 'absolute', left: '13px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', pointerEvents: 'none' }}>
                  <Mail size={15} />
                </div>
                <input
                  {...register('email')}
                  type="email"
                  placeholder="name@example.com"
                  style={{
                    width: '100%', height: '44px', paddingLeft: '40px', paddingRight: '14px',
                    border: errors.email ? '1.5px solid #E11D48' : '1.5px solid var(--border)',
                    borderRadius: '10px', fontSize: '14px', color: 'var(--text-primary)',
                    outline: 'none', boxSizing: 'border-box', background: 'white',
                    fontFamily: 'var(--font-sans)', transition: 'border-color 0.15s, box-shadow 0.15s',
                    boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
                  }}
                  onFocus={e => { e.currentTarget.style.borderColor = 'var(--primary)'; e.currentTarget.style.boxShadow = '0 0 0 3px rgba(1,77,34,0.12)'; }}
                  onBlur={e => { e.currentTarget.style.borderColor = errors.email ? '#E11D48' : 'var(--border)'; e.currentTarget.style.boxShadow = '0 1px 3px rgba(0,0,0,0.05)'; }}
                />
              </div>
              {errors.email && <p style={{ fontSize: '12px', color: '#E11D48', marginTop: '5px' }}>{errors.email.message}</p>}
            </div>

            {/* Password */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '7px' }}>
                <label style={{ fontSize: '13px', fontWeight: '600', color: 'var(--text-primary)', letterSpacing: '-0.01em' }}>
                  Password
                </label>
                <a href="#" style={{ fontSize: '12.5px', color: 'var(--primary)', fontWeight: '600', letterSpacing: '-0.01em' }}>
                  Forgot password?
                </a>
              </div>
              <div style={{ position: 'relative' }}>
                <div style={{ position: 'absolute', left: '13px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', pointerEvents: 'none' }}>
                  <Lock size={15} />
                </div>
                <input
                  {...register('password')}
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  style={{
                    width: '100%', height: '44px', paddingLeft: '40px', paddingRight: '44px',
                    border: errors.password ? '1.5px solid #E11D48' : '1.5px solid var(--border)',
                    borderRadius: '10px', fontSize: '14px', color: 'var(--text-primary)',
                    outline: 'none', boxSizing: 'border-box', background: 'white',
                    fontFamily: 'var(--font-sans)', transition: 'border-color 0.15s, box-shadow 0.15s',
                    boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
                  }}
                  onFocus={e => { e.currentTarget.style.borderColor = 'var(--primary)'; e.currentTarget.style.boxShadow = '0 0 0 3px rgba(1,77,34,0.12)'; }}
                  onBlur={e => { e.currentTarget.style.borderColor = errors.password ? '#E11D48' : 'var(--border)'; e.currentTarget.style.boxShadow = '0 1px 3px rgba(0,0,0,0.05)'; }}
                />
                <button type="button" onClick={() => setShowPassword(!showPassword)} style={{
                  position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)',
                  background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', padding: '4px',
                }}>
                  {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
              {errors.password && <p style={{ fontSize: '12px', color: '#E11D48', marginTop: '5px' }}>{errors.password.message}</p>}
            </div>

            {/* Remember me */}
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
              <input type="checkbox" style={{ accentColor: 'var(--primary)', width: '15px', height: '15px' }} />
              <span style={{ fontSize: '13px', color: 'var(--text-secondary)', letterSpacing: '-0.005em' }}>Remember me for 30 days</span>
            </label>

            {/* Submit */}
            <button
              type="submit"
              disabled={isLoading}
              style={{
                width: '100%', height: '46px', borderRadius: '11px',
                background: isLoading ? 'var(--primary-light)' : 'var(--primary)',
                color: 'white', border: 'none', cursor: isLoading ? 'not-allowed' : 'pointer',
                fontSize: '14.5px', fontWeight: '700', letterSpacing: '-0.01em',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
                boxShadow: '0 4px 14px rgba(1,77,34,0.35)',
                transition: 'all 0.2s', fontFamily: 'var(--font-sans)',
              }}
              onMouseEnter={e => { if (!isLoading) (e.currentTarget as HTMLElement).style.transform = 'translateY(-1px)'; }}
              onMouseLeave={e => { (e.currentTarget as HTMLElement).style.transform = 'translateY(0)'; }}
            >
              {isLoading ? (
                <>
                  <span style={{ width: '16px', height: '16px', border: '2px solid rgba(255,255,255,0.3)', borderTopColor: 'white', borderRadius: '50%', animation: 'spin 0.7s linear infinite', display: 'inline-block' }} />
                  Signing in...
                </>
              ) : (
                <>Sign In <ArrowRight size={16} /></>
              )}
            </button>
          </form>

          <p style={{ textAlign: 'center', marginTop: '24px', fontSize: '13.5px', color: 'var(--text-secondary)', letterSpacing: '-0.005em' }}>
            Don&apos;t have an account?{' '}
            <Link href="/register" style={{ color: 'var(--primary)', fontWeight: '700' }}>
              Create account
            </Link>
          </p>
        </div>
      </div>

      <style jsx>{`
        @media (max-width: 768px) {
          .login-brand-panel { display: none !important; }
        }
      `}</style>
    </div>
  );
}
