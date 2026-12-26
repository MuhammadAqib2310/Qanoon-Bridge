'use client';

import { useState, useEffect } from 'react';
import {
  User, Mail, Phone, MapPin, Scale, Award, ShieldCheck,
  Camera, Edit2, FileCheck, CheckCircle, Briefcase, Hash,
  Star, Loader2, Clock, TrendingUp, Lock, Eye, EyeOff, Key,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { toast } from 'react-hot-toast';
import api from '@/services/api';

const T = '#0F766E';
const G = '#D4AF37';

const SPECIALIZATIONS = [
  'Criminal Law','Civil Law','Family Law','Corporate Law',
  'Labor Law','Property Law','Cyber Law','Constitutional Law','Tax Law','Immigration Law',
];

interface LawyerProfileData {
  bar_license_no?: string; specialization?: string; experience_years?: number;
  bio?: string; service_city?: string; service_district?: string; service_province?: string;
  verification_status?: string; rating?: number; cases_handled?: number;
  service_areas?: { id: string; city: string; district?: string; province: string; is_primary: boolean }[];
  full_name?: string; email?: string; phone?: string;
}

function Skeleton({ w = '100%', h = '16px', r = '6px' }: { w?: string; h?: string; r?: string }) {
  return <div className="skeleton" style={{ width: w, height: h, borderRadius: r }} />;
}

export default function LawyerProfile() {
  const { user } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [profileData, setProfileData] = useState<LawyerProfileData>({});
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [pwForm, setPwForm] = useState({ current: '', newPw: '', confirm: '' });
  const [pwErrors, setPwErrors] = useState<Record<string, string>>({});
  const [showPw, setShowPw] = useState({ current: false, newPw: false, confirm: false });
  const [isChangingPw, setIsChangingPw] = useState(false);
  const [formData, setFormData] = useState({
    specialization: 'Criminal Law', experience_years: 0,
    bio: '', service_city: '', service_district: '', service_province: '',
  });

  useEffect(() => {
    if (!user) return;
    const fetch = async () => {
      setIsLoading(true);
      try {
        const res = await api.get<{ lawyer: LawyerProfileData }>(`/lawyers/${user.id}`);
        const l = res.data.lawyer;
        setProfileData(l);
        setFormData({
          specialization: l.specialization || 'Criminal Law',
          experience_years: l.experience_years || 0,
          bio: l.bio || '',
          service_city: l.service_city || '',
          service_district: l.service_district || '',
          service_province: l.service_province || '',
        });
      } catch {
        setFormData(p => ({ ...p }));
      } finally { setIsLoading(false); }
    };
    fetch();
  }, [user]);

  const handleSave = async () => {
    if (!user) return;
    setIsSaving(true);
    try {
      await api.patch(`/lawyers/${user.id}`, {
        bio: formData.bio, specialization: formData.specialization,
        experience_years: Number(formData.experience_years),
        service_city: formData.service_city, service_district: formData.service_district,
        service_province: formData.service_province,
      });
      setIsEditing(false);
      toast.success('✅ Profile updated successfully');
    } catch { toast.error('Failed to save profile'); }
    finally { setIsSaving(false); }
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
      await api.post('/auth/change-password', { current_password: pwForm.current, new_password: pwForm.newPw });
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

  const initials = (profileData.full_name || user?.full_name || 'LA').split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  const isVerified = profileData.verification_status === 'verified';

  if (isLoading) {
    return (
      <div style={{ maxWidth: '1000px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: '24px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div className="crm-card" style={{ padding: '28px' }}>
              <div style={{ display: 'flex', gap: '20px', marginBottom: '24px' }}>
                <Skeleton w="100px" h="100px" r="20px" />
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  <Skeleton w="60%" h="22px" /><Skeleton w="40%" h="14px" /><Skeleton w="50%" h="14px" />
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                {[1,2,3,4,5,6].map(i => <Skeleton key={i} h="42px" r="9px" />)}
              </div>
            </div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div className="crm-card" style={{ padding: '20px' }}><Skeleton h="120px" r="8px" /></div>
            <div className="crm-card" style={{ padding: '20px' }}><Skeleton h="80px" r="8px" /></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '1000px' }}>
      <div className="page-header">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
            <div style={{ width: '28px', height: '28px', borderRadius: '7px', background: 'rgba(15,118,110,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Scale size={14} color={T} />
            </div>
            <span style={{ fontSize: '11px', fontWeight: '700', color: T, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Practitioner Profile</span>
          </div>
          <h1 className="page-title">Professional Profile</h1>
          <p className="page-subtitle">Manage your credentials, office locations, and bar records</p>
        </div>
        <button className="btn-primary" onClick={() => isEditing ? handleSave() : setIsEditing(true)} disabled={isSaving}>
          {isSaving ? <Loader2 size={14} style={{ animation: 'spin 0.7s linear infinite' }} /> : <Edit2 size={14} />}
          {isSaving ? 'Saving...' : isEditing ? 'Save Record' : 'Edit Profile'}
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: '24px' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

          {/* Identity Card */}
          <div className="crm-card animate-fade-in-up" style={{ overflow: 'hidden' }}>
            {/* Banner */}
            <div style={{ height: '70px', background: 'linear-gradient(135deg, #0A1628 0%, #0F2D1A 50%, #0F766E 100%)', position: 'relative' }}>
              <div style={{ position: 'absolute', inset: 0, backgroundImage: 'radial-gradient(circle at 80% 50%, rgba(15,118,110,0.4) 0%, transparent 60%)', pointerEvents: 'none' }} />
            </div>
            <div style={{ padding: '0 28px 28px' }}>
              <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginTop: '-40px', marginBottom: '20px' }}>
                <div style={{ position: 'relative' }}>
                  <div style={{ width: '80px', height: '80px', background: 'linear-gradient(135deg, #0F766E, #0D9488)', borderRadius: '20px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '26px', fontWeight: '800', color: 'white', border: '3px solid var(--surface)', boxShadow: '0 4px 16px rgba(15,118,110,0.3)' }}>
                    {initials}
                  </div>
                  <button onClick={() => toast('Photo upload coming soon')} style={{ position: 'absolute', bottom: '-4px', right: '-4px', width: '24px', height: '24px', background: 'white', border: '1px solid var(--border)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', boxShadow: '0 2px 6px rgba(0,0,0,0.1)' }}>
                    <Camera size={11} color="#6b7280" />
                  </button>
                </div>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', padding: '4px 12px', borderRadius: '99px', fontSize: '11px', fontWeight: '700', background: isVerified ? 'linear-gradient(135deg,#0F766E,#0D9488)' : '#FEF9C3', color: isVerified ? 'white' : '#854D0E' }}>
                    {isVerified ? <CheckCircle size={11} /> : <Clock size={11} />}
                    {isVerified ? 'Verified Advocate' : 'Pending Verification'}
                  </span>
                </div>
              </div>

              <div style={{ marginBottom: '24px' }}>
                <h2 style={{ fontSize: '20px', fontWeight: '800', color: 'var(--text-primary)', margin: '0 0 6px', letterSpacing: '-0.02em' }}>
                  Adv. {profileData.full_name || user?.full_name}
                </h2>
                <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
                  {formData.experience_years > 0 && (
                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: 'var(--text-muted)' }}>
                      <Award size={12} />{formData.experience_years} Years Practice
                    </span>
                  )}
                  {formData.service_city && (
                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: 'var(--text-muted)' }}>
                      <MapPin size={12} />{formData.service_city}
                    </span>
                  )}
                  {profileData.rating && (
                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: '#CA8A04', fontWeight: '600' }}>
                      <Star size={12} fill="#CA8A04" />⭐ {parseFloat(profileData.rating as any).toFixed(1)}
                    </span>
                  )}
                </div>
              </div>

              {/* Fields */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                {/* Read-only fields */}
                {[
                  { label: 'Full Name', icon: User, value: profileData.full_name || user?.full_name || '' },
                  { label: 'Email', icon: Mail, value: profileData.email || user?.email || '' },
                  { label: 'Phone', icon: Phone, value: profileData.phone || user?.phone || '—' },
                  { label: 'Bar License No.', icon: Hash, value: profileData.bar_license_no || '—' },
                ].map(f => (
                  <div key={f.label}>
                    <label style={{ fontSize: '12px', fontWeight: '600', color: 'var(--text-secondary)', display: 'block', marginBottom: '7px' }}>{f.label}</label>
                    <div style={{ position: 'relative' }}>
                      <f.icon size={14} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', pointerEvents: 'none' }} />
                      <input type="text" value={f.value} disabled style={{ width: '100%', padding: '11px 12px 11px 38px', borderRadius: '9px', border: '1.5px solid var(--border)', fontSize: '13px', background: 'var(--surface-2)', color: 'var(--text-secondary)', boxSizing: 'border-box', cursor: 'not-allowed' }} />
                    </div>
                  </div>
                ))}

                {/* Editable: Specialization */}
                <div>
                  <label style={{ fontSize: '12px', fontWeight: '600', color: 'var(--text-secondary)', display: 'block', marginBottom: '7px' }}>Specialization</label>
                  <div style={{ position: 'relative' }}>
                    <Scale size={14} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: isEditing ? T : 'var(--text-muted)', pointerEvents: 'none' }} />
                    <select value={formData.specialization} onChange={e => setFormData(p => ({ ...p, specialization: e.target.value }))} disabled={!isEditing} style={{ width: '100%', padding: '11px 12px 11px 38px', borderRadius: '9px', border: `1.5px solid ${isEditing ? T : 'var(--border)'}`, fontSize: '13px', background: isEditing ? 'var(--surface)' : 'var(--surface-2)', color: 'var(--text-primary)', boxSizing: 'border-box', appearance: 'none', outline: 'none' }}>
                      {SPECIALIZATIONS.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                </div>

                {/* Editable: Experience */}
                <div>
                  <label style={{ fontSize: '12px', fontWeight: '600', color: 'var(--text-secondary)', display: 'block', marginBottom: '7px' }}>Years of Experience</label>
                  <div style={{ position: 'relative' }}>
                    <Briefcase size={14} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: isEditing ? T : 'var(--text-muted)', pointerEvents: 'none' }} />
                    <input type="number" min="0" max="60" value={formData.experience_years} onChange={e => setFormData(p => ({ ...p, experience_years: parseInt(e.target.value) || 0 }))} disabled={!isEditing} style={{ width: '100%', padding: '11px 12px 11px 38px', borderRadius: '9px', border: `1.5px solid ${isEditing ? T : 'var(--border)'}`, fontSize: '13px', background: isEditing ? 'var(--surface)' : 'var(--surface-2)', color: 'var(--text-primary)', boxSizing: 'border-box', outline: 'none' }} />
                  </div>
                </div>
              </div>

              {/* Bio */}
              {isEditing && (
                <div style={{ marginTop: '16px' }}>
                  <label style={{ fontSize: '12px', fontWeight: '600', color: 'var(--text-secondary)', display: 'block', marginBottom: '7px' }}>Professional Bio</label>
                  <textarea value={formData.bio} onChange={e => setFormData(p => ({ ...p, bio: e.target.value }))} rows={3} placeholder="Describe your practice and expertise..." style={{ width: '100%', padding: '11px 12px', borderRadius: '9px', border: `1.5px solid ${T}`, fontSize: '13px', resize: 'vertical', outline: 'none', fontFamily: 'inherit', boxSizing: 'border-box', background: 'var(--surface)', color: 'var(--text-primary)' }} />
                </div>
              )}

              {/* Location */}
              {isEditing && (
                <div style={{ marginTop: '16px' }}>
                  <label style={{ fontSize: '12px', fontWeight: '600', color: 'var(--text-secondary)', display: 'block', marginBottom: '7px' }}>Primary Service Location</label>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '10px' }}>
                    {[
                      { placeholder: 'City', key: 'service_city' as const },
                      { placeholder: 'District', key: 'service_district' as const },
                      { placeholder: 'Province', key: 'service_province' as const },
                    ].map(f => (
                      <input key={f.key} type="text" placeholder={f.placeholder} value={(formData as any)[f.key]} onChange={e => setFormData(p => ({ ...p, [f.key]: e.target.value }))} style={{ padding: '10px 12px', borderRadius: '9px', border: `1.5px solid ${T}`, fontSize: '13px', outline: 'none', background: 'var(--surface)', color: 'var(--text-primary)' }} />
                    ))}
                  </div>
                </div>
              )}

              {isEditing && (
                <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
                  <button className="btn-secondary" style={{ flex: 1, justifyContent: 'center' }} onClick={() => setIsEditing(false)}>Cancel</button>
                  <button className="btn-primary" style={{ flex: 1, justifyContent: 'center' }} onClick={handleSave} disabled={isSaving}>
                    {isSaving ? <><Loader2 size={13} style={{ animation: 'spin 0.7s linear infinite' }} />Saving...</> : 'Save Changes'}
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Service Areas */}
          {(profileData.service_areas || []).length > 0 && (
            <div className="crm-card animate-fade-in-up" style={{ padding: '20px', animationDelay: '100ms' }}>
              <h3 style={{ fontSize: '14px', fontWeight: '700', color: 'var(--text-primary)', margin: '0 0 14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <MapPin size={15} color={T} />Service Areas
              </h3>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                {profileData.service_areas!.map(area => (
                  <div key={area.id} style={{ padding: '5px 12px', background: area.is_primary ? 'rgba(15,118,110,0.08)' : 'var(--surface-2)', border: `1px solid ${area.is_primary ? 'rgba(15,118,110,0.2)' : 'var(--border)'}`, borderRadius: '99px', fontSize: '12px', fontWeight: '600', color: area.is_primary ? T : 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '5px' }}>
                    <MapPin size={10} color={area.is_primary ? T : 'var(--text-muted)'} />
                    {area.city}{area.is_primary && <span style={{ fontSize: '9px', fontWeight: '800', color: T }}>PRIMARY</span>}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>

          {/* Verification */}
          <div className="crm-card animate-fade-in-up" style={{ overflow: 'hidden', animationDelay: '50ms' }}>
            <div style={{ background: isVerified ? `linear-gradient(135deg, #0A1628, #0F766E)` : 'linear-gradient(135deg, #1A1A2E, #854D0E)', padding: '16px 20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                <ShieldCheck size={15} color={isVerified ? '#10B981' : '#F59E0B'} />
                <span style={{ fontSize: '13px', fontWeight: '700', color: 'white' }}>Verification Status</span>
              </div>
              <p style={{ fontSize: '11px', color: 'rgba(255,255,255,0.5)', margin: 0 }}>
                {isVerified ? 'Bar Council credentials validated' : 'Admin review in progress'}
              </p>
            </div>
            <div style={{ padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {[
                { label: 'Bar License', ok: !!profileData.bar_license_no },
                { label: 'Identity (CNIC)', ok: isVerified },
                { label: 'Specialization', ok: !!formData.specialization },
              ].map(item => (
                <div key={item.label} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '9px 12px', background: item.ok ? 'rgba(15,118,110,0.06)' : 'var(--surface-2)', borderRadius: '8px', border: `1px solid ${item.ok ? 'rgba(15,118,110,0.15)' : 'var(--border)'}` }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <FileCheck size={13} color={item.ok ? T : 'var(--text-muted)'} />
                    <span style={{ fontSize: '12px', fontWeight: '600', color: 'var(--text-primary)' }}>{item.label}</span>
                  </div>
                  {item.ok ? <CheckCircle size={13} color={T} /> : <span style={{ fontSize: '10px', color: 'var(--text-muted)', fontWeight: '600' }}>PENDING</span>}
                </div>
              ))}
            </div>
          </div>

          {/* Stats */}
          <div className="crm-card animate-fade-in-up" style={{ padding: '20px', animationDelay: '100ms' }}>
            <h3 style={{ fontSize: '12px', fontWeight: '700', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', margin: '0 0 16px' }}>Practice Statistics</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px' }}>
              {[
                { label: 'Cases', value: profileData.cases_handled || 0, icon: Briefcase, color: T },
                { label: 'Rating', value: profileData.rating ? parseFloat(profileData.rating as any).toFixed(1) : '—', icon: Star, color: '#CA8A04' },
                { label: 'Years', value: formData.experience_years || 0, icon: TrendingUp, color: '#6366F1' },
              ].map(item => (
                <div key={item.label} style={{ textAlign: 'center', padding: '12px 8px', background: 'var(--surface-2)', borderRadius: '10px', border: '1px solid var(--border)' }}>
                  <div style={{ width: '28px', height: '28px', borderRadius: '7px', background: `${item.color}18`, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 8px' }}>
                    <item.icon size={13} color={item.color} />
                  </div>
                  <p style={{ fontSize: '18px', fontWeight: '800', color: item.color, margin: '0 0 2px', letterSpacing: '-0.03em' }}>{item.value}</p>
                  <p style={{ fontSize: '10px', color: 'var(--text-muted)', margin: 0, fontWeight: '600' }}>{item.label}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Change Password */}
          <button
            className="btn-secondary"
            style={{ justifyContent: 'center', width: '100%' }}
            onClick={() => setShowPasswordModal(true)}
          >
            <Key size={14} />Change Password
          </button>
        </div>
      </div>

      {/* ── Password Change Modal ─────────────────────────────────────────── */}
      {showPasswordModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(10,15,26,0.65)', backdropFilter: 'blur(8px)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}
          onClick={e => { if (e.target === e.currentTarget) { setShowPasswordModal(false); setPwErrors({}); } }}
        >
          <div className="animate-scale-in" style={{ background: 'var(--surface)', borderRadius: '18px', width: '100%', maxWidth: '420px', overflow: 'hidden', boxShadow: '0 32px 80px rgba(0,0,0,0.25)' }}>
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
            <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {[
                { key: 'current' as const, label: 'Current Password', placeholder: 'Enter current password', icon: Lock },
                { key: 'newPw' as const, label: 'New Password', placeholder: 'Min. 6 characters', icon: Key },
                { key: 'confirm' as const, label: 'Confirm New Password', placeholder: 'Re-enter new password', icon: Key },
              ].map(field => (
                <div key={field.key}>
                  <label style={{ fontSize: '12px', fontWeight: '600', color: 'var(--text-secondary)', display: 'block', marginBottom: '7px' }}>
                    {field.label} <span style={{ color: '#EF4444' }}>*</span>
                  </label>
                  <div style={{ position: 'relative' }}>
                    <field.icon size={14} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', pointerEvents: 'none' }} />
                    <input
                      type={showPw[field.key] ? 'text' : 'password'}
                      value={pwForm[field.key]}
                      onChange={e => { setPwForm(p => ({ ...p, [field.key]: e.target.value })); setPwErrors(p => ({ ...p, [field.key]: '' })); }}
                      placeholder={field.placeholder}
                      style={{ width: '100%', padding: '11px 40px 11px 38px', borderRadius: '9px', border: `1.5px solid ${pwErrors[field.key] ? '#EF4444' : 'var(--border)'}`, fontSize: '13px', background: 'var(--surface)', color: 'var(--text-primary)', outline: 'none', boxSizing: 'border-box' }}
                      onFocus={e => { e.currentTarget.style.borderColor = T; e.currentTarget.style.boxShadow = '0 0 0 3px rgba(15,118,110,0.1)'; }}
                      onBlur={e => { e.currentTarget.style.borderColor = pwErrors[field.key] ? '#EF4444' : 'var(--border)'; e.currentTarget.style.boxShadow = 'none'; }}
                    />
                    <button type="button" onClick={() => setShowPw(p => ({ ...p, [field.key]: !p[field.key] }))} style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', padding: '2px' }}>
                      {showPw[field.key] ? <EyeOff size={14} /> : <Eye size={14} />}
                    </button>
                  </div>
                  {pwErrors[field.key] && <p style={{ fontSize: '11px', color: '#EF4444', margin: '4px 0 0' }}>{pwErrors[field.key]}</p>}
                  {field.key === 'newPw' && pwForm.newPw && (
                    <div style={{ marginTop: '6px' }}>
                      <div style={{ height: '3px', background: 'var(--surface-3)', borderRadius: '99px', overflow: 'hidden' }}>
                        <div style={{ height: '100%', borderRadius: '99px', transition: 'width 0.3s, background 0.3s', width: pwForm.newPw.length < 6 ? '25%' : pwForm.newPw.length < 10 ? '60%' : '100%', background: pwForm.newPw.length < 6 ? '#EF4444' : pwForm.newPw.length < 10 ? '#F59E0B' : '#10B981' }} />
                      </div>
                      <p style={{ fontSize: '10px', color: pwForm.newPw.length < 6 ? '#EF4444' : pwForm.newPw.length < 10 ? '#F59E0B' : '#10B981', margin: '3px 0 0', fontWeight: '600' }}>
                        {pwForm.newPw.length < 6 ? 'Weak' : pwForm.newPw.length < 10 ? 'Medium' : 'Strong'}
                      </p>
                    </div>
                  )}
                  {field.key === 'confirm' && pwForm.confirm && pwForm.confirm === pwForm.newPw && !pwErrors.confirm && (
                    <p style={{ fontSize: '11px', color: '#10B981', margin: '4px 0 0', display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <CheckCircle size={11} />Passwords match
                    </p>
                  )}
                </div>
              ))}
            </div>
            <div style={{ padding: '16px 24px', borderTop: '1px solid var(--border)', display: 'flex', gap: '10px', background: 'var(--surface-2)' }}>
              <button className="btn-secondary" style={{ flex: 1, justifyContent: 'center' }} onClick={() => { setShowPasswordModal(false); setPwForm({ current: '', newPw: '', confirm: '' }); setPwErrors({}); }}>Cancel</button>
              <button className="btn-primary" style={{ flex: 1, justifyContent: 'center' }} onClick={handleChangePassword} disabled={isChangingPw}>
                {isChangingPw ? <><Loader2 size={14} style={{ animation: 'spin 0.7s linear infinite' }} />Changing...</> : <><Lock size={14} />Change Password</>}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
