'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState, useEffect } from 'react';
import { Scale, ArrowRight, Menu, X, Shield, Users, Landmark } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/utils/cn';

const Navbar = () => {
  const [scrolled, setScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const pathname = usePathname();

  // Hide navbar on dashboard routes
  if (pathname.startsWith('/dashboard')) return null;

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { name: 'Features', href: '/#features' },
    { name: 'Jurisdiction', href: '/#how-it-works' },
    { name: 'Practitioners', href: '/#features' },
    { name: 'Case Registry', href: '/#how-it-works' },
  ];

  return (
    <nav
      className={cn(
        'fixed top-0 w-full z-50 transition-all duration-500',
        scrolled
          ? 'bg-white/90 backdrop-blur-xl shadow-[0_10px_40px_rgba(1,65,28,0.05)] border-b border-green-50 py-3'
          : 'bg-transparent py-6'
      )}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center">
          <Link href="/" className="flex items-center group">
            <div className="relative h-11 w-11 overflow-hidden rounded-xl shadow-lg border-2 border-pak-green group-hover:scale-105 transition-all duration-300">
               <img src="/QanoonBridge.jpeg" alt="Logo" className="h-full w-full object-cover" />
            </div>
            <span className="ml-3.5 text-2xl font-black text-pak-green-dark font-display uppercase tracking-tighter">
              QanoonBridge
            </span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-10">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                href={link.href}
                className="text-[11px] font-black text-gray-500 hover:text-pak-green uppercase tracking-[0.2em] transition-all"
              >
                {link.name}
              </Link>
            ))}
            
            <div className="h-6 w-px bg-green-50 mx-2"></div>
            
            <div className="flex items-center gap-4">
              <Link
                href="/login"
                className="px-6 py-2.5 text-xs font-black text-pak-green uppercase tracking-widest hover:bg-green-50 rounded-xl transition-all"
              >
                Access Portal
              </Link>
              <Link
                href="/register"
                className="px-7 py-3 bg-pak-green text-white rounded-xl shadow-xl shadow-green-100/50 hover:bg-pak-green-light hover:scale-105 font-black text-xs uppercase tracking-[0.1em] transition-all duration-300 flex items-center gap-2.5"
              >
                Register
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden">
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="p-2 text-pak-green hover:bg-green-50 rounded-xl transition-all"
            >
              {isMenuOpen ? <X className="h-7 w-7" /> : <Menu className="h-7 w-7" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="absolute top-full left-0 w-full bg-white shadow-2xl py-8 px-6 md:hidden border-b border-green-50 overflow-hidden"
          >
            <div className="flex flex-col gap-6">
              {navLinks.map((link) => (
                <Link
                  key={link.name}
                  href={link.href}
                  onClick={() => setIsMenuOpen(false)}
                  className="text-sm font-black text-gray-400 uppercase tracking-widest px-4 py-2 hover:text-pak-green transition-all"
                >
                  {link.name}
                </Link>
              ))}
              
              <hr className="border-green-50" />
              
              <div className="flex flex-col gap-4">
                <Link
                  href="/login"
                  onClick={() => setIsMenuOpen(false)}
                  className="w-full py-4 text-center font-black text-pak-green uppercase tracking-[0.2em] text-xs hover:bg-green-50 rounded-2xl transition-all"
                >
                  Access Portal
                </Link>
                <Link
                  href="/register"
                  onClick={() => setIsMenuOpen(false)}
                  className="w-full bg-pak-green text-white text-center py-5 rounded-2xl font-black shadow-2xl shadow-green-100 uppercase tracking-[0.2em] text-xs"
                >
                  Register Now
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

export default Navbar;
