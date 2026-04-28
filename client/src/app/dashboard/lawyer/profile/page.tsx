'use client';

import { useState } from 'react';
import {
  User, Mail, Phone, MapPin, Scale, Award, ShieldCheck, Camera,
  Edit2, Upload, FileCheck, CheckCircle, Briefcase, Hash, Star
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { toast } from 'react-hot-toast';

const SPECIALIZATIONS = [
  'Criminal Law',
  'Civil Law',
  'Family Law',
  'Corporate Law',
  'Labor Law',
  'Property Law',
  'Cyber Law',
  'Constitutional Law',
];

const COVERAGE_DISTRICTS = ['Lahore', 'Islamabad', 'Karachi', 'Multan', 'Faisalabad', 'Rawalpindi'];

export default function LawyerProfile() {
  const { user } = useAuth();
  const [isEditing, setIsEditing] = useState(false);

  const [formData, setFormData] = useState({
    full_name: user?.full_name || '',
    email: user?.email || '',
    phone: user?.phone || '+92 3XX XXXXXXX',
    specialization: 'Criminal Law',
    experience_years: '14',
    bar_license_no: 'PBC-10293-2012',
  });

  const handleSave = () => {
    setIsEditing(false);
    toast.success('Professional profile updated successfully');
  };

  const initials = (user?.full_name || 'Lawyer')
    .split(' ')
    .map((n: string) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  return (
    <div style={{ maxWidth: '1000px' }}>
      <div className="page-header" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h1 className="page-title">Practitioner Profile</h1>
          <p className="page-subtitle">Manage your professional credentials, office locations, and bar records</p>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button className="btn-secondary" onClick={() => toast.success('Profile link copied')}>
            View Public Profile
          </button>
          <button
            className="btn-primary"
            onClick={() => isEditing ? handleSave() : setIsEditing(true)}
          >
            <Edit2 size={14} />
            {isEditing ? 'Save Professional Record' : 'Edit Profile'}
          </button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: '24px' }}>
        {/* Left Column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>

          {/* Identity Card */}
          <div className="crm-card" style={{ padding: '28px' }}>
            {/* Avatar + Name */}
            <div style={{ display: 'flex', gap: '24px', marginBottom: '28px' }}>
              <div style={{ position: 'relative', flexShrink: 0 }}>
                <div style={{
                  width: '110px', height: '110px',
                  background: 'linear-gradient(135deg, #0F766E, #0D9488)',
                  borderRadius: '24px',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '36px', fontWeight: '800', color: 'white',
                  boxShadow: '0 8px 24px rgba(15,118,110,0.3)'
                }}>
                  {initials}
                </div>
                <button style={{
                  position: 'absolute', bottom: '-4px', right: '-4px', width: '36px', height: '36px',
                  background: 'white', border: '1px solid #e5e7eb', borderRadius: '50%',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  cursor: 'pointer', boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
                }}>
                  <Camera size={16} color="#0F766E" />
                </button>
              </div>
              <div style={{ flex: 1 }}>
                <h2 style={{ fontSize: '22px', fontWeight: '800', color: 'var(--text-primary)', margin: '0 0 6px' }}>
                  {user?.full_name || 'Advocate'}
                </h2>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px', flexWrap: 'wrap' }}>
                  <span style={{
                    padding: '3px 10px', borderRadius: '20px', fontSize: '11px', fontWeight: '700',
                    background: 'linear-gradient(135deg, #0F766E, #0D9488)', color: 'white'
                  }}>
                    Supreme Court Advocate
                  </span>
                  <span style={{ fontSize: '13px', color: 'var(--text-secondary)', fontWeight: '500' }}>
                    Punjab Bar Council
                  </span>
                </div>
                <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                    <Award size={13} color="#9ca3af" />
                    <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>14 Years Practice</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                    <MapPin size={13} color="#9ca3af" />
                    <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>Lahore, PK</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                    <Star size={13} fill="#fbce1c" color="#fbce1c" />
                    <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>4.9 Rating</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Form Fields */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
              {/* Full Name */}
              <div>
                <label style={{ fontSize: '12px', fontWeight: '700', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>
                  Full Name
                </label>
                <div style={{ position: 'relative' }}>
                  <User size={14} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} />
                  <input
                    type="text"
                    value={isEditing ? formData.full_name : (user?.full_name || '')}
                    onChange={e => setFormData(p => ({ ...p, full_name: e.target.value }))}
                    disabled={!isEditing}
                    style={{
                      width: '100%', padding: '11px 12px 11px 38px', borderRadius: '8px',
                      border: '1px solid var(--border)', fontSize: '13px',
                      background: isEditing ? 'white' : 'var(--bg-secondary)',
                      color: 'var(--text-primary)', boxSizing: 'border-box'
                    }}
                  />
                </div>
              </div>

              {/* Email */}
              <div>
                <label style={{ fontSize: '12px', fontWeight: '700', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>
                  Professional Email
                </label>
                <div style={{ position: 'relative' }}>
                  <Mail size={14} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} />
                  <input
                    type="email"
                    value={isEditing ? formData.email : (user?.email || '')}
                    onChange={e => setFormData(p => ({ ...p, email: e.target.value }))}
                    disabled={!isEditing}
                    style={{
                      width: '100%', padding: '11px 12px 11px 38px', borderRadius: '8px',
                      border: '1px solid var(--border)', fontSize: '13px',
                      background: isEditing ? 'white' : 'var(--bg-secondary)',
                      color: 'var(--text-primary)', boxSizing: 'border-box'
                    }}
                  />
                </div>
              </div>

              {/* Phone */}
              <div>
                <label style={{ fontSize: '12px', fontWeight: '700', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>
                  Phone Number
                </label>
                <div style={{ position: 'relative' }}>
                  <Phone size={14} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} />
                  <input
                    type="text"
                    value={isEditing ? formData.phone : (user?.phone || '+92 3XX XXXXXXX')}
                    onChange={e => setFormData(p => ({ ...p, phone: e.target.value }))}
                    disabled={!isEditing}
                    style={{
                      width: '100%', padding: '11px 12px 11px 38px', borderRadius: '8px',
                      border: '1px solid var(--border)', fontSize: '13px',
                      background: isEditing ? 'white' : 'var(--bg-secondary)',
                      color: 'var(--text-primary)', boxSizing: 'border-box'
                    }}
                  />
                </div>
              </div>

              {/* Specialization */}
              <div>
                <label style={{ fontSize: '12px', fontWeight: '700', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>
                  Specialization
                </label>
                <div style={{ position: 'relative' }}>
                  <Scale size={14} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} />
                  <select
                    value={formData.specialization}
                    onChange={e => setFormData(p => ({ ...p, specialization: e.target.value }))}
                    disabled={!isEditing}
                    style={{
                      width: '100%', padding: '11px 12px 11px 38px', borderRadius: '8px',
                      border: '1px solid var(--border)', fontSize: '13px',
                      background: isEditing ? 'white' : 'var(--bg-secondary)',
                      color: 'var(--text-primary)', boxSizing: 'border-box',
                      appearance: 'none'
                    }}
                  >
                    {SPECIALIZATIONS.map(s => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Experience */}
              <div>
                <label style={{ fontSize: '12px', fontWeight: '700', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>
                  Years of Experience
                </label>
                <div style={{ position: 'relative' }}>
                  <Briefcase size={14} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} />
                  <input
                    type="number"
                    min="0"
                    max="60"
                    value={formData.experience_years}
                    onChange={e => setFormData(p => ({ ...p, experience_years: e.target.value }))}
                    disabled={!isEditing}
                    style={{
                      width: '100%', padding: '11px 12px 11px 38px', borderRadius: '8px',
                      border: '1px solid var(--border)', fontSize: '13px',
                      background: isEditing ? 'white' : 'var(--bg-secondary)',
                      color: 'var(--text-primary)', boxSizing: 'border-box'
                    }}
                  />
                </div>
              </div>

              {/* Bar License */}
              <div>
                <label style={{ fontSize: '12px', fontWeight: '700', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>
                  Bar License No.
                </label>
                <div style={{ position: 'relative' }}>
                  <Hash size={14} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} />
                  <input
                    type="text"
                    value={formData.bar_license_no}
                    disabled={true}
                    title="Bar license number cannot be changed"
                    style={{
                      width: '100%', padding: '11px 12px 11px 38px', borderRadius: '8px',
                      border: '1px solid var(--border)', fontSize: '13px',
                      background: 'var(--bg-secondary)', color: 'var(--text-secondary)',
                      boxSizing: 'border-box', cursor: 'not-allowed'
                    }}
                  />
                </div>
              </div>
            </div>

            {isEditing && (
              <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
                <button
                  className="btn-secondary"
                  style={{ flex: 1, justifyContent: 'center' }}
                  onClick={() => setIsEditing(false)}
                >
                  Cancel
                </button>
                <button
                  className="btn-primary"
                  style={{ flex: 1, justifyContent: 'center' }}
                  onClick={handleSave}
                >
                  Save Changes
                </button>
              </div>
            )}
          </div>

          {/* Specialization Tags */}
          <div className="crm-card" style={{ padding: '24px' }}>
            <h3 style={{ fontSize: '14px', fontWeight: '800', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-primary)' }}>
              <Scale size={18} color="#0F766E" />
              Practice Areas
            </h3>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
              {['Criminal Law', 'Corporate Litigation', 'Cyber Security Law', 'Property Dispute', 'Family Law'].map(tag => (
                <div key={tag} style={{
                  padding: '8px 16px', background: 'rgba(15,118,110,0.08)',
                  border: '1px solid rgba(15,118,110,0.2)',
                  borderRadius: '10px', fontSize: '13px', fontWeight: '600', color: '#0F766E'
                }}>
                  {tag}
                </div>
              ))}
              {isEditing && (
                <button style={{
                  padding: '8px 16px', background: 'white',
                  border: '1px dashed #0F766E',
                  borderRadius: '10px', fontSize: '13px', fontWeight: '600', color: '#0F766E', cursor: 'pointer'
                }}>
                  + Add Specialty
                </button>
              )}
            </div>
          </div>

          {/* Coverage Districts */}
          <div className="crm-card" style={{ padding: '24px' }}>
            <h3 style={{ fontSize: '14px', fontWeight: '800', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-primary)' }}>
              <MapPin size={18} color="#0F766E" />
              Coverage Districts
            </h3>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {COVERAGE_DISTRICTS.map(district => (
                <div key={district} style={{
                  padding: '6px 14px', background: '#f9fafb',
                  border: '1px solid var(--border)',
                  borderRadius: '8px', fontSize: '12px', fontWeight: '600',
                  color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '5px'
                }}>
                  <MapPin size={11} color="#9ca3af" />
                  {district}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Sidebar */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

          {/* Verification Status */}
          <div className="crm-card" style={{ padding: '20px' }}>
            <h3 style={{ fontSize: '14px', fontWeight: '700', marginBottom: '16px', color: 'var(--text-primary)' }}>
              Verification Status
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {[
                { label: 'Bar License', verified: true },
                { label: 'CNIC Identity', verified: true },
                { label: 'LL.M Certificate', verified: true },
                { label: 'Court Registration', verified: false },
              ].map(item => (
                <div key={item.label} style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  padding: '10px 12px', background: item.verified ? 'rgba(15,118,110,0.06)' : '#f9fafb',
                  borderRadius: '8px', border: `1px solid ${item.verified ? 'rgba(15,118,110,0.2)' : 'var(--border)'}`
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <FileCheck size={14} color={item.verified ? '#0F766E' : '#9ca3af'} />
                    <span style={{ fontSize: '12px', fontWeight: '600', color: 'var(--text-primary)' }}>{item.label}</span>
                  </div>
                  {item.verified
                    ? <CheckCircle size={14} color="#0F766E" />
                    : <span style={{ fontSize: '10px', color: '#9ca3af', fontWeight: '600' }}>PENDING</span>
                  }
                </div>
              ))}
              <button
                className="btn-secondary"
                style={{ width: '100%', justifyContent: 'center', borderStyle: 'dashed', marginTop: '4px' }}
                onClick={() => toast.success('Upload dialog opened')}
              >
                <Upload size={14} />
                Upload Certificate
              </button>
            </div>
          </div>

          {/* Professional Badge */}
          <div className="crm-card" style={{ padding: '20px', textAlign: 'center' }}>
            <p style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '16px', fontWeight: '600' }}>
              Professional Badge
            </p>
            <div style={{
              width: '80px', height: '80px', margin: '0 auto 16px',
              background: 'linear-gradient(135deg, #0F766E, #0D9488)',
              borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: '0 8px 24px rgba(15,118,110,0.3)'
            }}>
              <Award size={40} color="white" />
            </div>
            <p style={{ fontSize: '15px', fontWeight: '800', color: 'var(--text-primary)', margin: '0 0 4px' }}>Verified Elite</p>
            <p style={{ fontSize: '11px', color: 'var(--text-secondary)', margin: '0 0 16px' }}>Top 5% Practitioners</p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '16px' }}>
              <div style={{ textAlign: 'center' }}>
                <p style={{ fontSize: '18px', fontWeight: '800', color: '#0F766E', margin: 0 }}>142</p>
                <p style={{ fontSize: '10px', color: 'var(--text-secondary)', margin: 0 }}>Cases</p>
              </div>
              <div style={{ width: '1px', background: 'var(--border)' }} />
              <div style={{ textAlign: 'center' }}>
                <p style={{ fontSize: '18px', fontWeight: '800', color: '#0F766E', margin: 0 }}>4.9</p>
                <p style={{ fontSize: '10px', color: 'var(--text-secondary)', margin: 0 }}>Rating</p>
              </div>
              <div style={{ width: '1px', background: 'var(--border)' }} />
              <div style={{ textAlign: 'center' }}>
                <p style={{ fontSize: '18px', fontWeight: '800', color: '#0F766E', margin: 0 }}>14</p>
                <p style={{ fontSize: '10px', color: 'var(--text-secondary)', margin: 0 }}>Years</p>
              </div>
            </div>
          </div>

          {/* NADRA Verification */}
          <div className="crm-card" style={{ padding: '16px' }}>
            <div style={{
              padding: '12px', background: 'rgba(15,118,110,0.08)',
              borderRadius: '8px', border: '1px solid rgba(15,118,110,0.2)',
              display: 'flex', gap: '10px', alignItems: 'center'
            }}>
              <ShieldCheck size={18} color="#0F766E" />
              <div>
                <p style={{ fontSize: '12px', fontWeight: '700', color: '#0F766E', margin: 0 }}>
                  Bar Council Verified
                </p>
                <p style={{ fontSize: '11px', color: 'var(--text-secondary)', margin: 0 }}>
                  Renewed · Valid 12 months
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
