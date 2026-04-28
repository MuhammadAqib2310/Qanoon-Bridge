'use client';

import { useState } from 'react';
import { User, Mail, Phone, MapPin, Shield, Camera, Edit2, ShieldCheck, CreditCard } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { toast } from 'react-hot-toast';

export default function CitizenProfile() {
  const { user } = useAuth();
  const [isEditing, setIsEditing] = useState(false);

  const handleSave = () => {
    setIsEditing(false);
    toast.success('Profile updated successfully');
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
                display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '32px', fontWeight: '700', color: 'white'
              }}>
                {user?.full_name?.charAt(0) || 'U'}
              </div>
              <button style={{
                position: 'absolute', bottom: '-8px', right: '-8px', width: '32px', height: '32px',
                background: 'white', border: '1px solid #e5e7eb', borderRadius: '50%',
                display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
              }}>
                <Camera size={14} color="#6b7280" />
              </button>
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div>
                  <h2 style={{ fontSize: '20px', fontWeight: '700', color: '#111827', margin: '0 0 4px' }}>{user?.full_name}</h2>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span className="badge badge-green" style={{ fontSize: '10px' }}>Verified Citizen</span>
                    <span style={{ fontSize: '12px', color: '#6b7280' }}>Member since March 2026</span>
                  </div>
                </div>
                <button
                  className="btn-secondary"
                  onClick={() => isEditing ? handleSave() : setIsEditing(true)}
                >
                  <Edit2 size={14} />
                  {isEditing ? 'Save Changes' : 'Edit Profile'}
                </button>
              </div>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label style={{ fontSize: '12px', fontWeight: '600', color: '#6b7280', display: 'block', marginBottom: '6px' }}>Full Name</label>
                <div style={{ position: 'relative' }}>
                  <User size={14} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} />
                  <input
                    type="text"
                    defaultValue={user?.full_name}
                    disabled={!isEditing}
                    style={{
                      width: '100%', padding: '10px 10px 10px 32px', borderRadius: '6px',
                      border: '1px solid #e5e7eb', fontSize: '13px',
                      background: isEditing ? 'white' : '#f9fafb'
                    }}
                  />
                </div>
              </div>
              <div>
                <label style={{ fontSize: '12px', fontWeight: '600', color: '#6b7280', display: 'block', marginBottom: '6px' }}>Email Address</label>
                <div style={{ position: 'relative' }}>
                  <Mail size={14} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} />
                  <input
                    type="email"
                    defaultValue="user@example.com"
                    disabled={!isEditing}
                    style={{
                      width: '100%', padding: '10px 10px 10px 32px', borderRadius: '6px',
                      border: '1px solid #e5e7eb', fontSize: '13px',
                      background: isEditing ? 'white' : '#f9fafb'
                    }}
                  />
                </div>
              </div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label style={{ fontSize: '12px', fontWeight: '600', color: '#6b7280', display: 'block', marginBottom: '6px' }}>Phone Number</label>
                <div style={{ position: 'relative' }}>
                  <Phone size={14} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} />
                  <input
                    type="text"
                    defaultValue="+92 3XX XXXXXXX"
                    disabled={!isEditing}
                    style={{
                      width: '100%', padding: '10px 10px 10px 32px', borderRadius: '6px',
                      border: '1px solid #e5e7eb', fontSize: '13px',
                      background: isEditing ? 'white' : '#f9fafb'
                    }}
                  />
                </div>
              </div>
              <div>
                <label style={{ fontSize: '12px', fontWeight: '600', color: '#6b7280', display: 'block', marginBottom: '6px' }}>District</label>
                <div style={{ position: 'relative' }}>
                  <MapPin size={14} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} />
                  <input
                    type="text"
                    defaultValue="Lahore, Punjab"
                    disabled={!isEditing}
                    style={{
                      width: '100%', padding: '10px 10px 10px 32px', borderRadius: '6px',
                      border: '1px solid #e5e7eb', fontSize: '13px',
                      background: isEditing ? 'white' : '#f9fafb'
                    }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Security & Multi-Factor */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
          <div className="crm-card" style={{ padding: '20px' }}>
            <h3 style={{ fontSize: '14px', fontWeight: '700', color: '#111827', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <ShieldCheck size={16} color="#0F766E" />
              Account Security
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <p style={{ fontSize: '12px', fontWeight: '600', margin: 0 }}>Two-Factor Auth</p>
                  <p style={{ fontSize: '11px', color: '#6b7280', margin: 0 }}>Protect your legal documents</p>
                </div>
                <div style={{ width: '32px', height: '18px', background: '#0F766E', borderRadius: '10px', position: 'relative' }}>
                  <div style={{ width: '14px', height: '14px', background: 'white', borderRadius: '50%', position: 'absolute', right: '2px', top: '2px' }} />
                </div>
              </div>
              <button className="btn-secondary" style={{ width: '100%', justifyContent: 'center', fontSize: '12px' }}>Change Password</button>
            </div>
          </div>

          <div className="crm-card" style={{ padding: '20px' }}>
            <h3 style={{ fontSize: '14px', fontWeight: '700', color: '#111827', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <CreditCard size={16} color="#0F766E" />
              Identity Verification
            </h3>
            <p style={{ fontSize: '12px', color: '#6b7280', marginBottom: '12px' }}>CNIC Verification for government digital proceedings.</p>
            <div style={{ padding: '10px', background: 'rgba(15,118,110,0.08)', borderRadius: '6px', border: '1px solid rgba(15,118,110,0.2)', display: 'flex', gap: '8px', alignItems: 'center' }}>
              <ShieldCheck size={14} color="#0F766E" />
              <span style={{ fontSize: '11px', fontWeight: '700', color: '#0F766E' }}>Identity Validated via NADRA</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
