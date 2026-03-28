'use client';

import { useState } from 'react';
import { User, Mail, Phone, MapPin, Scale, Award, ShieldCheck, Camera, Edit2, Upload, FileCheck, CheckCircle } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { toast } from 'react-hot-toast';

export default function LawyerProfile() {
  const { user } = useAuth();
  const [isEditing, setIsEditing] = useState(false);

  const handleSave = () => {
    setIsEditing(false);
    toast.success('Professional profile updated');
  };

  return (
    <div style={{ maxWidth: '1000px' }}>
      <div className="page-header" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h1 className="page-title">Practitioner Profile</h1>
          <p className="page-subtitle">Manage your professional credentials, office locations, and bar records</p>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button className="btn-secondary" onClick={() => toast.success('Profile link copied')}>View Public Profile</button>
          <button 
            className="btn-primary" 
            onClick={() => isEditing ? handleSave() : setIsEditing(true)}
          >
            <Edit2 size={14} />
            {isEditing ? 'Save Professional Record' : 'Edit Profile'}
          </button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: '24px' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {/* Identity Card */}
          <div className="crm-card" style={{ padding: '24px' }}>
            <div style={{ display: 'flex', gap: '24px', marginBottom: '32px' }}>
              <div style={{ position: 'relative' }}>
                <div style={{ 
                  width: '110px', height: '110px', background: '#01411C', borderRadius: '24px',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '36px', fontWeight: '800', color: 'white'
                }}>
                  {user?.full_name?.charAt(0) || 'L'}
                </div>
                <button style={{ 
                  position: 'absolute', bottom: '-4px', right: '-4px', width: '36px', height: '36px', 
                  background: 'white', border: '1px solid #e5e7eb', borderRadius: '50%',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
                }}>
                  <Camera size={16} color="#01411C" />
                </button>
              </div>
              <div style={{ flex: 1 }}>
                <h2 style={{ fontSize: '24px', fontWeight: '800', color: '#111827', margin: '0 0 6px' }}>{user?.full_name}</h2>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
                  <span className="badge badge-green" style={{ background: '#01411C', color: 'white' }}>Supreme Court Advocate</span>
                  <span style={{ fontSize: '13px', color: '#6b7280', fontWeight: '500' }}>Punjab Bar Council</span>
                </div>
                <div style={{ display: 'flex', gap: '16px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Award size={13} color="#6b7280" />
                    <span style={{ fontSize: '13px', color: '#6b7280' }}>14 Years Practice</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <MapPin size={13} color="#6b7280" />
                    <span style={{ fontSize: '13px', color: '#6b7280' }}>Lahore, PK</span>
                  </div>
                </div>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
              <div>
                <label style={{ fontSize: '12px', fontWeight: '700', color: '#111827', display: 'block', marginBottom: '8px' }}>Professional Email</label>
                <div style={{ position: 'relative' }}>
                  <Mail size={14} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} />
                  <input type="text" defaultValue="advocate.sabir@qbridge.pk" disabled={!isEditing}
                         style={{ width: '100%', padding: '12px 12px 12px 38px', borderRadius: '8px', border: '1px solid #e5e7eb', fontSize: '14px', background: isEditing ? 'white' : '#f9fafb' }} />
                </div>
              </div>
              <div>
                <label style={{ fontSize: '12px', fontWeight: '700', color: '#111827', display: 'block', marginBottom: '8px' }}>Bar ID Number</label>
                <div style={{ position: 'relative' }}>
                  <ShieldCheck size={14} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} />
                  <input type="text" defaultValue="PBC-10293-2012" disabled={true}
                         style={{ width: '100%', padding: '12px 12px 12px 38px', borderRadius: '8px', border: '1px solid #e5e7eb', fontSize: '14px', background: '#f9fafb' }} />
                </div>
              </div>
            </div>
          </div>

          {/* Specialization */}
          <div className="crm-card" style={{ padding: '24px' }}>
            <h3 style={{ fontSize: '14px', fontWeight: '800', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Scale size={18} color="#01411C" />
              Specialization & Expertise
            </h3>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
              {['Criminal Law', 'Corporate Litigation', 'Cyber Security Law', 'Property Dispute', 'Family Law'].map(tag => (
                <div key={tag} style={{ 
                  padding: '8px 16px', background: '#f0faf4', border: '1px solid #dcf5e7', 
                  borderRadius: '10px', fontSize: '13px', fontWeight: '600', color: '#01411C' 
                }}>
                  {tag}
                </div>
              ))}
              {isEditing && (
                <button style={{ 
                  padding: '8px 16px', background: 'white', border: '1px dashed #01411C', 
                  borderRadius: '10px', fontSize: '13px', fontWeight: '600', color: '#01411C', cursor: 'pointer' 
                }}>
                  + Add Specialty
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Verification Sidebar */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div className="crm-card" style={{ padding: '20px' }}>
            <h3 style={{ fontSize: '14px', fontWeight: '700', marginBottom: '16px' }}>Credential Vault</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px', background: '#f9fafb', borderRadius: '8px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <FileCheck size={16} color="#01411C" />
                  <span style={{ fontSize: '12px', fontWeight: '600' }}>Bar License</span>
                </div>
                <CheckCircle size={14} color="#01411C" />
              </div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px', background: '#f9fafb', borderRadius: '8px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <Award size={16} color="#01411C" />
                  <span style={{ fontSize: '12px', fontWeight: '600' }}>LL.M Certificate</span>
                </div>
                <CheckCircle size={14} color="#01411C" />
              </div>
              <button className="btn-secondary" style={{ width: '100%', justifyContent: 'center', borderStyle: 'dashed' }} onClick={() => toast.success('Upload dialog opened')}>
                <Upload size={14} />
                Upload New Certificate
              </button>
            </div>
          </div>

          <div className="crm-card" style={{ padding: '20px', textAlign: 'center' }}>
            <p style={{ fontSize: '12px', color: '#6b7280', marginBottom: '16px' }}>Professional Badge Status</p>
            <div style={{ 
              width: '80px', height: '80px', margin: '0 auto 16px', background: '#fef9c3', 
              borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
              border: '4px solid #fde047'
            }}>
              <Award size={40} color="#854d0e" />
            </div>
            <p style={{ fontSize: '14px', fontWeight: '800', color: '#111827', margin: 0 }}>Verified Elite</p>
            <p style={{ fontSize: '11px', color: '#6b7280', margin: 0 }}>Top 5% Practitioners</p>
          </div>
        </div>
      </div>
    </div>
  );
}
