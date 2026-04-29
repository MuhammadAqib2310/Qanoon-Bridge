'use client';

import { useState } from 'react';
import { User, Mail, Phone, MapPin, ShieldCheck, Camera, Edit2, CreditCard, Loader2, Key } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { toast } from 'react-hot-toast';
import api from '@/services/api';
import Link from 'next/link';

export default function CitizenProfile() {
  const { user, login } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const [formData, setFormData] = useState({
    full_name: user?.full_name || '',
    phone: user?.phone || '',
  });

  const handleSave = async () => {
    if (!user) return;
    if (!formData.full_name.trim()) {
      toast.error('Name cannot be empty');
      return;
    }
    setIsSaving(true);
    try {
      await api.patch(`/users/${user.id}`, {
        full_name: formData.full_name,
        phone: formData.phone,
      });
      setIsEditing(false);
      toast.success('Profile updated successfully');
      // Refresh user data in localStorage
      const updatedUser = { ...user, full_name: formData.full_name, phone: formData.phone };
      localStorage.setItem('user', JSON.stringify(updatedUser));
    } catch (err: any) {
      toast.error(err?.response?.data?.error || 'Failed to save profile');
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    setFormData({ full_name: user?.full_name || '', phone: user?.phone || '' });
    setIsEditing(false);
  };

  return (
    <div style={{ maxWidth: '800px' }}>
      <div className="page-header">
        <h1 className="page-title">Profile Settings</h1>
        <p className="page-subtitle">Manage your personal information and security credentials</p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
        {/* Profile Card */}
        <div className="crm-card" style={{ padding: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '24px', marginBottom: '32px' }}>
            <div style={{ position: 'relative' }}>
              <div style={{
                width: '100px', height: '100px',
                background: 'linear-gradient(135deg, #0F766E, #0D9488)',
                borderRadius: '20px',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '36px', fontWeight: '700', color: 'white',
              }}>
                {user?.full_name?.charAt(0)?.toUpperCase() || 'U'}
              </div>
              <button
                style={{
                  position: 'absolute', bottom: '-8px', right: '-8px', width: '32px', height: '32px',
                  background: 'white', border: '1px solid #e5e7eb', borderRadius: '50%',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  cursor: 'pointer', boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                }}
                onClick={() => toast('Photo upload coming soon')}
              >
                <Camera size={14} color="#6b7280" />
              </button>
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div>
                  <h2 style={{ fontSize: '20px', fontWeight: '700', color: '#111827', margin: '0 0 4px' }}>
                    {user?.full_name}
                  </h2>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span className="badge badge-green" style={{ fontSize: '10px' }}>Verified Citizen</span>
                    <span style={{ fontSize: '12px', color: '#6b7280' }}>
                      Member since {user?.created_at ? new Date(user.created_at).toLocaleDateString('en-PK', { month: 'long', year: 'numeric' }) : '2026'}
                    </span>
                  </div>
                </div>
                <button
                  className={isEditing ? 'btn-primary' : 'btn-secondary'}
                  onClick={() => isEditing ? handleSave() : setIsEditing(true)}
                  disabled={isSaving}
                >
                  {isSaving ? <Loader2 size={14} className="animate-spin" /> : <Edit2 size={14} />}
                  {isSaving ? 'Saving...' : isEditing ? 'Save Changes' : 'Edit Profile'}
                </button>
              </div>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
            {/* Full Name */}
            <div>
              <label style={{ fontSize: '12px', fontWeight: '600', color: '#6b7280', display: 'block', marginBottom: '6px' }}>Full Name</label>
              <div style={{ position: 'relative' }}>
                <User size={14} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} />
                <input
                  type="text"
                  value={isEditing ? formData.full_name : (user?.full_name || '')}
                  onChange={e => setFormData(p => ({ ...p, full_name: e.target.value }))}
                  disabled={!isEditing}
                  style={{
                    width: '100%', padding: '10px 10px 10px 32px', borderRadius: '8px',
                    border: '1px solid #e5e7eb', fontSize: '13px',
                    background: isEditing ? 'white' : '#f9fafb',
                    outline: 'none', boxSizing: 'border-box',
                    transition: 'border-color 0.15s',
                  }}
                  onFocus={e => isEditing && (e.currentTarget.style.borderColor = '#0F766E')}
                  onBlur={e => (e.currentTarget.style.borderColor = '#e5e7eb')}
                />
              </div>
            </div>

            {/* Email — read only */}
            <div>
              <label style={{ fontSize: '12px', fontWeight: '600', color: '#6b7280', display: 'block', marginBottom: '6px' }}>Email Address</label>
              <div style={{ position: 'relative' }}>
                <Mail size={14} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} />
                <input
                  type="email"
                  value={user?.email || ''}
                  disabled={true}
                  title="Contact support to change your email"
                  style={{
                    width: '100%', padding: '10px 10px 10px 32px', borderRadius: '8px',
                    border: '1px solid #e5e7eb', fontSize: '13px',
                    background: '#f9fafb', cursor: 'not-allowed', boxSizing: 'border-box',
                  }}
                />
              </div>
            </div>

            {/* Phone */}
            <div>
              <label style={{ fontSize: '12px', fontWeight: '600', color: '#6b7280', display: 'block', marginBottom: '6px' }}>Phone Number</label>
              <div style={{ position: 'relative' }}>
                <Phone size={14} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} />
                <input
                  type="text"
                  value={isEditing ? formData.phone : (user?.phone || 'Not set')}
                  onChange={e => setFormData(p => ({ ...p, phone: e.target.value }))}
                  disabled={!isEditing}
                  placeholder="+92 3XX XXXXXXX"
                  style={{
                    width: '100%', padding: '10px 10px 10px 32px', borderRadius: '8px',
                    border: '1px solid #e5e7eb', fontSize: '13px',
                    background: isEditing ? 'white' : '#f9fafb',
                    outline: 'none', boxSizing: 'border-box',
                    transition: 'border-color 0.15s',
                  }}
                  onFocus={e => isEditing && (e.currentTarget.style.borderColor = '#0F766E')}
                  onBlur={e => (e.currentTarget.style.borderColor = '#e5e7eb')}
                />
              </div>
            </div>

            {/* Role */}
            <div>
              <label style={{ fontSize: '12px', fontWeight: '600', color: '#6b7280', display: 'block', marginBottom: '6px' }}>Account Type</label>
              <div style={{ position: 'relative' }}>
                <MapPin size={14} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} />
                <input
                  type="text"
                  value="Citizen"
                  disabled={true}
                  style={{
                    width: '100%', padding: '10px 10px 10px 32px', borderRadius: '8px',
                    border: '1px solid #e5e7eb', fontSize: '13px',
                    background: '#f9fafb', cursor: 'not-allowed', boxSizing: 'border-box',
                  }}
                />
              </div>
            </div>
          </div>

          {isEditing && (
            <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
              <button className="btn-secondary" style={{ flex: 1, justifyContent: 'center' }} onClick={handleCancel}>
                Cancel
              </button>
              <button className="btn-primary" style={{ flex: 1, justifyContent: 'center' }} onClick={handleSave} disabled={isSaving}>
                {isSaving ? <><Loader2 size={13} className="animate-spin" />Saving...</> : 'Save Changes'}
              </button>
            </div>
          )}
        </div>

        {/* Security & Verification */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
          <div className="crm-card" style={{ padding: '20px' }}>
            <h3 style={{ fontSize: '14px', fontWeight: '700', color: '#111827', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <ShieldCheck size={16} color="#0F766E" />
              Account Security
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <p style={{ fontSize: '12px', fontWeight: '600', margin: 0 }}>Password</p>
                  <p style={{ fontSize: '11px', color: '#6b7280', margin: 0 }}>Last changed: Unknown</p>
                </div>
                <Link
                  href="/forgot-password"
                  style={{
                    display: 'flex', alignItems: 'center', gap: '5px',
                    padding: '6px 12px', borderRadius: '6px',
                    background: '#f9fafb', border: '1px solid #e5e7eb',
                    fontSize: '12px', fontWeight: '600', color: '#374151',
                    textDecoration: 'none', cursor: 'pointer',
                  }}
                >
                  <Key size={12} />
                  Change
                </Link>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <p style={{ fontSize: '12px', fontWeight: '600', margin: 0 }}>Two-Factor Auth</p>
                  <p style={{ fontSize: '11px', color: '#6b7280', margin: 0 }}>Protect your account</p>
                </div>
                <div style={{ width: '36px', height: '20px', background: '#0F766E', borderRadius: '10px', position: 'relative', cursor: 'pointer' }}>
                  <div style={{ width: '14px', height: '14px', background: 'white', borderRadius: '50%', position: 'absolute', right: '3px', top: '3px' }} />
                </div>
              </div>
            </div>
          </div>

          <div className="crm-card" style={{ padding: '20px' }}>
            <h3 style={{ fontSize: '14px', fontWeight: '700', color: '#111827', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <CreditCard size={16} color="#0F766E" />
              Identity Verification
            </h3>
            <p style={{ fontSize: '12px', color: '#6b7280', marginBottom: '12px' }}>
              CNIC verification for government digital proceedings.
            </p>
            <div style={{
              padding: '10px', background: user?.is_verified ? 'rgba(15,118,110,0.08)' : '#fefce8',
              borderRadius: '6px',
              border: `1px solid ${user?.is_verified ? 'rgba(15,118,110,0.2)' : '#fde68a'}`,
              display: 'flex', gap: '8px', alignItems: 'center',
            }}>
              <ShieldCheck size={14} color={user?.is_verified ? '#0F766E' : '#92400E'} />
              <span style={{ fontSize: '11px', fontWeight: '700', color: user?.is_verified ? '#0F766E' : '#92400E' }}>
                {user?.is_verified ? 'Identity Validated' : 'Verification Pending'}
              </span>
            </div>
          </div>
        </div>

        {/* Danger Zone */}
        <div className="crm-card" style={{ padding: '20px', borderColor: '#fecaca' }}>
          <h3 style={{ fontSize: '14px', fontWeight: '700', color: '#dc2626', marginBottom: '8px' }}>Danger Zone</h3>
          <p style={{ fontSize: '12px', color: '#6b7280', marginBottom: '16px' }}>
            Once you delete your account, all your cases and data will be permanently removed.
          </p>
          <button
            className="btn-secondary"
            style={{ borderColor: '#fecaca', color: '#dc2626' }}
            onClick={() => toast.error('Account deletion requires contacting support@qanoonbridge.com')}
          >
            Delete Account
          </button>
        </div>
      </div>
    </div>
  );
}
