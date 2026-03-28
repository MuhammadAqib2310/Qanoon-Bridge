'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Scale, Mail, MapPin, Phone, Landmark, Shield, Globe } from 'lucide-react';

const Footer = () => {
  const pathname = usePathname();

  // Hide footer on dashboard routes
  if (pathname.startsWith('/dashboard')) return null;

  return (
    <footer className="bg-pak-green-dark text-white pt-32 pb-16 relative overflow-hidden pattern-bg">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.03),transparent_50%)]"></div>
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-16 lg:gap-12 mb-20">
          <div className="col-span-1 md:col-span-2 lg:col-span-1 space-y-8">
            <Link href="/" className="flex items-center group">
              <div className="bg-pak-green p-3 rounded-2xl shadow-2xl group-hover:rotate-12 transition-transform duration-500">
                 <Scale className="h-8 w-8 text-white" />
              </div>
              <span className="ml-4 text-3xl font-black font-display tracking-tighter uppercase">QanoonBridge</span>
            </Link>
            <p className="text-green-50/60 font-medium leading-relaxed max-w-sm">
              The official digital bridge for legal access in Pakistan. Optimizing justice delivery through geofencing and multi-tenant secure case management.
            </p>
          </div>

          <div>
            <h3 className="text-[10px] font-black mb-8 text-green-300 tracking-[0.3em] uppercase opacity-60">Operations</h3>
            <ul className="space-y-5">
              <li>
                <Link href="#" className="text-gray-300 hover:text-white transition-all flex items-center gap-2 group text-sm font-bold">
                   <div className="w-1.5 h-1.5 rounded-full bg-pak-green group-hover:bg-green-400 transition-colors"></div>
                   Case Aggregation
                </Link>
              </li>
              <li>
                <Link href="#" className="text-gray-300 hover:text-white transition-all flex items-center gap-2 group text-sm font-bold">
                   <div className="w-1.5 h-1.5 rounded-full bg-pak-green group-hover:bg-green-400 transition-colors"></div>
                   Practitioner Hub
                </Link>
              </li>
              <li>
                <Link href="#" className="text-gray-300 hover:text-white transition-all flex items-center gap-2 group text-sm font-bold">
                   <div className="w-1.5 h-1.5 rounded-full bg-pak-green group-hover:bg-green-400 transition-colors"></div>
                   Secure Registry
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-[10px] font-black mb-8 text-green-300 tracking-[0.3em] uppercase opacity-60">Institutional</h3>
            <ul className="space-y-5">
              <li>
                <Link href="/privacy-policy" className="text-gray-300 hover:text-white transition-all text-sm font-bold">Privacy Directive</Link>
              </li>
              <li>
                <Link href="/copyright" className="text-gray-300 hover:text-white transition-all text-sm font-bold">Legal Notice</Link>
              </li>
              <li>
                <Link href="/contact" className="text-gray-300 hover:text-white transition-all text-sm font-bold">Official Contact</Link>
              </li>
            </ul>
          </div>

          <div className="space-y-8">
            <h3 className="text-[10px] font-black mb-8 text-green-300 tracking-[0.3em] uppercase opacity-60">Registry HQ</h3>
            <ul className="space-y-6">
              <li className="flex items-start gap-4">
                <div className="bg-white/5 p-2 rounded-lg"><MapPin className="h-4 w-4 text-green-400 shrink-0" /></div>
                <span className="text-gray-300 text-sm font-medium leading-relaxed">Gulberg III, Institutional Zone, Lahore, Pakistan</span>
              </li>
              <li className="flex items-center gap-4">
                <div className="bg-white/5 p-2 rounded-lg"><Mail className="h-4 w-4 text-green-400 shrink-0" /></div>
                <span className="text-gray-300 text-sm font-medium">support@qanoonbridge.com</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-12 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="flex items-center gap-4">
             <Landmark size={20} className="text-green-500" />
             <p className="text-gray-500 text-[10px] font-black uppercase tracking-widest">
               &copy; {new Date().getFullYear()} QanoonBridge Pakistan Registry.
             </p>
          </div>
          <div className="flex gap-10">
            <Link href="/privacy-policy" className="text-gray-500 hover:text-gray-300 text-[10px] font-black uppercase tracking-widest transition-colors">Privacy</Link>
            <Link href="/copyright" className="text-gray-500 hover:text-gray-300 text-[10px] font-black uppercase tracking-widest transition-colors">Legal</Link>
            <Link href="/contact" className="text-gray-500 hover:text-gray-300 text-[10px] font-black uppercase tracking-widest transition-colors">Contact</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
