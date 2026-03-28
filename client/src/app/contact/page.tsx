'use client';

import Link from 'next/link';
import { Scale, Phone, Mail, Clock, MapPin, ArrowLeft, Send } from 'lucide-react';
import { useState } from 'react';

export default function Contact() {
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  const contactInfo = [
    { icon: Phone, label: 'Legal Helpline', value: '+92 42 111-QANOON' },
    { icon: Mail, label: 'Email', value: 'support@qanoonbridge.com' },
    { icon: Clock, label: 'Office Hours', value: 'Mon–Fri, 09:00–17:00 PKT' },
    { icon: MapPin, label: 'Address', value: 'Gulberg III, Lahore, Pakistan' },
  ];

  return (
    <div style={{ minHeight: '100vh', background: '#ffffff' }}>
      {/* Header */}
      <header style={{ background: '#ffffff', borderBottom: '1px solid #e5e7eb', padding: '0 24px', height: '56px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: '8px', textDecoration: 'none' }}>
          <div style={{ width: '28px', height: '28px', background: '#01411C', borderRadius: '5px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Scale size={14} color="white" />
          </div>
          <span style={{ fontSize: '14px', fontWeight: '700', color: '#01411C' }}>QanoonBridge</span>
        </Link>
        <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', color: '#6b7280', textDecoration: 'none' }}>
          <ArrowLeft size={14} />
          Back to Home
        </Link>
      </header>

      <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '48px 24px' }}>
        {/* Page Title */}
        <div style={{ marginBottom: '40px' }}>
          <h1 style={{ fontSize: '28px', fontWeight: '700', color: '#111827', margin: '0 0 8px', letterSpacing: '-0.01em' }}>
            Contact Us
          </h1>
          <p style={{ fontSize: '14px', color: '#6b7280', margin: 0 }}>
            Official support channels for citizens and legal practitioners across Pakistan.
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '280px 1fr', gap: '32px' }}>
          {/* Contact Info */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {contactInfo.map(({ icon: Icon, label, value }) => (
              <div key={label} className="crm-card" style={{ padding: '16px' }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                  <div style={{ width: '30px', height: '30px', background: '#f0faf4', borderRadius: '6px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: '1px' }}>
                    <Icon size={14} color="#01411C" />
                  </div>
                  <div>
                    <p style={{ fontSize: '11px', fontWeight: '600', color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.06em', margin: '0 0 4px' }}>
                      {label}
                    </p>
                    <p style={{ fontSize: '13px', fontWeight: '500', color: '#111827', margin: 0 }}>{value}</p>
                  </div>
                </div>
              </div>
            ))}

            <div className="crm-card" style={{ padding: '16px', marginTop: '4px' }}>
              <h3 style={{ fontSize: '12px', fontWeight: '600', color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.06em', margin: '0 0 10px' }}>
                Quick Links
              </h3>
              {[
                { label: 'Privacy Policy', href: '/privacy-policy' },
                { label: 'Copyright Notice', href: '/copyright' },
                { label: 'Sign In', href: '/login' },
              ].map(({ label, href }) => (
                <Link key={href} href={href} style={{ display: 'block', fontSize: '13px', color: '#01411C', textDecoration: 'none', padding: '6px 0', borderBottom: '1px solid #f3f4f6' }}>
                  {label}
                </Link>
              ))}
            </div>
          </div>

          {/* Contact Form */}
          <div className="crm-card" style={{ padding: '28px' }}>
            {submitted ? (
              <div style={{ textAlign: 'center', padding: '48px 24px' }}>
                <div style={{ width: '48px', height: '48px', background: '#f0faf4', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
                  <Send size={20} color="#01411C" />
                </div>
                <h3 style={{ fontSize: '16px', fontWeight: '600', color: '#111827', margin: '0 0 8px' }}>Message Sent</h3>
                <p style={{ fontSize: '13px', color: '#6b7280', margin: '0 0 20px' }}>
                  We'll respond within 1–2 business days.
                </p>
                <button
                  onClick={() => setSubmitted(false)}
                  className="btn-secondary"
                >
                  Send Another
                </button>
              </div>
            ) : (
              <>
                <h2 style={{ fontSize: '16px', fontWeight: '600', color: '#111827', margin: '0 0 20px' }}>
                  Send an Inquiry
                </h2>
                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', fontWeight: '500', color: '#374151', marginBottom: '6px' }}>
                        Full Name
                      </label>
                      <input
                        type="text"
                        placeholder="Enter your name"
                        style={{
                          width: '100%', height: '36px', padding: '0 12px', boxSizing: 'border-box',
                          border: '1px solid #d1d5db', borderRadius: '6px', fontSize: '13px',
                          color: '#111827', outline: 'none', background: '#ffffff'
                        }}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', fontWeight: '500', color: '#374151', marginBottom: '6px' }}>
                        Email Address
                      </label>
                      <input
                        type="email"
                        placeholder="name@example.com"
                        style={{
                          width: '100%', height: '36px', padding: '0 12px', boxSizing: 'border-box',
                          border: '1px solid #d1d5db', borderRadius: '6px', fontSize: '13px',
                          color: '#111827', outline: 'none', background: '#ffffff'
                        }}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', fontWeight: '500', color: '#374151', marginBottom: '6px' }}>
                        Phone Number
                      </label>
                      <input
                        type="tel"
                        placeholder="+92 300 0000000"
                        style={{
                          width: '100%', height: '36px', padding: '0 12px', boxSizing: 'border-box',
                          border: '1px solid #d1d5db', borderRadius: '6px', fontSize: '13px',
                          color: '#111827', outline: 'none', background: '#ffffff'
                        }}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', fontWeight: '500', color: '#374151', marginBottom: '6px' }}>
                        Subject
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. Verification Inquiry"
                        style={{
                          width: '100%', height: '36px', padding: '0 12px', boxSizing: 'border-box',
                          border: '1px solid #d1d5db', borderRadius: '6px', fontSize: '13px',
                          color: '#111827', outline: 'none', background: '#ffffff'
                        }}
                      />
                    </div>
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: '500', color: '#374151', marginBottom: '6px' }}>
                      Message
                    </label>
                    <textarea
                      rows={5}
                      placeholder="State your inquiry clearly..."
                      style={{
                        width: '100%', padding: '10px 12px', boxSizing: 'border-box',
                        border: '1px solid #d1d5db', borderRadius: '6px', fontSize: '13px',
                        color: '#111827', outline: 'none', resize: 'vertical', background: '#ffffff',
                        fontFamily: 'inherit', lineHeight: '1.5'
                      }}
                    />
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                    <button type="submit" className="btn-primary">
                      <Send size={13} />
                      Submit Inquiry
                    </button>
                  </div>
                </form>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
