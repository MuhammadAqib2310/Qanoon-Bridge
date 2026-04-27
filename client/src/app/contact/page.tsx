'use client';

import Link from 'next/link';
import { Scale, Phone, Mail, Clock, MapPin, ArrowLeft, Send, Shield } from 'lucide-react';
import { useState } from 'react';

const T = '#0F766E';
const N = '#0F172A';

export default function Contact() {
  const [submitted, setSubmitted] = useState(false);

  const contactInfo = [
    { icon: Phone, label: 'Legal Helpline', value: '+92 42 111-QANOON' },
    { icon: Mail, label: 'Email', value: 'support@qanoonbridge.com' },
    { icon: Clock, label: 'Office Hours', value: 'Mon–Fri, 09:00–17:00 PKT' },
    { icon: MapPin, label: 'Address', value: 'Gulberg III, Lahore, Pakistan' },
  ];

  const inputStyle = {
    width: '100%', height: '40px', padding: '0 12px', boxSizing: 'border-box' as const,
    border: `1.5px solid var(--border)`, borderRadius: 'var(--radius-sm)', fontSize: '13px',
    color: 'var(--text-primary)', outline: 'none', background: 'var(--surface)',
    fontFamily: 'var(--font-sans)', transition: 'border-color 0.15s',
  };

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', fontFamily: 'var(--font-sans)' }}>

      {/* Header */}
      <header style={{
        background: 'var(--surface)', borderBottom: '1px solid var(--border)',
        padding: '0 24px', height: '60px', display: 'flex', alignItems: 'center',
        justifyContent: 'space-between', boxShadow: 'var(--shadow-xs)',
        position: 'sticky', top: 0, zIndex: 40,
      }}>
        <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: '10px', textDecoration: 'none' }}>
          <div style={{ width: '32px', height: '32px', borderRadius: '8px', overflow: 'hidden', border: `2px solid ${T}`, flexShrink: 0 }}>
            <img src="/QanoonBridge.jpeg" alt="Logo" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          </div>
          <span style={{ fontSize: '15px', fontWeight: '800', color: N, letterSpacing: '-0.03em', fontFamily: 'var(--font-display)' }}>QanoonBridge</span>
        </Link>
        <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', color: 'var(--text-secondary)', textDecoration: 'none', fontWeight: '500' }}>
          <ArrowLeft size={14} />
          Back to Home
        </Link>
      </header>

      {/* Hero strip */}
      <div style={{
        background: `linear-gradient(135deg, ${N} 0%, #1E293B 60%, #0F3460 100%)`,
        padding: '48px 24px 40px', position: 'relative', overflow: 'hidden',
      }}>
        <div style={{ position: 'absolute', inset: 0, backgroundImage: `radial-gradient(circle at 80% 50%, rgba(15,118,110,0.2) 0%, transparent 55%)`, pointerEvents: 'none' }} />
        <div style={{ maxWidth: '1100px', margin: '0 auto', position: 'relative', zIndex: 1 }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '7px', padding: '5px 14px', borderRadius: '99px', marginBottom: '16px', background: 'rgba(212,175,55,0.12)', border: '1px solid rgba(212,175,55,0.3)' }}>
            <Shield size={12} color="#D4AF37" />
            <span style={{ fontSize: '11px', fontWeight: '700', color: '#D4AF37', letterSpacing: '0.06em', textTransform: 'uppercase' }}>Official Support</span>
          </div>
          <h1 style={{ fontSize: '32px', fontWeight: '800', color: 'white', margin: '0 0 10px', letterSpacing: '-0.03em', fontFamily: 'var(--font-display)' }}>Contact Us</h1>
          <p style={{ fontSize: '15px', color: 'rgba(255,255,255,0.6)', margin: 0 }}>Official support channels for citizens and legal practitioners across Pakistan.</p>
        </div>
      </div>

      <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '40px 24px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '280px 1fr', gap: '24px' }} className="contact-grid">

          {/* Contact Info */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {contactInfo.map(({ icon: Icon, label, value }) => (
              <div key={label} className="crm-card" style={{ padding: '16px' }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                  <div style={{ width: '32px', height: '32px', background: `rgba(15,118,110,0.08)`, borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, border: `1px solid rgba(15,118,110,0.15)` }}>
                    <Icon size={14} color={T} />
                  </div>
                  <div>
                    <p style={{ fontSize: '11px', fontWeight: '700', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', margin: '0 0 4px' }}>{label}</p>
                    <p style={{ fontSize: '13px', fontWeight: '500', color: 'var(--text-primary)', margin: 0 }}>{value}</p>
                  </div>
                </div>
              </div>
            ))}

            <div className="crm-card" style={{ padding: '16px' }}>
              <h3 style={{ fontSize: '11px', fontWeight: '700', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', margin: '0 0 12px' }}>Quick Links</h3>
              {[
                { label: 'Privacy Policy', href: '/privacy-policy' },
                { label: 'Copyright Notice', href: '/copyright' },
                { label: 'Sign In', href: '/login' },
              ].map(({ label, href }) => (
                <Link key={href} href={href} style={{ display: 'block', fontSize: '13px', color: T, textDecoration: 'none', padding: '7px 0', borderBottom: '1px solid var(--border)', fontWeight: '500' }}>
                  {label}
                </Link>
              ))}
            </div>
          </div>

          {/* Contact Form */}
          <div className="crm-card" style={{ padding: '28px' }}>
            {submitted ? (
              <div style={{ textAlign: 'center', padding: '56px 24px' }}>
                <div style={{ width: '56px', height: '56px', background: `rgba(15,118,110,0.08)`, borderRadius: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px', border: `1px solid rgba(15,118,110,0.2)` }}>
                  <Send size={22} color={T} />
                </div>
                <h3 style={{ fontSize: '18px', fontWeight: '700', color: 'var(--text-primary)', margin: '0 0 8px', fontFamily: 'var(--font-display)' }}>Message Sent</h3>
                <p style={{ fontSize: '14px', color: 'var(--text-secondary)', margin: '0 0 24px' }}>We&apos;ll respond within 1–2 business days.</p>
                <button onClick={() => setSubmitted(false)} className="btn-secondary">Send Another</button>
              </div>
            ) : (
              <>
                <h2 style={{ fontSize: '17px', fontWeight: '700', color: 'var(--text-primary)', margin: '0 0 24px', fontFamily: 'var(--font-display)', letterSpacing: '-0.02em' }}>Send an Inquiry</h2>
                <form onSubmit={(e) => { e.preventDefault(); setSubmitted(true); }} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }} className="form-grid-2">
                    {[
                      { label: 'Full Name', placeholder: 'Enter your name', type: 'text' },
                      { label: 'Email Address', placeholder: 'name@example.com', type: 'email' },
                      { label: 'Phone Number', placeholder: '+92 300 0000000', type: 'tel' },
                      { label: 'Subject', placeholder: 'e.g. Verification Inquiry', type: 'text' },
                    ].map(({ label, placeholder, type }) => (
                      <div key={label}>
                        <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', color: 'var(--text-primary)', marginBottom: '6px' }}>{label}</label>
                        <input type={type} placeholder={placeholder} style={inputStyle}
                          onFocus={e => { e.currentTarget.style.borderColor = T; e.currentTarget.style.boxShadow = `0 0 0 3px rgba(15,118,110,0.12)`; }}
                          onBlur={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.boxShadow = 'none'; }}
                        />
                      </div>
                    ))}
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', color: 'var(--text-primary)', marginBottom: '6px' }}>Message</label>
                    <textarea rows={5} placeholder="State your inquiry clearly..."
                      style={{ ...inputStyle, height: 'auto', padding: '10px 12px', resize: 'vertical', lineHeight: '1.5' }}
                      onFocus={e => { e.currentTarget.style.borderColor = T; e.currentTarget.style.boxShadow = `0 0 0 3px rgba(15,118,110,0.12)`; }}
                      onBlur={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.boxShadow = 'none'; }}
                    />
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                    <button type="submit" className="btn-primary"><Send size={13} />Submit Inquiry</button>
                  </div>
                </form>
              </>
            )}
          </div>
        </div>
      </div>

      <style jsx>{`
        @media (max-width: 768px) {
          .contact-grid { grid-template-columns: 1fr !important; }
          .form-grid-2  { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  );
}
