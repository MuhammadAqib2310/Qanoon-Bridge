'use client';

import { Suspense, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Lock, Eye, EyeOff, Shield } from 'lucide-react';
import { toast } from 'react-hot-toast';

function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get('token');

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password || !confirmPassword) { toast.error('Please fill in all fields'); return; }
    if (password.length < 8) { toast.error('Password must be at least 8 characters'); return; }
    if (password !== confirmPassword) { toast.error('Passwords do not match'); return; }
    if (!token) { toast.error('Invalid reset link'); return; }
    setIsLoading(true);
    try {
      await new Promise(r => setTimeout(r, 1500));
      toast.success('Password reset successfully');
      router.push('/login');
    } catch {
      toast.error('Failed to reset password. Link may have expired.');
    } finally {
      setIsLoading(false);
    }
  };

  const inputStyle = {
    width: '100%', height: '48px', paddingLeft: '44px', paddingRight: '14px',
    border: '1.5px solid #E2E8F0', borderRadius: '12px', fontSize: '14px',
    outline: 'none', boxSizing: 'border-box' as const, background: 'white', transition: 'all 0.15s',
  };

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div>
        <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#0F172A', marginBottom: '8px' }}>New Password</label>
        <div style={{ position: 'relative' }}>
          <Lock size={16} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: '#94A3B8' }} />
          <input type={showPassword ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" style={{ ...inputStyle, paddingRight: '44px' }}
            onFocus={e => { e.currentTarget.style.borderColor = '#0F766E'; }} onBlur={e => { e.currentTarget.style.borderColor = '#E2E8F0'; }} />
          <button type="button" onClick={() => setShowPassword(!showPassword)} style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#94A3B8' }}>
            {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        </div>
        <p style={{ fontSize: '11px', color: '#6b7280', marginTop: '6px' }}>Must be at least 8 characters</p>
      </div>
      <div>
        <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#0F172A', marginBottom: '8px' }}>Confirm Password</label>
        <div style={{ position: 'relative' }}>
          <Lock size={16} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: '#94A3B8' }} />
          <input type={showPassword ? 'text' : 'password'} value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} placeholder="••••••••" style={inputStyle}
            onFocus={e => { e.currentTarget.style.borderColor = '#0F766E'; }} onBlur={e => { e.currentTarget.style.borderColor = '#E2E8F0'; }} />
        </div>
      </div>
      <button type="submit" disabled={isLoading} style={{ width: '100%', height: '48px', borderRadius: '12px', background: 'linear-gradient(135deg, #0F766E 0%, #0D9488 100%)', color: 'white', border: 'none', cursor: isLoading ? 'not-allowed' : 'pointer', fontSize: '15px', fontWeight: '700', boxShadow: '0 4px 16px rgba(15,118,110,0.4)' }}>
        {isLoading ? 'Resetting...' : 'Reset Password'}
      </button>
      <p style={{ textAlign: 'center', fontSize: '13px', color: '#64748b' }}>
        Remember your password?{' '}<Link href="/login" style={{ color: '#0F766E', fontWeight: '700' }}>Sign in</Link>
      </p>
    </form>
  );
}

export default function ResetPasswordPage() {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(160deg, #0A1628 0%, #0F2D1A 50%, #0F766E 100%)', padding: '20px' }}>
      <div style={{ width: '100%', maxWidth: '440px', background: 'white', borderRadius: '20px', padding: '40px', boxShadow: '0 20px 60px rgba(0,0,0,0.3)' }}>
        <div style={{ marginBottom: '32px' }}>
          <div style={{ width: '48px', height: '48px', background: 'rgba(15,118,110,0.1)', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '16px' }}>
            <Shield size={24} color="#0F766E" />
          </div>
          <h1 style={{ fontSize: '24px', fontWeight: '800', color: '#0F172A', margin: '0 0 8px' }}>Reset Password</h1>
          <p style={{ fontSize: '14px', color: '#64748b', margin: 0 }}>Enter your new password below.</p>
        </div>
        <Suspense fallback={<div style={{ textAlign: 'center', padding: '20px', color: '#64748b' }}>Loading...</div>}>
          <ResetPasswordForm />
        </Suspense>
      </div>
    </div>
  );
}
