'use client';

import Link from 'next/link';
import { ArrowLeft, Globe, FileCheck, Info, Shield } from 'lucide-react';

const T = '#0F766E';
const N = '#0F172A';

const sections = [
  { icon: Globe, title: '1. Ownership', content: 'All content on the QanoonBridge platform, including but not limited to the source code, user interface design, logos, and case management framework, is the intellectual property of the QanoonBridge development team and its contributors.', list: null },
  { icon: FileCheck, title: '2. Usage of Content', content: 'The following usage permissions apply:', list: ['Citizens may download their own case documents for legal purposes.', 'Lawyers are permitted to use platform resources for authorized case management only.', 'Reproduction or redistribution of any part of this platform without explicit authorization is strictly prohibited.'] },
  { icon: Info, title: '3. Jurisdiction', content: 'QanoonBridge operates under the legal framework of Pakistan. All legal matters arising from the use of this platform shall be subject to the laws and court jurisdictions of Pakistan.', list: null },
];

export default function Copyright() {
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
            <span style={{ fontSize: '11px', fontWeight: '700', color: '#D4AF37', letterSpacing: '0.06em', textTransform: 'uppercase' }}>Legal Notice</span>
          </div>
          <h1 style={{ fontSize: '32px', fontWeight: '800', color: 'white', margin: '0 0 10px', letterSpacing: '-0.03em', fontFamily: 'var(--font-display)' }}>Copyright & Legal Notice</h1>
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
            <Link href="/privacy-policy" style={{ fontSize: '13px', color: T, textDecoration: 'none', fontWeight: '600' }}>Privacy Policy</Link>
            <Link href="/contact" style={{ fontSize: '13px', color: T, textDecoration: 'none', fontWeight: '600' }}>Contact</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
