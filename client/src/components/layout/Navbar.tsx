'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState, useEffect } from 'react';
import { ArrowRight, Menu, X } from 'lucide-react';

const navLinks = [
  { name: 'Features', href: '/#features' },
  { name: 'Jurisdiction', href: '/#how-it-works' },
  { name: 'Practitioners', href: '/#features' },
  { name: 'Case Registry', href: '/#how-it-works' },
];

const Navbar = () => {
  const [scrolled, setScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Hide navbar on dashboard routes — after hooks
  if (pathname.startsWith('/dashboard')) return null;

  return (
    <nav style={{
      position: 'fixed', top: 0, width: '100%', zIndex: 50,
      transition: 'all 0.3s',
      background: scrolled ? 'rgba(255,255,255,0.95)' : 'transparent',
      backdropFilter: scrolled ? 'blur(16px)' : 'none',
      borderBottom: scrolled ? '1px solid #f0faf4' : 'none',
      boxShadow: scrolled ? '0 4px 20px rgba(1,65,28,0.05)' : 'none',
      padding: scrolled ? '12px 0' : '20px 0',
    }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: '10px', textDecoration: 'none' }}>
          <div style={{ width: '36px', height: '36px', overflow: 'hidden', borderRadius: '8px', border: '2px solid #01411C' }}>
            <img src="/QanoonBridge.jpeg" alt="Logo" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          </div>
          <span style={{ fontSize: '18px', fontWeight: '800', color: '#01411C', letterSpacing: '-0.02em' }}>QanoonBridge</span>
        </Link>

        {/* Desktop Nav */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '32px' }} className="nav-desktop">
          {navLinks.map(link => (
            <Link key={link.name} href={link.href} style={{ fontSize: '13px', fontWeight: '600', color: '#6b7280', textDecoration: 'none', transition: 'color 0.2s' }}>
              {link.name}
            </Link>
          ))}
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <Link href="/login" style={{ fontSize: '13px', fontWeight: '600', color: '#01411C', textDecoration: 'none', padding: '8px 16px', borderRadius: '8px', transition: 'background 0.2s' }}>
              Sign In
            </Link>
            <Link href="/register" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '10px 20px', background: '#01411C', color: 'white', borderRadius: '8px', fontSize: '13px', fontWeight: '700', textDecoration: 'none' }}>
              Register <ArrowRight size={14} />
            </Link>
          </div>
        </div>

        {/* Mobile Menu Button */}
        <button
          className="nav-mobile-btn"
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#01411C', display: 'none' }}
        >
          {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Menu */}
      {isMenuOpen && (
        <div style={{ background: 'white', borderTop: '1px solid #f0faf4', padding: '16px 24px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {navLinks.map(link => (
            <Link key={link.name} href={link.href} onClick={() => setIsMenuOpen(false)} style={{ fontSize: '14px', fontWeight: '600', color: '#374151', textDecoration: 'none', padding: '8px 0' }}>
              {link.name}
            </Link>
          ))}
          <hr style={{ border: 'none', borderTop: '1px solid #f3f4f6' }} />
          <Link href="/login" onClick={() => setIsMenuOpen(false)} style={{ fontSize: '14px', fontWeight: '600', color: '#01411C', textDecoration: 'none', padding: '10px 0', textAlign: 'center' }}>
            Sign In
          </Link>
          <Link href="/register" onClick={() => setIsMenuOpen(false)} style={{ display: 'block', padding: '12px', background: '#01411C', color: 'white', borderRadius: '8px', fontSize: '14px', fontWeight: '700', textDecoration: 'none', textAlign: 'center' }}>
            Register Now
          </Link>
        </div>
      )}

      <style jsx>{`
        @media (max-width: 768px) {
          .nav-desktop { display: none !important; }
          .nav-mobile-btn { display: block !important; }
        }
      `}</style>
    </nav>
  );
};

export default Navbar;
