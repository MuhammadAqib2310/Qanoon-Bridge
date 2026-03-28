'use client';

import Link from 'next/link';
import { Scale, Users, MapPin, TrendingUp, Shield, FileText, CheckCircle, ArrowRight, Globe, Landmark } from 'lucide-react';

export default function Home() {
  return (
    <div style={{ minHeight: '100vh', background: '#ffffff' }}>
      {/* Navigation */}
      <nav style={{
        borderBottom: '1px solid #e5e7eb', background: '#ffffff',
        position: 'sticky', top: 0, zIndex: 50
      }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 24px', height: '60px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: '10px', textDecoration: 'none' }}>
            <div style={{ width: '32px', height: '32px', background: '#01411C', borderRadius: '6px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Scale size={16} color="white" />
            </div>
            <span style={{ fontSize: '15px', fontWeight: '700', color: '#01411C' }}>QanoonBridge</span>
          </Link>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Link href="/contact" style={{ padding: '8px 14px', fontSize: '13px', fontWeight: '500', color: '#374151', textDecoration: 'none' }}>
              Contact
            </Link>
            <Link href="/privacy-policy" style={{ padding: '8px 14px', fontSize: '13px', fontWeight: '500', color: '#374151', textDecoration: 'none' }}>
              Privacy
            </Link>
            <Link href="/login" style={{
              padding: '8px 16px', background: '#f9fafb', border: '1px solid #e5e7eb',
              borderRadius: '6px', fontSize: '13px', fontWeight: '500', color: '#374151',
              textDecoration: 'none'
            }}>
              Sign In
            </Link>
            <Link href="/register" style={{
              padding: '8px 16px', background: '#01411C', borderRadius: '6px',
              fontSize: '13px', fontWeight: '500', color: '#ffffff', textDecoration: 'none'
            }}>
              Get Started
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section style={{ background: '#ffffff', padding: '80px 24px 60px' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <div style={{ maxWidth: '720px' }}>
            <div style={{
              display: 'inline-flex', alignItems: 'center', gap: '8px',
              padding: '6px 12px', background: '#f0faf4', border: '1px solid #dcf5e7',
              borderRadius: '4px', marginBottom: '24px'
            }}>
              <Landmark size={13} color="#01411C" />
              <span style={{ fontSize: '12px', fontWeight: '600', color: '#01411C', letterSpacing: '0.03em' }}>
                Digital Legal Portal of Pakistan
              </span>
            </div>

            <h1 style={{
              fontSize: '48px', fontWeight: '700', color: '#111827',
              lineHeight: '1.15', letterSpacing: '-0.02em', margin: '0 0 20px'
            }}>
              Legal Access,<br />
              <span style={{ color: '#01411C' }}>Simplified.</span>
            </h1>

            <p style={{
              fontSize: '17px', color: '#6b7280', lineHeight: '1.7',
              margin: '0 0 36px', maxWidth: '560px'
            }}>
              A centralized, government-aligned platform connecting citizens with verified legal practitioners.
              Case aggregation, jurisdiction matching, and digital filings — all in one place.
            </p>

            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
              <Link href="/register?role=citizen" style={{
                display: 'inline-flex', alignItems: 'center', gap: '8px',
                padding: '12px 24px', background: '#01411C', borderRadius: '6px',
                fontSize: '14px', fontWeight: '600', color: '#ffffff', textDecoration: 'none'
              }}>
                <FileText size={15} />
                Submit a Case
                <ArrowRight size={15} />
              </Link>
              <Link href="/register?role=lawyer" style={{
                display: 'inline-flex', alignItems: 'center', gap: '8px',
                padding: '12px 24px', background: '#ffffff', border: '1px solid #e5e7eb',
                borderRadius: '6px', fontSize: '14px', fontWeight: '600', color: '#374151',
                textDecoration: 'none'
              }}>
                <Shield size={15} />
                Join as Lawyer
                <ArrowRight size={15} />
              </Link>
            </div>

            <div style={{ display: 'flex', gap: '24px', marginTop: '36px' }}>
              {[
                { icon: CheckCircle, text: 'Verified Advocates' },
                { icon: Shield, text: 'Secure Data Isolation' },
                { icon: Globe, text: 'National Coverage' },
              ].map(({ icon: Icon, text }, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Icon size={14} color="#01411C" />
                  <span style={{ fontSize: '12px', fontWeight: '500', color: '#6b7280' }}>{text}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Stats Bar */}
      <section style={{ background: '#f9fafb', borderTop: '1px solid #e5e7eb', borderBottom: '1px solid #e5e7eb', padding: '32px 24px' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '24px' }}>
          {[
            { label: 'Active Legal Cases', value: '15,000+' },
            { label: 'Verified Lawyers', value: '2,500+' },
            { label: 'Districts Served', value: '140+' },
            { label: 'Platform Uptime', value: '99.9%' },
          ].map((stat, i) => (
            <div key={i} style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '28px', fontWeight: '700', color: '#01411C', marginBottom: '4px' }}>
                {stat.value}
              </div>
              <div style={{ fontSize: '12px', color: '#6b7280', fontWeight: '500' }}>{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section style={{ padding: '72px 24px', background: '#ffffff' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <div style={{ marginBottom: '48px' }}>
            <h2 style={{ fontSize: '28px', fontWeight: '700', color: '#111827', margin: '0 0 8px', letterSpacing: '-0.01em' }}>
              Core Platform Features
            </h2>
            <p style={{ fontSize: '15px', color: '#6b7280', margin: 0 }}>
              Built for reliability, legal integrity, and national scale.
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '20px' }}>
            {[
              {
                icon: Scale,
                title: 'Case Management',
                description: 'Full lifecycle tracking from submission to resolution with complete audit trails.',
              },
              {
                icon: Users,
                title: 'Identity Verification',
                description: 'Rigorous onboarding for legal professionals through bar license validation.',
              },
              {
                icon: MapPin,
                title: 'Geospatial Matching',
                description: 'Automated jurisdiction detection to connect users with localized legal aid.',
              },
              {
                icon: TrendingUp,
                title: 'Case Aggregation',
                description: 'Intelligent grouping of similar issues for collective legal representation.',
              },
            ].map(({ icon: Icon, title, description }) => (
              <div key={title} style={{
                padding: '24px', background: '#ffffff', border: '1px solid #e5e7eb',
                borderRadius: '8px'
              }}>
                <div style={{
                  width: '36px', height: '36px', background: '#f0faf4', borderRadius: '6px',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '16px'
                }}>
                  <Icon size={18} color="#01411C" />
                </div>
                <h3 style={{ fontSize: '14px', fontWeight: '600', color: '#111827', margin: '0 0 8px' }}>{title}</h3>
                <p style={{ fontSize: '13px', color: '#6b7280', margin: 0, lineHeight: '1.6' }}>{description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Green CTA Section — 25% green accent */}
      <section style={{ padding: '64px 24px', background: '#f9fafb', borderTop: '1px solid #e5e7eb' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <div style={{
            background: '#01411C', borderRadius: '12px', padding: '48px',
            display: 'grid', gridTemplateColumns: '1fr auto', gap: '48px', alignItems: 'center'
          }}>
            <div>
              <h2 style={{ fontSize: '28px', fontWeight: '700', color: '#ffffff', margin: '0 0 12px', letterSpacing: '-0.01em' }}>
                National Geofencing System
              </h2>
              <p style={{ fontSize: '15px', color: 'rgba(255,255,255,0.75)', margin: '0 0 24px', lineHeight: '1.6' }}>
                Pakistan's first district-specific lawyer matching platform. Province-level jurisdictions,
                proximity-based legal expert ranking, and real-time judicial analysis.
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {['Province & City Level Jurisdictions', 'Proximity-based Legal Expert Ranking', 'Real-time Judicial Heatmap Analysis'].map((item, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div style={{ width: '5px', height: '5px', background: '#4ade80', borderRadius: '50%', flexShrink: 0 }} />
                    <span style={{ fontSize: '13px', color: 'rgba(255,255,255,0.85)' }}>{item}</span>
                  </div>
                ))}
              </div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', flexShrink: 0 }}>
              <Link href="/register?role=citizen" style={{
                display: 'inline-flex', alignItems: 'center', gap: '8px',
                padding: '12px 24px', background: '#ffffff', borderRadius: '6px',
                fontSize: '14px', fontWeight: '600', color: '#01411C', textDecoration: 'none',
                whiteSpace: 'nowrap'
              }}>
                <FileText size={14} />
                File a Case Now
              </Link>
              <Link href="/login" style={{
                display: 'inline-flex', alignItems: 'center', gap: '8px', justifyContent: 'center',
                padding: '12px 24px', background: 'rgba(255,255,255,0.12)', borderRadius: '6px',
                fontSize: '14px', fontWeight: '600', color: '#ffffff', textDecoration: 'none',
                border: '1px solid rgba(255,255,255,0.2)'
              }}>
                Sign In to Portal
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer style={{ background: '#ffffff', borderTop: '1px solid #e5e7eb', padding: '40px 24px 24px' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', gap: '40px', marginBottom: '32px' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
                <div style={{ width: '28px', height: '28px', background: '#01411C', borderRadius: '5px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Scale size={14} color="white" />
                </div>
                <span style={{ fontSize: '14px', fontWeight: '700', color: '#01411C' }}>QanoonBridge</span>
              </div>
              <p style={{ fontSize: '13px', color: '#6b7280', maxWidth: '320px', lineHeight: '1.6', margin: 0 }}>
                The official digital gateway for legal empowerment in Pakistan. Bridging citizens and the legal system with integrity.
              </p>
            </div>
            <div>
              <h4 style={{ fontSize: '11px', fontWeight: '600', color: '#111827', textTransform: 'uppercase', letterSpacing: '0.08em', margin: '0 0 14px' }}>
                Portal
              </h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {[
                  { label: 'Sign In', href: '/login' },
                  { label: 'Register', href: '/register' },
                  { label: 'Contact', href: '/contact' },
                ].map(({ label, href }) => (
                  <Link key={href} href={href} style={{ fontSize: '13px', color: '#6b7280', textDecoration: 'none' }}>
                    {label}
                  </Link>
                ))}
              </div>
            </div>
            <div>
              <h4 style={{ fontSize: '11px', fontWeight: '600', color: '#111827', textTransform: 'uppercase', letterSpacing: '0.08em', margin: '0 0 14px' }}>
                Legal
              </h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {[
                  { label: 'Privacy Policy', href: '/privacy-policy' },
                  { label: 'Copyright', href: '/copyright' },
                ].map(({ label, href }) => (
                  <Link key={href} href={href} style={{ fontSize: '13px', color: '#6b7280', textDecoration: 'none' }}>
                    {label}
                  </Link>
                ))}
              </div>
            </div>
          </div>
          <div style={{ borderTop: '1px solid #e5e7eb', paddingTop: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '12px', color: '#9ca3af' }}>
              © 2026 QanoonBridge Pakistan. All Rights Reserved.
            </span>
            <span style={{ fontSize: '12px', color: '#9ca3af' }}>
              Built with integrity for the people of Pakistan
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
