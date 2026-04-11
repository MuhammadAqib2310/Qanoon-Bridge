'use client';

import Link from 'next/link';
import { Scale, Users, MapPin, TrendingUp, Shield, FileText, CheckCircle, ArrowRight, Globe, Landmark, ChevronRight, Activity, Zap } from 'lucide-react';

export default function Home() {
  return (
    <div className="hero-gradient" style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Navigation */}
      <nav className="glass-nav" style={{
        position: 'sticky', top: 0, zIndex: 50, transition: 'all 0.3s ease'
      }}>
        <div className="home-nav-shell" style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 24px', height: '70px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Link href="/" className="home-brand" style={{ display: 'flex', alignItems: 'center', gap: '12px', textDecoration: 'none' }}>
            <div style={{ 
              width: '40px', height: '40px', overflow: 'hidden', borderRadius: '8px',
              display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
              border: '2px solid var(--pak-green)'
            }}>
              <img 
                src="/QanoonBridge.jpeg" 
                alt="QanoonBridge Logo" 
                style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
              />
            </div>
            <span style={{ fontSize: '18px', fontWeight: '800', color: '#0f172a', letterSpacing: '-0.02em', fontFamily: 'var(--font-display)' }}>QanoonBridge</span>
          </Link>
          <div className="home-nav-actions" style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <Link href="/contact" style={{ fontSize: '14px', fontWeight: '500', color: '#64748b', textDecoration: 'none', transition: 'color 0.2s' }}>
              Contact
            </Link>
            <Link href="/login" className="btn-secondary">
              Sign In
            </Link>
            <Link href="/register" className="btn-primary">
              Get Started
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="home-hero" style={{ padding: '100px 24px 80px', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', top: '-10%', right: '-5%', width: '500px', height: '500px', background: 'radial-gradient(circle, rgba(1,65,28,0.06) 0%, rgba(255,255,255,0) 70%)', borderRadius: '50%', zIndex: 0 }} />
        <div className="home-hero-grid" style={{ maxWidth: '1200px', margin: '0 auto', position: 'relative', zIndex: 1, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '64px', alignItems: 'center' }}>
          <div className="animate-fade-in-up">
            <div style={{
              display: 'inline-flex', alignItems: 'center', gap: '8px',
              padding: '8px 16px', background: '#f0faf4', border: '1px solid #dcf5e7',
              borderRadius: '99px', marginBottom: '24px', boxShadow: '0 2px 10px rgba(1,65,28,0.05)'
            }}>
              <Shield size={14} color="#059669" />
              <span style={{ fontSize: '13px', fontWeight: '600', color: '#059669', letterSpacing: '0.02em', textTransform: 'uppercase' }}>
                Secure Legal Portal of Pakistan
              </span>
            </div>

            <h1 className="gradient-text font-display home-hero-title" style={{
              fontSize: '64px', fontWeight: '800',
              lineHeight: '1.1', letterSpacing: '-0.03em', margin: '0 0 24px'
            }}>
              Legal Access, <br />
              <span style={{ background: 'linear-gradient(135deg, var(--pak-green) 0%, #059669 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Elevated.</span>
            </h1>

            <p className="home-hero-copy" style={{
              fontSize: '18px', color: '#64748b', lineHeight: '1.7',
              margin: '0 0 40px', maxWidth: '540px'
            }}>
              A state-of-the-art case management and lawyer matching platform. Redefining legal access with precision geofencing, verified professionals, and powerful analytics.
            </p>

            <div className="home-cta-row" style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
              <Link href="/register?role=citizen" className="btn-primary" style={{ padding: '14px 28px', fontSize: '15px' }}>
                <FileText size={18} />
                Submit a Case
                <ArrowRight size={18} />
              </Link>
              <Link href="/register?role=lawyer" className="btn-secondary" style={{ padding: '14px 28px', fontSize: '15px' }}>
                <Scale size={18} />
                Join as Professional
              </Link>
            </div>

            <div className="home-trust-row" style={{ display: 'flex', gap: '32px', marginTop: '48px', paddingTop: '32px', borderTop: '1px solid var(--border)' }}>
              {[
                { icon: CheckCircle, text: 'Verified Advocates' },
                { icon: Shield, text: 'Data Isolation' },
                { icon: Globe, text: 'National Coverage' },
              ].map(({ icon: Icon, text }, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Icon size={16} color="#059669" />
                  <span style={{ fontSize: '13px', fontWeight: '600', color: '#64748b' }}>{text}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="animate-fade-in-up delay-200" style={{ position: 'relative' }}>
            <div className="glass-card home-activity-card" style={{ padding: '32px', borderRadius: '24px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
                <h3 style={{ fontSize: '18px', fontWeight: '700', color: '#0f172a', margin: 0 }}>Recent Activities</h3>
                <Activity size={20} color="#059669" />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {[
                  { title: 'Case #4920 Assigned', time: 'Just now', type: 'match' },
                  { title: 'New Lawyer Verified - Lahore', time: '2m ago', type: 'verify' },
                  { title: 'Hearing Scheduled', time: '15m ago', type: 'update' },
                ].map((item, i) => (
                  <div key={i} className="home-activity-item" style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '16px', background: '#f8fafc', borderRadius: '12px', border: '1px solid var(--border)' }}>
                    <div style={{
                      width: '40px', height: '40px', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center',
                      background: item.type === 'match' ? '#eff6ff' : item.type === 'verify' ? '#ecfdf5' : '#fefce8'
                    }}>
                      {item.type === 'match' ? <MapPin size={18} color="#2563eb" /> : item.type === 'verify' ? <Shield size={18} color="#059669" /> : <Zap size={18} color="#ca8a04" />}
                    </div>
                    <div>
                      <h4 style={{ margin: '0 0 4px 0', fontSize: '14px', fontWeight: '600', color: '#0f172a' }}>{item.title}</h4>
                      <p style={{ margin: 0, fontSize: '12px', color: '#64748b' }}>{item.time}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            
            {/* Floating Element */}
            <div className="glass-card home-floating-card" style={{ position: 'absolute', bottom: '-20px', left: '-40px', padding: '20px', borderRadius: '16px', display: 'flex', alignItems: 'center', gap: '16px', animation: 'fade-in-up 1s ease-out 0.5s both' }}>
              <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: '#dcf5e7', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Landmark size={24} color="#01411C" />
              </div>
              <div>
                <p style={{ fontSize: '13px', fontWeight: '600', color: '#64748b', margin: '0 0 4px 0' }}>Jurisdiction Match</p>
                <p style={{ fontSize: '16px', fontWeight: '700', color: '#0f172a', margin: 0 }}>99.8% Accuracy</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="home-stats" style={{ padding: '60px 24px', background: '#ffffff', borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)' }}>
        <div className="home-stats-grid" style={{ maxWidth: '1200px', margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '32px' }}>
          {[
            { label: 'Active Legal Cases', value: '15,000+' },
            { label: 'Verified Lawyers', value: '2,500+' },
            { label: 'Districts Served', value: '140+' },
            { label: 'Platform Uptime', value: '99.9%' },
          ].map((stat, i) => (
            <div key={i} className="stat-card" style={{ textAlign: 'center', padding: '32px 20px' }}>
              <div style={{ fontSize: '36px', fontWeight: '800', background: 'linear-gradient(135deg, var(--pak-green) 0%, #059669 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', marginBottom: '8px', fontFamily: 'var(--font-display)' }}>
                {stat.value}
              </div>
              <div style={{ fontSize: '14px', color: '#64748b', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="home-features" style={{ padding: '100px 24px', background: '#f8fafc' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '64px', maxWidth: '600px', margin: '0 auto 64px' }}>
            <h2 className="font-display" style={{ fontSize: '36px', fontWeight: '800', color: '#0f172a', margin: '0 0 16px', letterSpacing: '-0.02em' }}>
              Core Infrastructure
            </h2>
            <p style={{ fontSize: '16px', color: '#64748b', margin: 0, lineHeight: '1.6' }}>
              Built for reliability, legal integrity, and national scale. Experience the most advanced legal CRM architecture.
            </p>
          </div>

          <div className="home-feature-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '32px' }}>
            {[
              {
                icon: Scale,
                title: 'Lifecycle Tracking',
                description: 'Full case management from submission to resolution with immutable audit trails and real-time updates.',
              },
              {
                icon: MapPin,
                title: 'Geospatial Routing',
                description: 'Automated jurisdiction detection to seamlessly connect users with localized, relevant legal aid.',
              },
              {
                icon: Users,
                title: 'Identity Verification',
                description: 'Rigorous multi-step onboarding for legal professionals through bar license validation.',
              },
            ].map(({ icon: Icon, title, description }, idx) => (
              <div key={title} className="crm-card" style={{ padding: '40px', position: 'relative', overflow: 'hidden' }}>
                <div style={{ position: 'absolute', top: '-20px', right: '-20px', width: '100px', height: '100px', background: 'radial-gradient(circle, rgba(1,65,28,0.05) 0%, rgba(255,255,255,0) 70%)', borderRadius: '50%' }} />
                <div style={{
                  width: '56px', height: '56px', background: '#ecfdf5', borderRadius: '16px',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '24px',
                  boxShadow: '0 4px 10px rgba(5, 150, 105, 0.1)'
                }}>
                  <Icon size={24} color="#059669" />
                </div>
                <h3 style={{ fontSize: '20px', fontWeight: '700', color: '#0f172a', margin: '0 0 12px' }}>{title}</h3>
                <p style={{ fontSize: '15px', color: '#64748b', margin: 0, lineHeight: '1.6' }}>{description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="home-cta" style={{ padding: '80px 24px', background: '#ffffff' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <div className="home-cta-panel" style={{
            background: 'linear-gradient(135deg, #01411C 0%, #002e14 100%)', 
            borderRadius: '24px', padding: '64px',
            display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center',
            boxShadow: '0 20px 40px -10px rgba(1,65,28,0.4)', position: 'relative', overflow: 'hidden'
          }}>
            <div style={{ position: 'absolute', top: '-50%', left: '-10%', width: '600px', height: '600px', background: 'radial-gradient(circle, rgba(255,255,255,0.1) 0%, rgba(255,255,255,0) 70%)', borderRadius: '50%' }} />
            
            <h2 className="font-display" style={{ fontSize: '40px', fontWeight: '800', color: '#ffffff', margin: '0 0 20px', letterSpacing: '-0.02em', position: 'relative', zIndex: 1 }}>
              Ready to Access Justice?
            </h2>
            <p style={{ fontSize: '18px', color: 'rgba(255,255,255,0.8)', margin: '0 0 40px', maxWidth: '600px', lineHeight: '1.6', position: 'relative', zIndex: 1 }}>
              Join Pakistan's first district-specific lawyer matching platform. Province-level jurisdictions and real-time judicial analysis powered by AI.
            </p>
            <div className="home-cta-buttons" style={{ display: 'flex', gap: '20px', position: 'relative', zIndex: 1 }}>
              <Link href="/register?role=citizen" style={{
                display: 'inline-flex', alignItems: 'center', gap: '10px',
                padding: '16px 32px', background: '#ffffff', borderRadius: '12px',
                fontSize: '16px', fontWeight: '700', color: '#01411C', textDecoration: 'none',
                boxShadow: '0 10px 25px rgba(0,0,0,0.2)', transition: 'transform 0.2s'
              }}>
                <FileText size={20} />
                File a Case Now
              </Link>
              <Link href="/login" style={{
                display: 'inline-flex', alignItems: 'center', gap: '10px',
                padding: '16px 32px', background: 'rgba(255,255,255,0.1)', borderRadius: '12px',
                fontSize: '16px', fontWeight: '700', color: '#ffffff', textDecoration: 'none',
                border: '1px solid rgba(255,255,255,0.2)', backdropFilter: 'blur(10px)'
              }}>
                Sign In Portal
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="home-footer" style={{ background: '#f8fafc', borderTop: '1px solid var(--border)', padding: '60px 24px 32px', marginTop: 'auto' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <div className="home-footer-grid" style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr', gap: '48px', marginBottom: '48px' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
                <div style={{ 
                  width: '32px', height: '32px', overflow: 'hidden', borderRadius: '6px',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                  border: '1.5px solid var(--pak-green)'
                }}>
                  <img 
                    src="/QanoonBridge.jpeg" 
                    alt="QanoonBridge Logo" 
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
                  />
                </div>
                <span style={{ fontSize: '18px', fontWeight: '800', color: '#0f172a', fontFamily: 'var(--font-display)' }}>QanoonBridge</span>
              </div>
              <p style={{ fontSize: '14px', color: '#64748b', maxWidth: '300px', lineHeight: '1.7', margin: 0 }}>
                The official digital gateway for legal empowerment in Pakistan. Bridging citizens and the legal system with unmatched integrity and precision.
              </p>
            </div>
            <div>
              <h4 style={{ fontSize: '12px', fontWeight: '700', color: '#0f172a', textTransform: 'uppercase', letterSpacing: '0.1em', margin: '0 0 20px' }}>
                Platform
              </h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {['Sign In', 'Register', 'Cases', 'Lawyer Directory'].map(label => (
                  <Link key={label} href="/" style={{ fontSize: '14px', color: '#64748b', textDecoration: 'none', transition: 'color 0.2s' }}>
                    {label}
                  </Link>
                ))}
              </div>
            </div>
            <div>
              <h4 style={{ fontSize: '12px', fontWeight: '700', color: '#0f172a', textTransform: 'uppercase', letterSpacing: '0.1em', margin: '0 0 20px' }}>
                Company
              </h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {['About Us', 'Contact', 'Careers', 'Press'].map(label => (
                  <Link key={label} href={label === 'Contact' ? '/contact' : '/'} style={{ fontSize: '14px', color: '#64748b', textDecoration: 'none', transition: 'color 0.2s' }}>
                    {label}
                  </Link>
                ))}
              </div>
            </div>
            <div>
              <h4 style={{ fontSize: '12px', fontWeight: '700', color: '#0f172a', textTransform: 'uppercase', letterSpacing: '0.1em', margin: '0 0 20px' }}>
                Legal
              </h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {[
                  { label: 'Privacy Policy', href: '/privacy-policy' },
                  { label: 'Terms of Service', href: '/terms' },
                  { label: 'Copyright', href: '/copyright' },
                ].map(({ label, href }) => (
                  <Link key={href} href={href} style={{ fontSize: '14px', color: '#64748b', textDecoration: 'none', transition: 'color 0.2s' }}>
                    {label}
                  </Link>
                ))}
              </div>
            </div>
          </div>
          <div className="home-footer-bottom" style={{ borderTop: '1px solid var(--border)', paddingTop: '32px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '13px', color: '#94a3b8' }}>
              © 2026 QanoonBridge Pakistan. All Rights Reserved.
            </span>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#10b981' }} />
              <span style={{ fontSize: '13px', color: '#94a3b8', fontWeight: '500' }}>
                All Systems Operational
              </span>
            </div>
          </div>
        </div>
      </footer>

      <style jsx>{`
        @media (max-width: 1024px) {
          .home-nav-shell {
            padding: 0 16px !important;
          }

          .home-hero {
            padding: 80px 16px 60px !important;
          }

          .home-hero-grid {
            grid-template-columns: 1fr !important;
            gap: 40px !important;
          }

          .home-activity-card {
            max-width: 680px;
          }

          .home-stats-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
            gap: 20px !important;
          }

          .home-feature-grid {
            grid-template-columns: 1fr !important;
          }

          .home-footer-grid {
            grid-template-columns: 1fr 1fr !important;
            gap: 32px !important;
          }
        }

        @media (max-width: 768px) {
          .home-nav-shell {
            height: auto !important;
            min-height: 64px;
            padding-top: 12px !important;
            padding-bottom: 12px !important;
            gap: 12px;
            flex-wrap: wrap;
          }

          .home-brand span {
            font-size: 16px !important;
          }

          .home-nav-actions {
            width: 100%;
            justify-content: flex-end;
            gap: 10px;
            flex-wrap: wrap;
          }

          .home-nav-actions a {
            min-width: 0;
          }

          .home-nav-actions a:first-child {
            display: none;
          }

          .home-hero {
            padding: 64px 16px 48px !important;
          }

          .home-hero-title {
            font-size: 38px !important;
            line-height: 1.15 !important;
          }

          .home-hero-copy {
            font-size: 16px !important;
            line-height: 1.6 !important;
            margin-bottom: 28px !important;
          }

          .home-cta-row,
          .home-cta-buttons {
            flex-direction: column !important;
            align-items: stretch !important;
          }

          .home-cta-row a,
          .home-cta-buttons a {
            width: 100%;
            justify-content: center;
          }

          .home-cta-row a,
          .home-cta-buttons a,
          .home-nav-actions a {
            padding-left: 16px !important;
            padding-right: 16px !important;
          }

          .home-trust-row {
            flex-direction: column !important;
            gap: 14px !important;
          }

          .home-activity-card {
            padding: 20px !important;
          }

          .home-floating-card {
            position: static !important;
            margin-top: 16px;
            width: 100%;
          }

          .home-stats {
            padding: 48px 16px !important;
          }

          .home-stats-grid {
            grid-template-columns: 1fr !important;
          }

          .home-features {
            padding: 72px 16px !important;
          }

          .home-cta {
            padding: 64px 16px !important;
          }

          .home-cta-panel {
            padding: 32px 20px !important;
            border-radius: 20px !important;
          }

          .home-cta-panel h2 {
            font-size: 28px !important;
            line-height: 1.2 !important;
          }

          .home-activity-item {
            flex-direction: column !important;
            align-items: flex-start !important;
            gap: 12px !important;
            padding: 14px !important;
          }

          .home-activity-item > div:first-child {
            width: 36px !important;
            height: 36px !important;
          }

          .home-feature-grid > div,
          .home-stats-grid > div {
            padding-left: 16px !important;
            padding-right: 16px !important;
          }

          .home-footer {
            padding: 48px 16px 24px !important;
          }

          .home-footer-grid {
            grid-template-columns: 1fr !important;
            gap: 24px !important;
          }

          .home-footer-bottom {
            flex-direction: column !important;
            align-items: flex-start !important;
            gap: 12px !important;
          }
        }

        @media (max-width: 480px) {
          .home-nav-shell {
            padding-left: 12px !important;
            padding-right: 12px !important;
          }

          .home-hero-title {
            font-size: 32px !important;
          }

          .home-nav-actions {
            justify-content: stretch;
          }

          .home-nav-actions a {
            flex: 1 1 auto;
            text-align: center;
          }

          .home-hero {
            padding: 56px 12px 40px !important;
          }

          .home-stats,
          .home-features,
          .home-cta,
          .home-footer {
            padding-left: 12px !important;
            padding-right: 12px !important;
          }

          .home-cta-panel {
            padding: 28px 16px !important;
          }

          .home-cta-panel h2 {
            font-size: 24px !important;
          }

          .home-activity-card,
          .home-cta-panel {
            border-radius: 18px !important;
          }

          .home-stats-grid > div,
          .home-feature-grid > div {
            padding: 18px 16px !important;
          }
        }
      `}</style>
    </div>
  );
}
