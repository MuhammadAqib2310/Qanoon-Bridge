'use client';

import { useState } from 'react';
import {
  User, Mail, Phone, ShieldCheck, Camera, Edit2,
  CreditCard, Loader2, Key, CheckCircle, AlertTriangle,
  Calendar, Hash, Eye, EyeOff, Lock,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { toast } from 'react-hot-toast';
import api from '@/services/api';
import Link from 'next/link';

const T = '#0F766E';

function InputField({ label, icon: Icon, value, onChange, disabled = false, type = 'text', placeholder = '' }: {
  label: string; icon: React.ElementType; value: string;
  onChange?: (v: string) => void; disabled?: boolean; type?: string; placeholder?: string;
}) {
  return (
    <div>
      <label style={{ fontSize: '12px', fontWeight: '600', color: 'var(--text-secondary)', display: 'block', marginBottom: '7px' }}>{label}</label>
      <div style={{ position: 'relative' }}>
        <Icon size={14} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: disabled ? 'var(--text-muted)' : T, pointerEvents: 'none' }} />
        <input
          type={type}
          value={value}
          onChange={e => onChange?.(e.target.value)}
          disabled={disabled}
          placeholder={placeholder}
          style={{
            width: '100%', padding: '11px 12px 11px 38px', borderRadius: '9px',
            border: `1.5px solid ${disabled ? 'var(--border)' : 'var(--border)'}`,
            fontSize: '13px', background: disabled ? 'var(--surface-2)' : 'var(--surface)',
            color: 'var(--text-primary)', outline: 'none', boxSizing: 'border-box',
            cursor: disabled ? 'not-allowed' : 'text', transition: 'border-color 0.15s, box-shadow 0.15s',
          }}
          onFocus={e => { if (!disabled) { e.currentTarget.style.borderColor = T; e.currentTarget.style.boxShadow = '0 0 0 3px rgba(15,118,110,0.1)'; } }}
          onBlur={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.boxShadow = 'none'; }}
        />
      </div>
    </div>
  );
}

export default function CitizenProfile() {
  const { user } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [pwForm, setPwForm] = useState({ current: '', newPw: '', confirm: '' });
  const [pwErrors, setPwErrors] = useState<Record<string, string>>({});
  const [showPw, setShowPw] = useState({ current: false, newPw: false, confirm: false });
  const [isChangingPw, setIsChangingPw] = useState(false);

  const [formData, setFormData] = useState({
    full_name: user?.full_name || '',
    phone: user?.phone || '',
  });

  const handleSave = async () => {
    if (!user) return;
    if (!formData.full_name.trim()) { toast.error('Name cannot be empty'); return; }
    setIsSaving(true);
    try {
      await api.patch(`/users/${user.id}`, { full_name: formData.full_name, phone: formData.phone });
      setIsEditing(false);
      toast.success('✅ Profile updated successfully');
      localStorage.setItem('user', JSON.stringify({ ...user, full_name: formData.full_name, phone: formData.phone }));
    } catch (err: any) {
      toast.error(err?.response?.data?.error || 'Failed to save profile');
    } finally { setIsSaving(false); }
  };

  const handleChangePassword = async () => {
    const errors: Record<string, string> = {};
    if (!pwForm.current) errors.current = 'Current password is required';
    if (!pwForm.newPw) errors.newPw = 'New password is required';
    else if (pwForm.newPw.length < 6) errors.newPw = 'Must be at least 6 characters';
    if (!pwForm.confirm) errors.confirm = 'Please confirm your new password';
    else if (pwForm.newPw !== pwForm.confirm) errors.confirm = 'Passwords do not match';
    if (pwForm.current && pwForm.newPw && pwForm.current === pwForm.newPw) errors.newPw = 'New password must be different';

    setPwErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setIsChangingPw(true);
    try {
      await api.post('/auth/change-password', {
        current_password: pwForm.current,
        new_password: pwForm.newPw,
      });
      toast.success('✅ Password changed successfully!');
      setShowPasswordModal(false);
      setPwForm({ current: '', newPw: '', confirm: '' });
      setPwErrors({});
    } catch (err: any) {
      const msg = err?.response?.data?.error || 'Failed to change password';
      if (msg.includes('incorrect')) setPwErrors({ current: 'Current password is incorrect' });
      else toast.error(msg);
    } finally { setIsChangingPw(false); }
  };

  const initials = (user?.full_name || 'U').split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  const memberSince = user?.created_at ? new Date(user.created_at).toLocaleDateString('en-PK', { month: 'long', year: 'numeric' }) : '2026';

  return (
    <div style={{ maxWidth: '860px' }}>
      <div className="page-header">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
            <div style={{ width: '28px', height: '28px', borderRadius: '7px', background: 'rgba(15,118,110,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <User size={14} color={T} />
            </div>
            <span style={{ fontSize: '11px', fontWeight: '700', color: T, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Citizen Profile</span>
          </div>
          <h1 className="page-title">Profile Settings</h1>
          <p className="page-subtitle">Manage your personal information and security credentials</p>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

        {/* Profile Hero Card */}
        <div className="crm-card animate-fade-in-up" style={{ overflow: 'hidden' }}>
          {/* Top gradient banner */}
          <div style={{ height: '80px', background: 'linear-gradient(135deg, #0A1628 0%, #0F2D1A 50%, #0F766E 100%)', position: 'relative' }}>
            <div style={{ position: 'absolute', inset: 0, backgroundImage: 'radial-gradient(circle at 80% 50%, rgba(15,118,110,0.4) 0%, transparent 60%)', pointerEvents: 'none' }} />
          </div>

          <div style={{ padding: '0 28px 28px' }}>
            {/* Avatar */}
            <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginTop: '-36px', marginBottom: '20px' }}>
              <div style={{ position: 'relative' }}>
                <div style={{ width: '72px', height: '72px', background: 'linear-gradient(135deg, #0F766E, #0D9488)', borderRadius: '18px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '24px', fontWeight: '800', color: 'white', border: '3px solid var(--surface)', boxShadow: '0 4px 16px rgba(15,118,110,0.3)' }}>
                  {initials}
                </div>
                <button onClick={() => toast('Photo upload coming soon')} style={{ position: 'absolute', bottom: '-4px', right: '-4px', width: '24px', height: '24px', background: 'white', border: '1px solid var(--border)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', boxShadow: '0 2px 6px rgba(0,0,0,0.1)' }}>
                  <Camera size={11} color="#6b7280" />
                </button>
              </div>
              <button
                className={isEditing ? 'btn-primary' : 'btn-secondary'}
                onClick={() => isEditing ? handleSave() : setIsEditing(true)}
                disabled={isSaving}
              >
                {isSaving ? <Loader2 size={14} style={{ animation: 'spin 0.7s linear infinite' }} /> : <Edit2 size={14} />}
                {isSaving ? 'Saving...' : isEditing ? 'Save Changes' : 'Edit Profile'}
              </button>
            </div>

            {/* Name & badge */}
            <div style={{ marginBottom: '24px' }}>
              <h2 style={{ fontSize: '20px', fontWeight: '800', color: 'var(--text-primary)', margin: '0 0 6px', letterSpacing: '-0.02em' }}>{user?.full_name}</h2>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', padding: '3px 10px', borderRadius: '99px', fontSize: '11px', fontWeight: '700', background: user?.is_verified ? 'rgba(15,118,110,0.1)' : '#FEF9C3', color: user?.is_verified ? T : '#854D0E', border: `1px solid ${user?.is_verified ? 'rgba(15,118,110,0.2)' : '#FDE68A'}` }}>
                  {user?.is_verified ? <CheckCircle size={11} /> : <AlertTriangle size={11} />}
                  {user?.is_verified ? 'Verified Citizen' : 'Pending Verification'}
                </span>
                <span style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: 'var(--text-muted)' }}>
                  <Calendar size={11} />Member since {memberSince}
                </span>
              </div>
            </div>

            {/* Form */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <InputField label="Full Name" icon={User} value={isEditing ? formData.full_name : (user?.full_name || '')} onChange={v => setFormData(p => ({ ...p, full_name: v }))} disabled={!isEditing} placeholder="Your full name" />
              <InputField label="Email Address" icon={Mail} value={user?.email || ''} disabled={true} />
              <InputField label="Phone Number" icon={Phone} value={isEditing ? formData.phone : (user?.phone || 'Not set')} onChange={v => setFormData(p => ({ ...p, phone: v }))} disabled={!isEditing} placeholder="+92 3XX XXXXXXX" />
              <div>
                <label style={{ fontSize: '12px', fontWeight: '600', color: 'var(--text-secondary)', display: 'block', marginBottom: '7px' }}>Account Type</label>
                <div style={{ padding: '11px 12px', borderRadius: '9px', border: '1.5px solid var(--border)', background: 'var(--surface-2)', fontSize: '13px', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Hash size={14} color="var(--text-muted)" />Citizen
                </div>
              </div>
            </div>

            {isEditing && (
              <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
                <button className="btn-secondary" style={{ flex: 1, justifyContent: 'center' }} onClick={() => { setFormData({ full_name: user?.full_name || '', phone: user?.phone || '' }); setIsEditing(false); }}>Cancel</button>
                <button className="btn-primary" style={{ flex: 1, justifyContent: 'center' }} onClick={handleSave} disabled={isSaving}>
                  {isSaving ? <><Loader2 size={13} style={{ animation: 'spin 0.7s linear infinite' }} />Saving...</> : 'Save Changes'}
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Security + Verification */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>

          {/* Security */}
          <div className="crm-card animate-fade-in-up" style={{ padding: '20px', animationDelay: '80ms' }}>
            <h3 style={{ fontSize: '14px', fontWeight: '700', color: 'var(--text-primary)', margin: '0 0 16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <ShieldCheck size={16} color={T} />Account Security
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px', background: 'var(--surface-2)', borderRadius: '9px', border: '1px solid var(--border)' }}>
                <div>
                  <p style={{ fontSize: '12px', fontWeight: '600', color: 'var(--text-primary)', margin: 0 }}>Password</p>
                  <p style={{ fontSize: '11px', color: 'var(--text-muted)', margin: '2px 0 0' }}>Keep your account secure</p>
                </div>
                <button
                  onClick={() => setShowPasswordModal(true)}
                  style={{ display: 'flex', alignItems: 'center', gap: '5px', padding: '6px 12px', borderRadius: '7px', background: 'var(--surface)', border: '1px solid var(--border)', fontSize: '12px', fontWeight: '600', color: 'var(--text-primary)', cursor: 'pointer', transition: 'all 0.15s' }}
                  onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderColor = T; (e.currentTarget as HTMLElement).style.color = T; }}
                  onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderColor = 'var(--border)'; (e.currentTarget as HTMLElement).style.color = 'var(--text-primary)'; }}
                >
                  <Key size={12} />Change
                </button>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px', background: 'rgba(15,118,110,0.04)', borderRadius: '9px', border: '1px solid rgba(15,118,110,0.15)' }}>
                <div>
                  <p style={{ fontSize: '12px', fontWeight: '600', color: 'var(--text-primary)', margin: 0 }}>Two-Factor Auth</p>
                  <p style={{ fontSize: '11px', color: 'var(--text-muted)', margin: '2px 0 0' }}>Extra layer of protection</p>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <span style={{ fontSize: '11px', fontWeight: '600', color: T }}>Enabled</span>
                  <div style={{ width: '36px', height: '20px', background: T, borderRadius: '10px', position: 'relative', boxShadow: `0 2px 6px rgba(15,118,110,0.3)` }}>
                    <div style={{ width: '14px', height: '14px', background: 'white', borderRadius: '50%', position: 'absolute', right: '3px', top: '3px' }} />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Identity */}
          <div className="crm-card animate-fade-in-up" style={{ padding: '20px', animationDelay: '120ms' }}>
            <h3 style={{ fontSize: '14px', fontWeight: '700', color: 'var(--text-primary)', margin: '0 0 16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <CreditCard size={16} color={T} />Identity Verification
            </h3>
            <p style={{ fontSize: '12px', color: 'var(--text-muted)', margin: '0 0 14px', lineHeight: '1.6' }}>
              CNIC verification enables access to government digital proceedings and legal filings.
            </p>
            <div style={{ padding: '14px', background: user?.is_verified ? 'rgba(15,118,110,0.06)' : '#FEFCE8', borderRadius: '10px', border: `1px solid ${user?.is_verified ? 'rgba(15,118,110,0.2)' : '#FDE68A'}`, display: 'flex', gap: '12px', alignItems: 'center' }}>
              <div style={{ width: '36px', height: '36px', borderRadius: '9px', background: user?.is_verified ? 'rgba(15,118,110,0.1)' : 'rgba(234,179,8,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <ShieldCheck size={18} color={user?.is_verified ? T : '#92400E'} />
              </div>
              <div>
                <p style={{ fontSize: '13px', fontWeight: '700', color: user?.is_verified ? T : '#92400E', margin: 0 }}>
                  {user?.is_verified ? 'Identity Validated ✓' : 'Verification Pending'}
                </p>
                <p style={{ fontSize: '11px', color: 'var(--text-muted)', margin: '2px 0 0' }}>
                  {user?.is_verified ? 'Your CNIC has been verified' : 'Admin review in progress'}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Danger Zone */}
        <div className="crm-card animate-fade-in-up" style={{ padding: '20px', borderColor: '#FECDD3', animationDelay: '160ms' }}>
          <h3 style={{ fontSize: '14px', fontWeight: '700', color: '#DC2626', margin: '0 0 8px', display: 'flex', alignItems: 'center', gap: '7px' }}>
            <AlertTriangle size={15} color="#DC2626" />Danger Zone
          </h3>
          <p style={{ fontSize: '12px', color: 'var(--text-muted)', margin: '0 0 14px' }}>
            Once you delete your account, all your cases and data will be permanently removed. This action cannot be undone.
          </p>
          <button className="btn-secondary" style={{ borderColor: '#FECDD3', color: '#DC2626' }} onClick={() => toast.error('Account deletion requires contacting support@qanoonbridge.com')}>
            Delete Account
          </button>
        </div>
      </div>

      {/* ── Password Change Modal ─────────────────────────────────────────── */}
      {showPasswordModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(10,15,26,0.65)', backdropFilter: 'blur(8px)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}
          onClick={e => { if (e.target === e.currentTarget) { setShowPasswordModal(false); setPwErrors({}); } }}
        >
          <div className="animate-scale-in" style={{ background: 'var(--surface)', borderRadius: '18px', width: '100%', maxWidth: '420px', overflow: 'hidden', boxShadow: '0 32px 80px rgba(0,0,0,0.25)' }}>
            {/* Modal Header */}
            <div style={{ background: 'linear-gradient(135deg, #0A1628 0%, #0F2D1A 60%, #0F766E 100%)', padding: '20px 24px', position: 'relative', overflow: 'hidden' }}>
              <div style={{ position: 'absolute', inset: 0, backgroundImage: 'radial-gradient(circle at 90% 50%, rgba(15,118,110,0.3) 0%, transparent 60%)', pointerEvents: 'none' }} />
              <div style={{ position: 'relative', zIndex: 1, display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: 'rgba(255,255,255,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Lock size={18} color="white" />
                </div>
                <div>
                  <h2 style={{ fontSize: '16px', fontWeight: '700', color: 'white', margin: 0 }}>Change Password</h2>
                  <p style={{ fontSize: '12px', color: 'rgba(255,255,255,0.55)', margin: 0 }}>Update your account password</p>
                </div>
              </div>
            </div>

            {/* Modal Body */}
            <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {/* Current Password */}
              <div>
                <label style={{ fontSize: '12px', fontWeight: '600', color: 'var(--text-secondary)', display: 'block', marginBottom: '7px' }}>
                  Current Password <span style={{ color: '#EF4444' }}>*</span>
                </label>
                <div style={{ position: 'relative' }}>
                  <Lock size={14} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', pointerEvents: 'none' }} />
                  <input
                    type={showPw.current ? 'text' : 'password'}
                    value={pwForm.current}
                    onChange={e => { setPwForm(p => ({ ...p, current: e.target.value })); setPwErrors(p => ({ ...p, current: '' })); }}
                    placeholder="Enter current password"
                    style={{ width: '100%', padding: '11px 40px 11px 38px', borderRadius: '9px', border: `1.5px solid ${pwErrors.current ? '#EF4444' : 'var(--border)'}`, fontSize: '13px', background: 'var(--surface)', color: 'var(--text-primary)', outline: 'none', boxSizing: 'border-box', transition: 'border-color 0.15s' }}
                    onFocus={e => { e.currentTarget.style.borderColor = pwErrors.current ? '#EF4444' : T; e.currentTarget.style.boxShadow = '0 0 0 3px rgba(15,118,110,0.1)'; }}
                    onBlur={e => { e.currentTarget.style.borderColor = pwErrors.current ? '#EF4444' : 'var(--border)'; e.currentTarget.style.boxShadow = 'none'; }}
                  />
                  <button type="button" onClick={() => setShowPw(p => ({ ...p, current: !p.current }))} style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', padding: '2px' }}>
                    {showPw.current ? <EyeOff size={14} /> : <Eye size={14} />}
                  </button>
                </div>
                {pwErrors.current && <p style={{ fontSize: '11px', color: '#EF4444', margin: '4px 0 0' }}>{pwErrors.current}</p>}
              </div>

              {/* New Password */}
              <div>
                <label style={{ fontSize: '12px', fontWeight: '600', color: 'var(--text-secondary)', display: 'block', marginBottom: '7px' }}>
                  New Password <span style={{ color: '#EF4444' }}>*</span>
                </label>
                <div style={{ position: 'relative' }}>
                  <Key size={14} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', pointerEvents: 'none' }} />
                  <input
                    type={showPw.newPw ? 'text' : 'password'}
                    value={pwForm.newPw}
                    onChange={e => { setPwForm(p => ({ ...p, newPw: e.target.value })); setPwErrors(p => ({ ...p, newPw: '' })); }}
                    placeholder="Min. 6 characters"
                    style={{ width: '100%', padding: '11px 40px 11px 38px', borderRadius: '9px', border: `1.5px solid ${pwErrors.newPw ? '#EF4444' : 'var(--border)'}`, fontSize: '13px', background: 'var(--surface)', color: 'var(--text-primary)', outline: 'none', boxSizing: 'border-box', transition: 'border-color 0.15s' }}
                    onFocus={e => { e.currentTarget.style.borderColor = pwErrors.newPw ? '#EF4444' : T; e.currentTarget.style.boxShadow = '0 0 0 3px rgba(15,118,110,0.1)'; }}
                    onBlur={e => { e.currentTarget.style.borderColor = pwErrors.newPw ? '#EF4444' : 'var(--border)'; e.currentTarget.style.boxShadow = 'none'; }}
                  />
                  <button type="button" onClick={() => setShowPw(p => ({ ...p, newPw: !p.newPw }))} style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', padding: '2px' }}>
                    {showPw.newPw ? <EyeOff size={14} /> : <Eye size={14} />}
                  </button>
                </div>
                {pwErrors.newPw && <p style={{ fontSize: '11px', color: '#EF4444', margin: '4px 0 0' }}>{pwErrors.newPw}</p>}
                {/* Strength indicator */}
                {pwForm.newPw && (
                  <div style={{ marginTop: '6px' }}>
                    <div style={{ height: '3px', background: 'var(--surface-3)', borderRadius: '99px', overflow: 'hidden' }}>
                      <div style={{
                        height: '100%', borderRadius: '99px', transition: 'width 0.3s, background 0.3s',
                        width: pwForm.newPw.length < 6 ? '25%' : pwForm.newPw.length < 10 ? '60%' : '100%',
                        background: pwForm.newPw.length < 6 ? '#EF4444' : pwForm.newPw.length < 10 ? '#F59E0B' : '#10B981',
                      }} />
                    </div>
                    <p style={{ fontSize: '10px', color: pwForm.newPw.length < 6 ? '#EF4444' : pwForm.newPw.length < 10 ? '#F59E0B' : '#10B981', margin: '3px 0 0', fontWeight: '600' }}>
                      {pwForm.newPw.length < 6 ? 'Weak' : pwForm.newPw.length < 10 ? 'Medium' : 'Strong'}
                    </p>
                  </div>
                )}
              </div>

              {/* Confirm Password */}
              <div>
                <label style={{ fontSize: '12px', fontWeight: '600', color: 'var(--text-secondary)', display: 'block', marginBottom: '7px' }}>
                  Confirm New Password <span style={{ color: '#EF4444' }}>*</span>
                </label>
                <div style={{ position: 'relative' }}>
                  <Key size={14} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', pointerEvents: 'none' }} />
                  <input
                    type={showPw.confirm ? 'text' : 'password'}
                    value={pwForm.confirm}
                    onChange={e => { setPwForm(p => ({ ...p, confirm: e.target.value })); setPwErrors(p => ({ ...p, confirm: '' })); }}
                    placeholder="Re-enter new password"
                    style={{ width: '100%', padding: '11px 40px 11px 38px', borderRadius: '9px', border: `1.5px solid ${pwErrors.confirm ? '#EF4444' : pwForm.confirm && pwForm.confirm === pwForm.newPw ? '#10B981' : 'var(--border)'}`, fontSize: '13px', background: 'var(--surface)', color: 'var(--text-primary)', outline: 'none', boxSizing: 'border-box', transition: 'border-color 0.15s' }}
                    onFocus={e => { e.currentTarget.style.borderColor = T; e.currentTarget.style.boxShadow = '0 0 0 3px rgba(15,118,110,0.1)'; }}
                    onBlur={e => { e.currentTarget.style.borderColor = pwErrors.confirm ? '#EF4444' : pwForm.confirm && pwForm.confirm === pwForm.newPw ? '#10B981' : 'var(--border)'; e.currentTarget.style.boxShadow = 'none'; }}
                  />
                  <button type="button" onClick={() => setShowPw(p => ({ ...p, confirm: !p.confirm }))} style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', padding: '2px' }}>
                    {showPw.confirm ? <EyeOff size={14} /> : <Eye size={14} />}
                  </button>
                </div>
                {pwErrors.confirm && <p style={{ fontSize: '11px', color: '#EF4444', margin: '4px 0 0' }}>{pwErrors.confirm}</p>}
                {pwForm.confirm && pwForm.confirm === pwForm.newPw && !pwErrors.confirm && (
                  <p style={{ fontSize: '11px', color: '#10B981', margin: '4px 0 0', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <CheckCircle size={11} />Passwords match
                  </p>
                )}
              </div>
            </div>

            {/* Modal Footer */}
            <div style={{ padding: '16px 24px', borderTop: '1px solid var(--border)', display: 'flex', gap: '10px', background: 'var(--surface-2)' }}>
              <button
                className="btn-secondary"
                style={{ flex: 1, justifyContent: 'center' }}
                onClick={() => { setShowPasswordModal(false); setPwForm({ current: '', newPw: '', confirm: '' }); setPwErrors({}); }}
              >
                Cancel
              </button>
              <button
                className="btn-primary"
                style={{ flex: 1, justifyContent: 'center' }}
                onClick={handleChangePassword}
                disabled={isChangingPw}
              >
                {isChangingPw
                  ? <><Loader2 size={14} style={{ animation: 'spin 0.7s linear infinite' }} />Changing...</>
                  : <><Lock size={14} />Change Password</>
                }
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
