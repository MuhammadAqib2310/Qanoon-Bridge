'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import {
  FileText,
  Users,
  Settings,
  LogOut,
  Menu,
  X,
  Shield,
  Scale,
  LayoutDashboard,
  MapPin,
  Globe,
  Landmark,
  User,
  Bell,
  BarChart3,
  Database,
  ClipboardList,
} from 'lucide-react';

interface SidebarLinkProps {
  icon: React.ElementType;
  label: string;
  href: string;
  active: boolean;
  onClick?: () => void;
}

const SidebarLink = ({ icon: Icon, label, href, active, onClick }: SidebarLinkProps) => (
  <Link
    href={href}
    onClick={onClick}
    className={[
      'sidebar-link',
      active ? 'active' : '',
    ].join(' ')}
  >
    <Icon size={15} />
    <span>{label}</span>
  </Link>
);

const menuItems = {
  citizen: [
    { icon: LayoutDashboard, label: 'Overview', href: '/dashboard/citizen' },
    { icon: FileText, label: 'My Cases', href: '/dashboard/citizen/cases' },
    { icon: MapPin, label: 'Find Lawyers', href: '/dashboard/citizen/find' },
    { icon: Bell, label: 'Notifications', href: '/dashboard/citizen/notifications' },
    { icon: User, label: 'Profile', href: '/dashboard/citizen/profile' },
  ],
  lawyer: [
    { icon: LayoutDashboard, label: 'Dashboard', href: '/dashboard/lawyer' },
    { icon: Scale, label: 'Active Cases', href: '/dashboard/lawyer/cases' },
    { icon: Globe, label: 'Area Coverage', href: '/dashboard/lawyer/coverage' },
    { icon: Bell, label: 'Notifications', href: '/dashboard/lawyer/notifications' },
    { icon: User, label: 'Profile', href: '/dashboard/lawyer/profile' },
  ],
  admin: [
    { icon: LayoutDashboard, label: 'Overview', href: '/dashboard/admin' },
    { icon: Users, label: 'Lawyer Verification', href: '/dashboard/admin/verify' },
    { icon: Landmark, label: 'Case Aggregation', href: '/dashboard/admin/aggregate' },
    { icon: ClipboardList, label: 'User Management', href: '/dashboard/admin/users' },
    { icon: BarChart3, label: 'Analytics', href: '/dashboard/admin/analytics' },
    { icon: Settings, label: 'Settings', href: '/dashboard/admin/settings' },
  ],
  'super_admin': [
    { icon: Shield, label: 'Master View', href: '/dashboard/super-admin' },
    { icon: Globe, label: 'Region Stats', href: '/dashboard/super-admin/regions' },
    { icon: Database, label: 'Tenants', href: '/dashboard/super-admin/tenants' },
    { icon: FileText, label: 'Audit Logs', href: '/dashboard/super-admin/audit' },
    { icon: Settings, label: 'Global Config', href: '/dashboard/super-admin/config' },
  ],
};

const roleLabels: Record<string, string> = {
  citizen: 'Citizen Portal',
  lawyer: 'Legal Practitioner',
  admin: 'Administrator',
  super_admin: 'Super Administrator',
};

function DashboardLayoutInner({ children }: { children: React.ReactNode }) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const urlRole = pathname.split('/')[2] || 'citizen';
  const roleKey = urlRole === 'super-admin' ? 'super_admin' : urlRole;
  const currentMenu = menuItems[roleKey as keyof typeof menuItems] || menuItems.citizen;
  const roleLabel = roleLabels[roleKey] || 'Portal';

  const SidebarContent = () => (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* Logo */}
      <div style={{ padding: '20px 16px 16px', borderBottom: '1px solid #e5e7eb', marginBottom: '8px' }}>
        <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: '10px', textDecoration: 'none' }}>
          <div style={{ 
            width: '36px', height: '36px', overflow: 'hidden', borderRadius: '6px',
            display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
            border: '1.5px solid #01411C'
          }}>
            <img 
              src="/QanoonBridge.jpeg" 
              alt="QanoonBridge Logo" 
              style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
            />
          </div>
          <span style={{ fontSize: '15px', fontWeight: '800', color: '#01411C', letterSpacing: '-0.02em', textTransform: 'uppercase' }}>
            QanoonBridge
          </span>
        </Link>
      </div>

      {/* Role Label */}
      <div style={{ padding: '8px 16px 12px' }}>
        <span style={{ 
          fontSize: '10px', fontWeight: '600', color: '#6b7280', 
          textTransform: 'uppercase', letterSpacing: '0.08em'
        }}>
          {roleLabel}
        </span>
      </div>

      {/* Navigation */}
      <nav style={{ flex: 1, padding: '0 8px', display: 'flex', flexDirection: 'column', gap: '2px' }}>
        {currentMenu.map((item) => (
          <SidebarLink
            key={item.href}
            {...item}
            active={pathname === item.href}
            onClick={() => setIsSidebarOpen(false)}
          />
        ))}
      </nav>

      {/* Bottom Section */}
      <div style={{ padding: '12px 8px', borderTop: '1px solid #e5e7eb', marginTop: '8px' }}>
        {user && (
          <div style={{ 
            padding: '10px 12px', marginBottom: '4px',
            background: '#f9fafb', borderRadius: '6px'
          }}>
            <p style={{ fontSize: '13px', fontWeight: '600', color: '#111827', margin: '0 0 2px' }}>
              {user.full_name}
            </p>
            <p style={{ fontSize: '11px', color: '#6b7280', margin: 0 }}>
              {user.role.replace('_', ' ')}
            </p>
          </div>
        )}
        <button
          onClick={logout}
          style={{
            display: 'flex', alignItems: 'center', gap: '10px',
            width: '100%', padding: '8px 12px', borderRadius: '6px',
            background: 'none', border: 'none', cursor: 'pointer',
            fontSize: '13px', fontWeight: '500', color: '#6b7280',
            transition: 'all 0.15s'
          }}
          onMouseEnter={e => {
            (e.currentTarget as HTMLElement).style.background = '#fef2f2';
            (e.currentTarget as HTMLElement).style.color = '#dc2626';
          }}
          onMouseLeave={e => {
            (e.currentTarget as HTMLElement).style.background = 'none';
            (e.currentTarget as HTMLElement).style.color = '#6b7280';
          }}
        >
          <LogOut size={15} />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div style={{ minHeight: '100vh', background: '#f9fafb', display: 'flex' }}>
      {/* Desktop Sidebar */}
      <aside style={{
        width: '220px', background: '#ffffff', borderRight: '1px solid #e5e7eb',
        flexShrink: 0, position: 'fixed', top: 0, left: 0, bottom: 0,
        display: 'none', zIndex: 40
      }} className="lg-sidebar">
        <SidebarContent />
      </aside>

      {/* Mobile Sidebar Overlay */}
      {isSidebarOpen && (
        <>
          <div
            style={{
              position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', zIndex: 50
            }}
            onClick={() => setIsSidebarOpen(false)}
          />
          <aside style={{
            position: 'fixed', top: 0, left: 0, bottom: 0, width: '220px',
            background: '#ffffff', zIndex: 60, borderRight: '1px solid #e5e7eb', overflowY: 'auto'
          }}>
            <button
              onClick={() => setIsSidebarOpen(false)}
              style={{
                position: 'absolute', top: '16px', right: '16px',
                background: 'none', border: 'none', cursor: 'pointer', color: '#6b7280'
              }}
            >
              <X size={18} />
            </button>
            <div style={{ paddingTop: '44px', height: '100%' }}>
              <SidebarContent />
            </div>
          </aside>
        </>
      )}

      {/* Main Content */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }} className="main-content">
        {/* Top Header */}
        <header style={{
          position: 'sticky', top: 0, zIndex: 30,
          background: '#ffffff', borderBottom: '1px solid #e5e7eb',
          padding: '12px 16px', minHeight: '56px',
          display: 'flex', flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'center', gap: '10px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', width: '100%', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0 }}>
            <button
              className="mobile-menu-btn"
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#374151', display: 'none', flexShrink: 0 }}
              onClick={() => setIsSidebarOpen(true)}
            >
              <Menu size={20} />
            </button>
            {/* Breadcrumb */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', minWidth: 0, flexWrap: 'wrap' }}>
              <span style={{ fontSize: '13px', color: '#6b7280' }}>QanoonBridge</span>
              <span style={{ color: '#d1d5db' }}>/</span>
              <span style={{ fontSize: '13px', fontWeight: '500', color: '#111827', textTransform: 'capitalize' }}>
                {urlRole.replace('-', ' ')}
              </span>
            </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', alignSelf: 'flex-end' }}>
            <button style={{
              position: 'relative', background: 'none', border: 'none',
              cursor: 'pointer', color: '#6b7280', padding: '6px'
            }}>
              <Bell size={18} />
              <span style={{
                position: 'absolute', top: '4px', right: '4px',
                width: '7px', height: '7px', background: '#dc2626',
                borderRadius: '50%', border: '1.5px solid white'
              }} />
            </button>
            
            {user && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                <div style={{
                  width: '30px', height: '30px', background: '#01411C',
                  borderRadius: '6px', display: 'flex', alignItems: 'center',
                  justifyContent: 'center', fontSize: '12px', fontWeight: '600',
                  color: 'white', flexShrink: 0
                }}>
                  {user.full_name?.charAt(0) || 'U'}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <span style={{ fontSize: '12px', fontWeight: '600', color: '#111827', lineHeight: 1.2 }}>
                    {user.full_name}
                  </span>
                  <span style={{ fontSize: '11px', color: '#6b7280', lineHeight: 1.2 }}>
                    {user.role.replace('_', ' ')}
                  </span>
                </div>
              </div>
            )}
          </div>
        </header>

        {/* Page Content */}
        <main style={{ flex: 1, padding: '16px', maxWidth: '1400px', width: '100%', margin: '0' }}>
          {children}
        </main>
      </div>

      <style>{`
        @media (min-width: 1024px) {
          .lg-sidebar {
            display: block !important;
          }
          .main-content {
            margin-left: 220px;
          }
          header {
            padding: 0 24px !important;
            height: 56px !important;
            min-height: 56px !important;
            flex-direction: row !important;
            align-items: center !important;
            justify-content: space-between !important;
          }
          main {
            padding: 24px !important;
          }
        }
        @media (max-width: 1023px) {
          .mobile-menu-btn {
            display: block !important;
          }
          .main-content {
            margin-left: 0 !important;
          }
        }
      `}</style>
    </div>
  );
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return <DashboardLayoutInner>{children}</DashboardLayoutInner>;
}
