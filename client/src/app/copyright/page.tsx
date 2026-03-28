'use client';

import Link from 'next/link';
import { Scale, ArrowLeft, Globe, FileCheck, Info } from 'lucide-react';

const sections = [
  {
    icon: Globe,
    title: '1. Ownership',
    content: 'All content on the QanoonBridge platform, including but not limited to the source code, user interface design, logos, and case management framework, is the intellectual property of the QanoonBridge development team and its contributors.',
    list: null,
  },
  {
    icon: FileCheck,
    title: '2. Usage of Content',
    content: 'The following usage permissions apply:',
    list: [
      'Citizens may download their own case documents for legal purposes.',
      'Lawyers are permitted to use platform resources for authorized case management only.',
      'Reproduction or redistribution of any part of this platform without explicit authorization is strictly prohibited.',
    ],
  },
  {
    icon: Info,
    title: '3. Jurisdiction',
    content: 'QanoonBridge operates under the legal framework of Pakistan. All legal matters arising from the use of this platform shall be subject to the laws and court jurisdictions of Pakistan.',
    list: null,
  },
];

export default function Copyright() {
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

      <div style={{ maxWidth: '800px', margin: '0 auto', padding: '48px 24px' }}>
        {/* Page Header */}
        <div style={{ marginBottom: '36px', paddingBottom: '24px', borderBottom: '1px solid #e5e7eb' }}>
          <h1 style={{ fontSize: '24px', fontWeight: '700', color: '#111827', margin: '0 0 8px', letterSpacing: '-0.01em' }}>
            Copyright & Legal Notice
          </h1>
          <p style={{ fontSize: '13px', color: '#6b7280', margin: 0 }}>
            Last updated: March 2026 — QanoonBridge Pakistan
          </p>
        </div>

        {/* Sections */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
          {sections.map(({ icon: Icon, title, content, list }) => (
            <div key={title}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
                <div style={{ width: '28px', height: '28px', background: '#f0faf4', borderRadius: '6px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <Icon size={14} color="#01411C" />
                </div>
                <h2 style={{ fontSize: '15px', fontWeight: '600', color: '#111827', margin: 0 }}>{title}</h2>
              </div>
              <div style={{ paddingLeft: '38px' }}>
                <p style={{ fontSize: '14px', color: '#4b5563', lineHeight: '1.7', margin: '0 0 8px' }}>{content}</p>
                {list && (
                  <ul style={{ margin: 0, paddingLeft: '16px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    {list.map((item, i) => (
                      <li key={i} style={{ fontSize: '14px', color: '#4b5563', lineHeight: '1.6' }}>{item}</li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div style={{ marginTop: '48px', paddingTop: '24px', borderTop: '1px solid #e5e7eb', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: '12px', color: '#9ca3af' }}>© 2026 QanoonBridge Pakistan. All Rights Reserved.</span>
          <div style={{ display: 'flex', gap: '12px' }}>
            <Link href="/privacy-policy" style={{ fontSize: '12px', color: '#01411C', textDecoration: 'none' }}>Privacy Policy</Link>
            <Link href="/contact" style={{ fontSize: '12px', color: '#01411C', textDecoration: 'none' }}>Contact</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
