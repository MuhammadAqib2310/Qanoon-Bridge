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
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', fontFamily: 'var(--font-sans)' }}>

      {/* ════════════════════════════════════════
          DESKTOP LAYOUT (side by side)
      ════════════════════════════════════════ */}
      <div className="desktop-layout" style={{ flex: 1, display: 'flex' }}>

        {/* Left Brand Panel */}
        <div style={{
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
            <span style={{ fontSize: '16px', fontWeight: '800', color: 'white', letterSpacing: '-0.03em', fontFamily: 'var(--font-display)' }}>QanoonBridge</span>
          </Link>

          <div style={{ position: 'relative', zIndex: 1 }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '7px', padding: '6px 14px', borderRadius: '99px', marginBottom: '28px', background: 'rgba(212,175,55,0.12)', border: '1px solid rgba(212,175,55,0.3)' }}>
              <Shield size={12} color="#D4AF37" />
              <span style={{ fontSize: '11px', fontWeight: '700', color: '#D4AF37', letterSpacing: '0.05em', textTransform: 'uppercase' }}>Secure Legal Portal</span>
            </div>
            <h2 style={{ fontSize: '36px', fontWeight: '800', color: 'white', margin: '0 0 16px', letterSpacing: '-0.03em', lineHeight: '1.15', fontFamily: 'var(--font-display)' }}>
              Pakistan&apos;s Legal<br />Platform
            </h2>
            <p style={{ fontSize: '15px', color: 'rgba(255,255,255,0.65)', margin: '0 0 36px', lineHeight: '1.65' }}>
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
                  <span style={{ fontSize: '13.5px', color: 'rgba(255,255,255,0.75)' }}>{text}</span>
                </div>
              ))}
            </div>
          </div>

          <p style={{ fontSize: '12px', color: 'rgba(255,255,255,0.3)', margin: 0, position: 'relative', zIndex: 1 }}>© 2026 QanoonBridge Pakistan</p>
        </div>

        {/* Right Form Panel */}
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 24px', background: '#F8FAFC' }}>
          <div style={{ width: '100%', maxWidth: '400px' }}>
            <div style={{ marginBottom: '32px' }}>
              <h1 style={{ fontSize: '26px', fontWeight: '800', color: '#0F172A', margin: '0 0 8px', letterSpacing: '-0.03em', fontFamily: 'var(--font-display)' }}>Welcome back</h1>
              <p style={{ fontSize: '14px', color: '#475569', margin: 0 }}>Sign in to your QanoonBridge account</p>
            </div>
            <FormBody errors={errors} register={register} handleSubmit={handleSubmit} onSubmit={onSubmit} showPassword={showPassword} setShowPassword={setShowPassword} isLoading={isLoading} />
          </div>
        </div>
      </div>

      {/* ════════════════════════════════════════
          MOBILE LAYOUT (full screen premium)
      ════════════════════════════════════════ */}
      <div className="mobile-layout" style={{ display: 'none', flexDirection: 'column', minHeight: '100vh' }}>

        {/* Mobile Hero Header */}
        <div style={{
          background: 'linear-gradient(160deg, #0A1628 0%, #0F2D1A 50%, #0F766E 100%)',
          padding: '48px 24px 40px', position: 'relative', overflow: 'hidden',
        }}>
          <div style={{ position: 'absolute', inset: 0, backgroundImage: 'radial-gradient(circle at 80% 30%, rgba(15,118,110,0.3) 0%, transparent 60%), radial-gradient(circle at 10% 80%, rgba(212,175,55,0.12) 0%, transparent 50%)', pointerEvents: 'none' }} />
          <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '1px', background: 'linear-gradient(90deg, transparent, rgba(212,175,55,0.5), transparent)' }} />

          {/* Logo row */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '36px', position: 'relative', zIndex: 1 }}>
            <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: '10px', textDecoration: 'none' }}>
              <div style={{ width: '36px', height: '36px', borderRadius: '9px', overflow: 'hidden', border: '2px solid rgba(255,255,255,0.25)', flexShrink: 0 }}>
                <img src="/QanoonBridge.jpeg" alt="Logo" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              </div>
              <span style={{ fontSize: '16px', fontWeight: '800', color: 'white', letterSpacing: '-0.03em', fontFamily: 'var(--font-display)' }}>QanoonBridge</span>
            </Link>
            <Link href="/register" style={{ fontSize: '13px', fontWeight: '600', color: 'rgba(255,255,255,0.75)', padding: '7px 14px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.2)', background: 'rgba(255,255,255,0.08)' }}>
              Register
            </Link>
          </div>

          {/* Hero text */}
          <div style={{ position: 'relative', zIndex: 1 }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '5px 12px', borderRadius: '99px', marginBottom: '16px', background: 'rgba(212,175,55,0.12)', border: '1px solid rgba(212,175,55,0.3)' }}>
              <Shield size={11} color="#D4AF37" />
              <span style={{ fontSize: '10.5px', fontWeight: '700', color: '#D4AF37', letterSpacing: '0.06em', textTransform: 'uppercase' }}>Secure Legal Portal</span>
            </div>
            <h1 style={{ fontSize: '32px', fontWeight: '800', color: 'white', margin: '0 0 10px', letterSpacing: '-0.03em', lineHeight: '1.15', fontFamily: 'var(--font-display)' }}>
              Welcome back
            </h1>
            <p style={{ fontSize: '14px', color: 'rgba(255,255,255,0.6)', margin: 0, lineHeight: '1.6' }}>
              Sign in to access Pakistan&apos;s premier legal platform
            </p>
          </div>
        </div>

        {/* Mobile Form Card */}
        <div style={{
          flex: 1, background: '#F8FAFC',
          borderTopLeftRadius: '24px', borderTopRightRadius: '24px',
          marginTop: '-20px', position: 'relative', zIndex: 2,
          padding: '32px 20px 40px',
          boxShadow: '0 -4px 24px rgba(15,23,42,0.08)',
        }}>
          {/* Pull indicator */}
          <div style={{ width: '40px', height: '4px', borderRadius: '99px', background: '#CBD5E1', margin: '0 auto 28px' }} />

          <div style={{ marginBottom: '24px' }}>
            <h2 style={{ fontSize: '20px', fontWeight: '800', color: '#0F172A', margin: '0 0 4px', letterSpacing: '-0.03em', fontFamily: 'var(--font-display)' }}>Sign In</h2>
            <p style={{ fontSize: '13px', color: '#64748B', margin: 0 }}>Enter your credentials to continue</p>
          </div>

          <FormBody errors={errors} register={register} handleSubmit={handleSubmit} onSubmit={onSubmit} showPassword={showPassword} setShowPassword={setShowPassword} isLoading={isLoading} />

          {/* Trust badges */}
          <div style={{ display: 'flex', gap: '8px', marginTop: '28px', justifyContent: 'center', flexWrap: 'wrap' }}>
            {['Verified Lawyers', 'Secure & Private', 'National Coverage'].map((t) => (
              <div key={t} style={{ display: 'flex', alignItems: 'center', gap: '5px', padding: '5px 10px', borderRadius: '99px', background: 'rgba(15,118,110,0.07)', border: '1px solid rgba(15,118,110,0.15)' }}>
                <CheckCircle size={11} color="#0F766E" />
                <span style={{ fontSize: '11px', fontWeight: '600', color: '#0F766E' }}>{t}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <style jsx global>{`
        @media (max-width: 768px) {
          .desktop-layout { display: none !important; }
          .mobile-layout  { display: flex !important; }
        }
      `}</style>
    </div>
  );
}

/* ── Shared form component ── */
function FormBody({ errors, register, handleSubmit, onSubmit, showPassword, setShowPassword, isLoading }: {
  errors: Record<string, { message?: string }>;
  register: ReturnType<typeof useForm>['register'];
  handleSubmit: ReturnType<typeof useForm>['handleSubmit'];
  onSubmit: (data: LoginFormValues) => void;
  showPassword: boolean;
  setShowPassword: (v: boolean) => void;
  isLoading: boolean;
}) {
  return (
    <form onSubmit={handleSubmit(onSubmit)} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>

      {/* Email */}
      <div>
        <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#0F172A', marginBottom: '7px' }}>
          Email address
        </label>
        <div style={{ position: 'relative' }}>
          <div style={{ position: 'absolute', left: '13px', top: '50%', transform: 'translateY(-50%)', color: '#94A3B8', pointerEvents: 'none' }}>
            <Mail size={15} />
          </div>
          <input
            {...register('email')}
            type="email"
            placeholder="name@example.com"
            style={{
              width: '100%', height: '46px', paddingLeft: '40px', paddingRight: '14px',
              border: errors.email ? '1.5px solid #E11D48' : '1.5px solid #0F766E',
              borderRadius: '11px', fontSize: '14px', color: '#0F172A',
              outline: 'none', boxSizing: 'border-box', background: 'white',
              fontFamily: 'var(--font-sans)', transition: 'all 0.15s',
              boxShadow: '0 1px 4px rgba(15,23,42,0.06)',
            }}
            onFocus={e => { e.currentTarget.style.borderColor = '#0F766E'; e.currentTarget.style.boxShadow = '0 0 0 3px rgba(15,118,110,0.14)'; }}
            onBlur={e => { e.currentTarget.style.borderColor = errors.email ? '#E11D48' : '#0F766E'; e.currentTarget.style.boxShadow = '0 1px 4px rgba(15,23,42,0.06)'; }}
          />
        </div>
        {errors.email && <p style={{ fontSize: '12px', color: '#E11D48', marginTop: '5px' }}>{errors.email.message}</p>}
      </div>

      {/* Password */}
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '7px' }}>
          <label style={{ fontSize: '13px', fontWeight: '600', color: '#0F172A' }}>Password</label>
          <Link href="/forgot-password" style={{ fontSize: '12.5px', color: '#0F766E', fontWeight: '600', textDecoration: 'none' }}>Forgot password?</Link>
        </div>
        <div style={{ position: 'relative' }}>
          <div style={{ position: 'absolute', left: '13px', top: '50%', transform: 'translateY(-50%)', color: '#94A3B8', pointerEvents: 'none' }}>
            <Lock size={15} />
          </div>
          <input
            {...register('password')}
            type={showPassword ? 'text' : 'password'}
            placeholder="••••••••"
            style={{
              width: '100%', height: '46px', paddingLeft: '40px', paddingRight: '44px',
              border: errors.password ? '1.5px solid #E11D48' : '1.5px solid #0F766E',
              borderRadius: '11px', fontSize: '14px', color: '#0F172A',
              outline: 'none', boxSizing: 'border-box', background: 'white',
              fontFamily: 'var(--font-sans)', transition: 'all 0.15s',
              boxShadow: '0 1px 4px rgba(15,23,42,0.06)',
            }}
            onFocus={e => { e.currentTarget.style.borderColor = '#0F766E'; e.currentTarget.style.boxShadow = '0 0 0 3px rgba(15,118,110,0.14)'; }}
            onBlur={e => { e.currentTarget.style.borderColor = errors.password ? '#E11D48' : '#0F766E'; e.currentTarget.style.boxShadow = '0 1px 4px rgba(15,23,42,0.06)'; }}
          />
          <button type="button" onClick={() => setShowPassword(!showPassword)} style={{
            position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)',
            background: 'none', border: 'none', cursor: 'pointer', color: '#94A3B8', padding: '4px',
          }}>
            {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
          </button>
        </div>
        {errors.password && <p style={{ fontSize: '12px', color: '#E11D48', marginTop: '5px' }}>{errors.password.message}</p>}
      </div>

      {/* Remember me */}
      <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
        <input type="checkbox" style={{ accentColor: '#0F766E', width: '15px', height: '15px' }} />
        <span style={{ fontSize: '13px', color: '#475569' }}>Remember me for 30 days</span>
      </label>

      {/* Submit */}
      <button
        type="submit"
        disabled={isLoading}
        style={{
          width: '100%', height: '48px', borderRadius: '12px',
          background: isLoading ? '#0D9488' : 'linear-gradient(135deg, #0F766E 0%, #0D9488 100%)',
          color: 'white', border: 'none', cursor: isLoading ? 'not-allowed' : 'pointer',
          fontSize: '15px', fontWeight: '700', letterSpacing: '-0.01em',
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
          boxShadow: '0 4px 16px rgba(15,118,110,0.40)',
          transition: 'all 0.2s', fontFamily: 'var(--font-sans)',
        }}
        onMouseEnter={e => { if (!isLoading) { (e.currentTarget as HTMLElement).style.transform = 'translateY(-1px)'; (e.currentTarget as HTMLElement).style.boxShadow = '0 6px 22px rgba(15,118,110,0.50)'; } }}
        onMouseLeave={e => { (e.currentTarget as HTMLElement).style.transform = 'translateY(0)'; (e.currentTarget as HTMLElement).style.boxShadow = '0 4px 16px rgba(15,118,110,0.40)'; }}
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

      <p style={{ textAlign: 'center', marginTop: '4px', fontSize: '13.5px', color: '#475569' }}>
        Don&apos;t have an account?{' '}
        <Link href="/register" style={{ color: '#0F766E', fontWeight: '700' }}>Create account</Link>
      </p>
    </form>
  );
}

// Fix type for useForm return
type LoginFormValues = z.infer<typeof loginSchema>;
