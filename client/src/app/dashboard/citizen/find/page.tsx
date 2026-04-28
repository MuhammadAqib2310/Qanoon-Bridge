'use client';

import { useState } from 'react';
import { Search, MapPin, Star, Shield, Filter, ChevronRight, Scale, Clock, MessageSquare } from 'lucide-react';

export default function FindLawyers() {
  const lawyers = [
    { id: 1, name: 'Adv. Sabir Ahmed', specialty: 'Criminal Law', rating: 4.9, reviews: 124, practice: '12 Years', location: 'Gulberg, Lahore', verified: true },
    { id: 2, name: 'Adv. Faiza Noor', specialty: 'Family & Civil', rating: 4.8, reviews: 89, practice: '8 Years', location: 'DHA Phase 5, Lahore', verified: true },
    { id: 3, name: 'Adv. Usman Ghani', specialty: 'Corporate Law', rating: 5.0, reviews: 45, practice: '15 Years', location: 'Model Town, Lahore', verified: true },
    { id: 4, name: 'Adv. Zoya Khan', specialty: 'Labor Laws', rating: 4.7, reviews: 67, practice: '6 Years', location: 'Johar Town, Lahore', verified: true },
  ];

  return (
    <div style={{ maxWidth: '1200px' }}>
      <div className="page-header">
        <h1 className="page-title">Find Verified Lawyers</h1>
        <p className="page-subtitle">Search for legal practitioners based on expertise and proximity</p>
      </div>

      {/* Search Header */}
      <div className="crm-card" style={{ padding: '24px', marginBottom: '24px', background: '#f8fafc', border: '1px solid var(--border)' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: '12px' }}>
          <div style={{ position: 'relative' }}>
            <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#64748b' }} />
            <input
              type="text"
              placeholder="Search by name or specialty..."
              style={{ width: '100%', padding: '12px 12px 12px 40px', borderRadius: '8px', border: '1px solid var(--border)', fontSize: '14px', background: '#ffffff', color: '#0f172a' }}
            />
          </div>
          <div style={{ position: 'relative' }}>
            <MapPin size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#64748b' }} />
            <input
              type="text"
              placeholder="Location (e.g. Lahore)..."
              style={{ width: '100%', padding: '12px 12px 12px 40px', borderRadius: '8px', border: '1px solid var(--border)', fontSize: '14px', background: '#ffffff', color: '#0f172a' }}
            />
          </div>
          <button className="btn-primary" style={{ padding: '0 24px', fontWeight: '700' }}>
            Search Aid
          </button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
        {lawyers.map((lawyer) => (
          <div key={lawyer.id} className="crm-card" style={{ padding: '20px', transition: 'transform 0.2s', cursor: 'pointer' }}
               onMouseEnter={(e) => e.currentTarget.style.borderColor = '#0F766E'}
               onMouseLeave={(e) => e.currentTarget.style.borderColor = '#e5e7eb'}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
              <div style={{ display: 'flex', gap: '16px' }}>
                <div style={{
                  width: '56px', height: '56px', background: '#f3f4f6', borderRadius: '12px',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px', fontWeight: '700'
                }}>
                  {lawyer.name.split(' ').map(n => n[0]).join('')}
                </div>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '2px' }}>
                    <h3 style={{ fontSize: '15px', fontWeight: '700', color: '#111827', margin: 0 }}>{lawyer.name}</h3>
                    {lawyer.verified && <Shield size={14} color="#0F766E" fill="rgba(15,118,110,0.15)" />}
                  </div>
                  <p style={{ fontSize: '13px', color: '#0F766E', fontWeight: '600', margin: 0 }}>{lawyer.specialty}</p>
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px', justifyContent: 'flex-end', marginBottom: '2px' }}>
                  <Star size={14} fill="#fbce1c" color="#fbce1c" />
                  <span style={{ fontSize: '13px', fontWeight: '700' }}>{lawyer.rating}</span>
                </div>
                <p style={{ fontSize: '11px', color: '#6b7280', margin: 0 }}>{lawyer.reviews} reviews</p>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px', marginBottom: '16px' }}>
              <div style={{ padding: '8px', background: '#f9fafb', borderRadius: '6px', textAlign: 'center' }}>
                <p style={{ fontSize: '10px', color: '#6b7280', margin: '0 0 2px' }}>Experience</p>
                <p style={{ fontSize: '12px', fontWeight: '700', margin: 0 }}>{lawyer.practice}</p>
              </div>
              <div style={{ padding: '8px', background: '#f9fafb', borderRadius: '6px', textAlign: 'center' }}>
                <p style={{ fontSize: '10px', color: '#6b7280', margin: '0 0 2px' }}>Location</p>
                <p style={{ fontSize: '12px', fontWeight: '700', margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{lawyer.location.split(',')[0]}</p>
              </div>
              <div style={{ padding: '8px', background: '#f9fafb', borderRadius: '6px', textAlign: 'center' }}>
                <p style={{ fontSize: '10px', color: '#6b7280', margin: '0 0 2px' }}>Avg response</p>
                <p style={{ fontSize: '12px', fontWeight: '700', margin: 0 }}>2 Hours</p>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '8px' }}>
              <button className="btn-primary" style={{ flex: 1, justifyContent: 'center' }}>
                <Scale size={14} />
                Consult Agent
              </button>
              <button className="btn-secondary" style={{ width: '40px', padding: '0', justifyContent: 'center' }}>
                <MessageSquare size={14} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
