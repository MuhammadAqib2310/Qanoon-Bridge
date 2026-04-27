'use client';

import Link from 'next/link';
import { ArrowLeft, Shield, Eye, FileText } from 'lucide-react';

const T = '#0F766E';
const N = '#0F172A';

const sections = [
  { icon: Shield, title: '1. Data Protection Overview', content: 'QanoonBridge is committed to protecting the sensitive legal and personal data of Pakistani citizens. Our platform implements multi-tenant isolation, ensuring that your data is never shared across organizations without explicit authorization.', list: null },
  { icon: Eye, title: '2. Information We Collect', content: 'During registration and case submission, we collect:', list: ['Full Name and CNIC (for identity verification)', 'Contact Information — Email and Phone', 'Geographic Location (for lawyer proximity matching)', 'Legal Case Documentation and Evidence'] },
  { icon: FileText, title: '3. Use of Information', content: 'Your data is used exclusively for:', list: ['Connecting you with verified legal practitioners in your district.', 'Analyzing legal trends for platform improvement.', 'Ensuring secure communication between clients and lawyers.'] },
];

export default function PrivacyPolicy() {
  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', fontFamily: 'var(--font-sans)' }}>

      {/* Header */}
      <header style={{ background: 'var(--surface)', borderBottom: '1px solid var(--border)', padding: '0 24px', height: '60px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', boxShadow: 'var(--shadow-xs)', position: 'sticky', top: 0, zIndex: 40 }}>
        <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: '10px', textDecoration: 'none' }}>
          <div style={{ width: '32px', height: '32px', borderRadius: '8px', overflow: 'hidden', border: `2px solid ${T}`, flexShrink: 0 }}>
            <img src="/QanoonBridge.jpeg" alt="Logo" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          </div>
          <span style={{ fontSize: '15px', fontWeight: '800', color: N, letterSpacing: '-0.03em', fontFamily: 'var(--font-display)' }}>QanoonBridge</span>
        </Link>
        <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', color: 'var(--text-secondary)', textDecoration: 'none', fontWeight: '500' }}>
          <ArrowLeft size={14} />Back to Home
        </Link>
      </header>

      {/* Hero strip */}
      <div style={{ background: `linear-gradient(135deg, ${N} 0%, #1E293B 60%, #0F3460 100%)`, padding: '48px 24px 40px', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', inset: 0, backgroundImage: `radial-gradient(circle at 80% 50%, rgba(15,118,110,0.2) 0%, transparent 55%)`, pointerEvents: 'none' }} />
        <div style={{ maxWidth: '800px', margin: '0 auto', position: 'relative', zIndex: 1 }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '7px', padding: '5px 14px', borderRadius: '99px', marginBottom: '16px', background: 'rgba(212,175,55,0.12)', border: '1px solid rgba(212,175,55,0.3)' }}>
            <Shield size={12} color="#D4AF37" />
            <span style={{ fontSize: '11px', fontWeight: '700', color: '#D4AF37', letterSpacing: '0.06em', textTransform: 'uppercase' }}>Privacy & Security</span>
          </div>
          <h1 style={{ fontSize: '32px', fontWeight: '800', color: 'white', margin: '0 0 10px', letterSpacing: '-0.03em', fontFamily: 'var(--font-display)' }}>Privacy Policy</h1>
          <p style={{ fontSize: '14px', color: 'rgba(255,255,255,0.55)', margin: 0 }}>Last updated: March 2026 — QanoonBridge Pakistan</p>
        </div>
      </div>

      <div style={{ maxWidth: '800px', margin: '0 auto', padding: '40px 24px' }}>
        <div className="crm-card" style={{ padding: '32px', marginBottom: '24px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
            {sections.map(({ icon: Icon, title, content, list }) => (
              <div key={title}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
                  <div style={{ width: '34px', height: '34px', background: `rgba(15,118,110,0.08)`, borderRadius: '9px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, border: `1px solid rgba(15,118,110,0.15)` }}>
                    <Icon size={16} color={T} />
                  </div>
                  <h2 style={{ fontSize: '15px', fontWeight: '700', color: 'var(--text-primary)', margin: 0, letterSpacing: '-0.02em' }}>{title}</h2>
                </div>
                <div style={{ paddingLeft: '46px' }}>
                  <p style={{ fontSize: '14px', color: 'var(--text-secondary)', lineHeight: '1.72', margin: '0 0 10px' }}>{content}</p>
                  {list && (
                    <ul style={{ margin: 0, paddingLeft: '18px', display: 'flex', flexDirection: 'column', gap: '7px' }}>
                      {list.map((item, i) => (
                        <li key={i} style={{ fontSize: '14px', color: 'var(--text-secondary)', lineHeight: '1.65' }}>{item}</li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
          <span style={{ fontSize: '12.5px', color: 'var(--text-muted)' }}>© 2026 QanoonBridge Pakistan. All Rights Reserved.</span>
          <div style={{ display: 'flex', gap: '16px' }}>
            <Link href="/copyright" style={{ fontSize: '13px', color: T, textDecoration: 'none', fontWeight: '600' }}>Copyright</Link>
            <Link href="/contact" style={{ fontSize: '13px', color: T, textDecoration: 'none', fontWeight: '600' }}>Contact</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
