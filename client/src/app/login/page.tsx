'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Mail, Lock, Eye, EyeOff, Scale, ArrowRight } from 'lucide-react';
import { toast } from 'react-hot-toast';

const loginSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

type LoginFormValues = z.infer<typeof loginSchema>;

const demoAccounts = [
  { label: 'Citizen', email: 'citizen@qanoonbridge.com', password: 'citizen123', role: 'citizen' },
  { label: 'Lawyer', email: 'lawyer@qanoonbridge.com', password: 'lawyer123', role: 'lawyer' },
  { label: 'Admin', email: 'admin@qanoonbridge.com', password: 'admin123', role: 'admin' },
  { label: 'Super Admin', email: 'superadmin@qanoonbridge.com', password: 'super123', role: 'super_admin' },
];

export default function LoginPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedDemo, setSelectedDemo] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
  });

  const fillDemo = (account: typeof demoAccounts[0]) => {
    setValue('email', account.email);
    setValue('password', account.password);
    setSelectedDemo(account.role);
  };

  const onSubmit = async (data: LoginFormValues) => {
    setIsLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 1000));

      if (data.email === 'admin@qanoonbridge.com') {
        router.push('/dashboard/admin');
      } else if (data.email === 'lawyer@qanoonbridge.com') {
        router.push('/dashboard/lawyer');
      } else if (data.email === 'superadmin@qanoonbridge.com') {
        router.push('/dashboard/super-admin');
      } else {
        router.push('/dashboard/citizen');
      }

      toast.success('Signed in successfully');
    } catch {
      toast.error('Invalid credentials. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', background: '#f9fafb', display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <header className="login-header" style={{ background: '#ffffff', borderBottom: '1px solid #e5e7eb', padding: '0 24px', height: '56px', display: 'flex', alignItems: 'center' }}>
        <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: '8px', textDecoration: 'none' }}>
          <div style={{ width: '28px', height: '28px', background: '#01411C', borderRadius: '5px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Scale size={14} color="white" />
          </div>
          <span style={{ fontSize: '14px', fontWeight: '700', color: '#01411C' }}>QanoonBridge</span>
        </Link>
      </header>

      {/* Main */}
      <div className="login-shell" style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 24px' }}>
        <div className="login-card-wrap" style={{ width: '100%', maxWidth: '400px' }}>
          {/* Card */}
          <div className="login-card" style={{ background: '#ffffff', border: '1px solid #e5e7eb', borderRadius: '8px', padding: '32px' }}>
            <div style={{ marginBottom: '24px' }}>
              <h1 style={{ fontSize: '20px', fontWeight: '700', color: '#111827', margin: '0 0 6px' }}>
                Sign in to your account
              </h1>
              <p style={{ fontSize: '13px', color: '#6b7280', margin: 0 }}>
                QanoonBridge Legal Management System
              </p>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {/* Email */}
              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', color: '#374151', marginBottom: '6px' }}>
                  Email address
                </label>
                <div style={{ position: 'relative' }}>
                  <div style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }}>
                    <Mail size={14} />
                  </div>
                  <input
                    {...register('email')}
                    type="email"
                    placeholder="name@example.com"
                    style={{
                      width: '100%', height: '40px', paddingLeft: '36px', paddingRight: '12px',
                      border: errors.email ? '1px solid #dc2626' : '1px solid #d1d5db',
                      borderRadius: '6px', fontSize: '13px', color: '#111827',
                      outline: 'none', boxSizing: 'border-box', background: '#ffffff'
                    }}
                  />
                </div>
                {errors.email && (
                  <p style={{ fontSize: '12px', color: '#dc2626', marginTop: '4px' }}>{errors.email.message}</p>
                )}
              </div>

              {/* Password */}
              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', color: '#374151', marginBottom: '6px' }}>
                  Password
                </label>
                <div style={{ position: 'relative' }}>
                  <div style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }}>
                    <Lock size={14} />
                  </div>
                  <input
                    {...register('password')}
                    type={showPassword ? 'text' : 'password'}
                    placeholder="••••••••"
                    style={{
                      width: '100%', height: '40px', paddingLeft: '36px', paddingRight: '40px',
                      border: errors.password ? '1px solid #dc2626' : '1px solid #d1d5db',
                      borderRadius: '6px', fontSize: '13px', color: '#111827',
                      outline: 'none', boxSizing: 'border-box', background: '#ffffff'
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    style={{
                      position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)',
                      background: 'none', border: 'none', cursor: 'pointer', color: '#9ca3af', padding: '2px'
                    }}
                  >
                    {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
                  </button>
                </div>
                {errors.password && (
                  <p style={{ fontSize: '12px', color: '#dc2626', marginTop: '4px' }}>{errors.password.message}</p>
                )}
              </div>

              {/* Remember / Forgot */}
              <div className="login-options-row" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}>
                  <input type="checkbox" style={{ accentColor: '#01411C' }} />
                  <span style={{ fontSize: '13px', color: '#374151' }}>Remember me</span>
                </label>
                <a href="#" className="login-forgot" style={{ fontSize: '13px', color: '#01411C', textDecoration: 'none', fontWeight: '500' }}>
                  Forgot password?
                </a>
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={isLoading}
                className="login-submit-btn"
                style={{
                  width: '100%', height: '40px', background: isLoading ? '#6b7280' : '#01411C',
                  color: '#ffffff', borderRadius: '6px', border: 'none', cursor: isLoading ? 'not-allowed' : 'pointer',
                  fontSize: '14px', fontWeight: '600', display: 'flex', alignItems: 'center',
                  justifyContent: 'center', gap: '8px'
                }}
              >
                {isLoading ? 'Signing in...' : (
                  <>Sign In <ArrowRight size={14} /></>
                )}
              </button>
            </form>

            {/* Divider */}
            <div style={{ margin: '20px 0', display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={{ flex: 1, height: '1px', background: '#e5e7eb' }} />
              <span style={{ fontSize: '11px', color: '#9ca3af', fontWeight: '500' }}>DEMO ACCOUNTS</span>
              <div style={{ flex: 1, height: '1px', background: '#e5e7eb' }} />
            </div>

            {/* Demo Accounts Grid */}
            <div className="demo-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
              {demoAccounts.map((account) => (
                <button
                  key={account.role}
                  onClick={() => fillDemo(account)}
                  className="demo-card"
                  style={{
                    padding: '8px 10px', background: selectedDemo === account.role ? '#f0faf4' : '#f9fafb',
                    border: selectedDemo === account.role ? '1px solid #dcf5e7' : '1px solid #e5e7eb',
                    borderRadius: '6px', cursor: 'pointer', textAlign: 'left'
                  }}
                >
                  <p style={{ fontSize: '12px', fontWeight: '600', color: '#111827', margin: '0 0 1px' }}>
                    {account.label}
                  </p>
                  <p style={{ fontSize: '10px', color: '#9ca3af', margin: 0 }}>
                    {account.email}
                  </p>
                </button>
              ))}
            </div>
          </div>

          {/* Register Link */}
          <p style={{ textAlign: 'center', marginTop: '16px', fontSize: '13px', color: '#6b7280' }}>
            Don't have an account?{' '}
            <Link href="/register" style={{ color: '#01411C', fontWeight: '600', textDecoration: 'none' }}>
              Request access
            </Link>
          </p>
        </div>
      </div>

      <style jsx>{`
        @media (max-width: 768px) {
          .login-header {
            padding: 0 16px !important;
          }

          .login-shell {
            padding: 24px 16px !important;
            align-items: flex-start !important;
          }

          .login-card-wrap {
            max-width: 100% !important;
          }

          .login-card {
            padding: 24px !important;
            border-radius: 10px !important;
          }

          .login-options-row {
            flex-direction: column !important;
            align-items: flex-start !important;
            gap: 12px !important;
          }

          .login-forgot {
            font-size: 12px !important;
          }

          .login-submit-btn {
            height: 44px !important;
            font-size: 15px !important;
            width: 100% !important;
          }

          .demo-grid {
            grid-template-columns: 1fr !important;
          }

          .demo-card {
            padding: 10px 12px !important;
          }

          .demo-card p:first-child {
            font-size: 13px !important;
          }
        }

        @media (max-width: 480px) {
          .login-shell {
            padding: 16px 12px !important;
          }

          .login-card {
            padding: 20px 16px !important;
          }

          .login-submit-btn {
            height: 48px !important;
            font-size: 14px !important;
          }
        }
      `}</style>
    </div>
  );
}
