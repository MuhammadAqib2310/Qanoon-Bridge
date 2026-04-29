'use client';

import { useState, useEffect } from 'react';
import {
  User, Mail, Phone, MapPin, Scale, Award, ShieldCheck, Camera,
  Edit2, Upload, FileCheck, CheckCircle, Briefcase, Hash, Star, Loader2
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { toast } from 'react-hot-toast';
import api from '@/services/api';

const SPECIALIZATIONS = [
  'Criminal Law', 'Civil Law', 'Family Law', 'Corporate Law',
  'Labor Law', 'Property Law', 'Cyber Law', 'Constitutional Law',
  'Tax Law', 'Immigration Law',
];

interface LawyerProfileData {
  bar_license_no?: string;
  specialization?: string;
  experience_years?: number;
  bio?: string;
  service_city?: string;
  service_district?: string;
  service_province?: string;
  verification_status?: string;
  rating?: number;
  cases_handled?: number;
  service_areas?: { id: string; city: string; district?: string; province: string; is_primary: boolean }[];
}

export default function LawyerProfile() {
  const { user } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [profileData, setProfileData] = useState<LawyerProfileData>({});

  const [formData, setFormData] = useState({
    full_name: '',
    email: '',
    phone: '',
    specialization: 'Criminal Law',
    experience_years: 0,
    bio: '',
    service_city: '',
    service_district: '',
    service_province: '',
  });

  useEffect(() => {
    if (!user) return;
    const fetchProfile = async () => {
      try {
        setIsLoading(true);
        const res = await api.get<{ lawyer: LawyerProfileData & { full_name?: string; email?: string; phone?: string } }>(`/lawyers/${user.id}`);
        const lawyer = res.data.lawyer;
        setProfileData(lawyer);
        setFormData({
          full_name: lawyer.full_name || user.full_name || '',
          email: lawyer.email || user.email || '',
          phone: lawyer.phone || user.phone || '',
          specialization: lawyer.specialization || 'Criminal Law',
          experience_years: lawyer.experience_years || 0,
          bio: lawyer.bio || '',
          service_city: lawyer.service_city || '',
          service_district: lawyer.service_district || '',
          service_province: lawyer.service_province || '',
        });
      } catch {
        // Fall back to auth user data
        setFormData(prev => ({
          ...prev,
          full_name: user.full_name || '',
          email: user.email || '',
          phone: user.phone || '',
        }));
      } finally {
        setIsLoading(false);
      }
    };
    fetchProfile();
  }, [user]);

  const handleSave = async () => {
    if (!user) return;
    setIsSaving(true);
    try {
      await api.patch(`/lawyers/${user.id}`, {
        bio: formData.bio,
        specialization: formData.specialization,
        experience_years: Number(formData.experience_years),
        service_city: formData.service_city,
        service_district: formData.service_district,
        service_province: formData.service_province,
      });
      setIsEditing(false);
      toast.success('Professional profile updated successfully');
    } catch {
      toast.error('Failed to save profile. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  const initials = (formData.full_name || 'Lawyer')
    .split(' ')
    .map((n: string) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  const verificationStatus = profileData.verification_status || 'pending';
  const isVerified = verificationStatus === 'verified';

  if (isLoading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '80px', gap: '10px', color: '#6b7280' }}>
        <Loader2 size={20} className="animate-spin" />
        <span>Loading profile...</span>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '1000px' }}>
      <div className="page-header" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h1 className="page-title">Practitioner Profile</h1>
          <p className="page-subtitle">Manage your professional credentials, office locations, and bar records</p>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button
            className="btn-primary"
            onClick={() => isEditing ? handleSave() : setIsEditing(true)}
            disabled={isSaving}
          >
            {isSaving ? <Loader2 size={14} className="animate-spin" /> : <Edit2 size={14} />}
            {isSaving ? 'Saving...' : isEditing ? 'Save Professional Record' : 'Edit Profile'}
          </button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: '24px' }}>
        {/* Left Column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>

          {/* Identity Card */}
          <div className="crm-card" style={{ padding: '28px' }}>
            <div style={{ display: 'flex', gap: '24px', marginBottom: '28px' }}>
              <div style={{ position: 'relative', flexShrink: 0 }}>
                <div style={{
                  width: '110px', height: '110px',
                  background: 'linear-gradient(135deg, #0F766E, #0D9488)',
                  borderRadius: '24px',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '36px', fontWeight: '800', color: 'white',
                  boxShadow: '0 8px 24px rgba(15,118,110,0.3)',
                }}>
                  {initials}
                </div>
                <button style={{
                  position: 'absolute', bottom: '-4px', right: '-4px', width: '36px', height: '36px',
                  background: 'white', border: '1px solid #e5e7eb', borderRadius: '50%',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  cursor: 'pointer', boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                }} onClick={() => toast('Photo upload coming soon')}>
                  <Camera size={16} color="#0F766E" />
                </button>
              </div>
              <div style={{ flex: 1 }}>
                <h2 style={{ fontSize: '22px', fontWeight: '800', color: 'var(--text-primary)', margin: '0 0 6px' }}>
                  {formData.full_name || 'Advocate'}
                </h2>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px', flexWrap: 'wrap' }}>
                  <span style={{
                    padding: '3px 10px', borderRadius: '20px', fontSize: '11px', fontWeight: '700',
                    background: isVerified ? 'linear-gradient(135deg, #0F766E, #0D9488)' : '#f3f4f6',
                    color: isVerified ? 'white' : '#6b7280',
                  }}>
                    {isVerified ? 'Verified Advocate' : 'Pending Verification'}
                  </span>
                  {formData.service_province && (
                    <span style={{ fontSize: '13px', color: 'var(--text-secondary)', fontWeight: '500' }}>
                      {formData.service_province} Bar Council
                    </span>
                  )}
                </div>
                <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
                  {formData.experience_years > 0 && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                      <Award size={13} color="#9ca3af" />
                      <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>{formData.experience_years} Years Practice</span>
                    </div>
                  )}
                  {formData.service_city && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                      <MapPin size={13} color="#9ca3af" />
                      <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>{formData.service_city}</span>
                    </div>
                  )}
                  {profileData.rating && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                      <Star size={13} fill="#fbce1c" color="#fbce1c" />
                      <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>{profileData.rating} Rating</span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Form Fields */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
              {/* Full Name */}
              <div>
                <label style={{ fontSize: '12px', fontWeight: '700', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Full Name</label>
                <div style={{ position: 'relative' }}>
                  <User size={14} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} />
                  <input
                    type="text"
                    value={formData.full_name}
                    disabled={true}
                    title="Contact support to change your name"
                    style={{ width: '100%', padding: '11px 12px 11px 38px', borderRadius: '8px', border: '1px solid var(--border)', fontSize: '13px', background: 'var(--bg-secondary)', color: 'var(--text-primary)', boxSizing: 'border-box', cursor: 'not-allowed' }}
                  />
                </div>
              </div>

              {/* Email */}
              <div>
                <label style={{ fontSize: '12px', fontWeight: '700', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Professional Email</label>
                <div style={{ position: 'relative' }}>
                  <Mail size={14} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} />
                  <input
                    type="email"
                    value={formData.email}
                    disabled={true}
                    title="Contact support to change your email"
                    style={{ width: '100%', padding: '11px 12px 11px 38px', borderRadius: '8px', border: '1px solid var(--border)', fontSize: '13px', background: 'var(--bg-secondary)', color: 'var(--text-primary)', boxSizing: 'border-box', cursor: 'not-allowed' }}
                  />
                </div>
              </div>

              {/* Phone */}
              <div>
                <label style={{ fontSize: '12px', fontWeight: '700', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Phone Number</label>
                <div style={{ position: 'relative' }}>
                  <Phone size={14} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} />
                  <input
                    type="text"
                    value={formData.phone}
                    disabled={true}
                    style={{ width: '100%', padding: '11px 12px 11px 38px', borderRadius: '8px', border: '1px solid var(--border)', fontSize: '13px', background: 'var(--bg-secondary)', color: 'var(--text-primary)', boxSizing: 'border-box', cursor: 'not-allowed' }}
                  />
                </div>
              </div>

              {/* Specialization */}
              <div>
                <label style={{ fontSize: '12px', fontWeight: '700', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Specialization</label>
                <div style={{ position: 'relative' }}>
                  <Scale size={14} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} />
                  <select
                    value={formData.specialization}
                    onChange={e => setFormData(p => ({ ...p, specialization: e.target.value }))}
                    disabled={!isEditing}
                    style={{ width: '100%', padding: '11px 12px 11px 38px', borderRadius: '8px', border: '1px solid var(--border)', fontSize: '13px', background: isEditing ? 'white' : 'var(--bg-secondary)', color: 'var(--text-primary)', boxSizing: 'border-box', appearance: 'none' }}
                  >
                    {SPECIALIZATIONS.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
              </div>

              {/* Experience */}
              <div>
                <label style={{ fontSize: '12px', fontWeight: '700', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Years of Experience</label>
                <div style={{ position: 'relative' }}>
                  <Briefcase size={14} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} />
                  <input
                    type="number"
                    min="0"
                    max="60"
                    value={formData.experience_years}
                    onChange={e => setFormData(p => ({ ...p, experience_years: parseInt(e.target.value) || 0 }))}
                    disabled={!isEditing}
                    style={{ width: '100%', padding: '11px 12px 11px 38px', borderRadius: '8px', border: '1px solid var(--border)', fontSize: '13px', background: isEditing ? 'white' : 'var(--bg-secondary)', color: 'var(--text-primary)', boxSizing: 'border-box' }}
                  />
                </div>
              </div>

              {/* Bar License */}
              <div>
                <label style={{ fontSize: '12px', fontWeight: '700', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Bar License No.</label>
                <div style={{ position: 'relative' }}>
                  <Hash size={14} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} />
                  <input
                    type="text"
                    value={profileData.bar_license_no || '—'}
                    disabled={true}
                    title="Bar license number cannot be changed"
                    style={{ width: '100%', padding: '11px 12px 11px 38px', borderRadius: '8px', border: '1px solid var(--border)', fontSize: '13px', background: 'var(--bg-secondary)', color: 'var(--text-secondary)', boxSizing: 'border-box', cursor: 'not-allowed' }}
                  />
                </div>
              </div>
            </div>

            {/* Bio */}
            {isEditing && (
              <div style={{ marginTop: '20px' }}>
                <label style={{ fontSize: '12px', fontWeight: '700', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Professional Bio</label>
                <textarea
                  value={formData.bio}
                  onChange={e => setFormData(p => ({ ...p, bio: e.target.value }))}
                  rows={3}
                  placeholder="Describe your practice and expertise..."
                  style={{ width: '100%', padding: '11px 12px', borderRadius: '8px', border: '1px solid var(--border)', fontSize: '13px', resize: 'vertical', outline: 'none', fontFamily: 'inherit', boxSizing: 'border-box' }}
                />
              </div>
            )}

            {/* Service Location */}
            {isEditing && (
              <div style={{ marginTop: '20px' }}>
                <label style={{ fontSize: '12px', fontWeight: '700', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Primary Service Location</label>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '10px' }}>
                  <input
                    type="text"
                    placeholder="City"
                    value={formData.service_city}
                    onChange={e => setFormData(p => ({ ...p, service_city: e.target.value }))}
                    style={{ padding: '10px 12px', borderRadius: '8px', border: '1px solid var(--border)', fontSize: '13px', outline: 'none' }}
                  />
                  <input
                    type="text"
                    placeholder="District"
                    value={formData.service_district}
                    onChange={e => setFormData(p => ({ ...p, service_district: e.target.value }))}
                    style={{ padding: '10px 12px', borderRadius: '8px', border: '1px solid var(--border)', fontSize: '13px', outline: 'none' }}
                  />
                  <input
                    type="text"
                    placeholder="Province"
                    value={formData.service_province}
                    onChange={e => setFormData(p => ({ ...p, service_province: e.target.value }))}
                    style={{ padding: '10px 12px', borderRadius: '8px', border: '1px solid var(--border)', fontSize: '13px', outline: 'none' }}
                  />
                </div>
              </div>
            )}

            {isEditing && (
              <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
                <button className="btn-secondary" style={{ flex: 1, justifyContent: 'center' }} onClick={() => setIsEditing(false)}>
                  Cancel
                </button>
                <button className="btn-primary" style={{ flex: 1, justifyContent: 'center' }} onClick={handleSave} disabled={isSaving}>
                  {isSaving ? <><Loader2 size={13} className="animate-spin" />Saving...</> : 'Save Changes'}
                </button>
              </div>
            )}
          </div>

          {/* Service Areas */}
          {(profileData.service_areas || []).length > 0 && (
            <div className="crm-card" style={{ padding: '24px' }}>
              <h3 style={{ fontSize: '14px', fontWeight: '800', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-primary)' }}>
                <MapPin size={18} color="#0F766E" />
                Service Areas
              </h3>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                {profileData.service_areas!.map(area => (
                  <div key={area.id} style={{
                    padding: '6px 14px', background: area.is_primary ? 'rgba(15,118,110,0.08)' : '#f9fafb',
                    border: `1px solid ${area.is_primary ? 'rgba(15,118,110,0.2)' : 'var(--border)'}`,
                    borderRadius: '8px', fontSize: '12px', fontWeight: '600',
                    color: area.is_primary ? '#0F766E' : 'var(--text-primary)',
                    display: 'flex', alignItems: 'center', gap: '5px',
                  }}>
                    <MapPin size={11} color={area.is_primary ? '#0F766E' : '#9ca3af'} />
                    {area.city}{area.district ? `, ${area.district}` : ''}
                    {area.is_primary && <span style={{ fontSize: '10px', fontWeight: '700' }}>PRIMARY</span>}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Sidebar */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* Verification Status */}
          <div className="crm-card" style={{ padding: '20px' }}>
            <h3 style={{ fontSize: '14px', fontWeight: '700', marginBottom: '16px', color: 'var(--text-primary)' }}>
              Verification Status
            </h3>
            <div style={{
              padding: '12px', borderRadius: '8px', marginBottom: '12px',
              background: isVerified ? 'rgba(15,118,110,0.08)' : '#fefce8',
              border: `1px solid ${isVerified ? 'rgba(15,118,110,0.2)' : '#fde68a'}`,
              display: 'flex', gap: '10px', alignItems: 'center',
            }}>
              <ShieldCheck size={18} color={isVerified ? '#0F766E' : '#92400E'} />
              <div>
                <p style={{ fontSize: '12px', fontWeight: '700', color: isVerified ? '#0F766E' : '#92400E', margin: 0 }}>
                  {isVerified ? 'Bar Council Verified' : 'Verification Pending'}
                </p>
                <p style={{ fontSize: '11px', color: 'var(--text-secondary)', margin: 0 }}>
                  {isVerified ? 'Your credentials are validated' : 'Admin review in progress'}
                </p>
              </div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {[
                { label: 'Bar License', verified: !!profileData.bar_license_no },
                { label: 'Identity (CNIC)', verified: isVerified },
                { label: 'Specialization', verified: !!formData.specialization },
              ].map(item => (
                <div key={item.label} style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  padding: '10px 12px', background: item.verified ? 'rgba(15,118,110,0.06)' : '#f9fafb',
                  borderRadius: '8px', border: `1px solid ${item.verified ? 'rgba(15,118,110,0.2)' : 'var(--border)'}`,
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
            </div>
          </div>

          {/* Stats */}
          <div className="crm-card" style={{ padding: '20px', textAlign: 'center' }}>
            <p style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '16px', fontWeight: '600' }}>
              Practice Statistics
            </p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '16px' }}>
              <div style={{ textAlign: 'center' }}>
                <p style={{ fontSize: '22px', fontWeight: '800', color: '#0F766E', margin: 0 }}>
                  {profileData.cases_handled || 0}
                </p>
                <p style={{ fontSize: '10px', color: 'var(--text-secondary)', margin: 0 }}>Cases</p>
              </div>
              <div style={{ width: '1px', background: 'var(--border)' }} />
              <div style={{ textAlign: 'center' }}>
                <p style={{ fontSize: '22px', fontWeight: '800', color: '#0F766E', margin: 0 }}>
                  {profileData.rating ? profileData.rating.toFixed(1) : '—'}
                </p>
                <p style={{ fontSize: '10px', color: 'var(--text-secondary)', margin: 0 }}>Rating</p>
              </div>
              <div style={{ width: '1px', background: 'var(--border)' }} />
              <div style={{ textAlign: 'center' }}>
                <p style={{ fontSize: '22px', fontWeight: '800', color: '#0F766E', margin: 0 }}>
                  {formData.experience_years || 0}
                </p>
                <p style={{ fontSize: '10px', color: 'var(--text-secondary)', margin: 0 }}>Years</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
