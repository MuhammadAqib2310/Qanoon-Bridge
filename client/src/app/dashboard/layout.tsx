'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/components/ThemeProvider';
const LegalChatbot = dynamic(() => import('@/components/LegalChatbot'), { ssr: false });
import {
  FileText, Users, Settings, LogOut, Menu, X, Shield, Scale,
  LayoutDashboard, MapPin, Globe, Landmark, User, Bell,
  BarChart3, Database, ClipboardList, Sun, Moon,
  Search, Calendar,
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
    { icon: FileText, label: 'Case Management', href: '/dashboard/admin/cases' },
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

const sampleNotifications = [
  { id: 1, title: 'Case #QB-10256 Updated', time: '2h ago', read: false, icon: 'file' as const },
  { id: 2, title: 'Lawyer Assigned to your case', time: '5h ago', read: false, icon: 'user' as const },
  { id: 3, title: 'Hearing scheduled for Apr 2', time: '1d ago', read: true, icon: 'calendar' as const },
];const mockSearchResults = [
  { type: 'case', label: 'QB-10293 — Property Dispute', href: '/dashboard/citizen/cases' },
  { type: 'case', label: 'QB-10256 — Consumer Rights', href: '/dashboard/citizen/cases' },
  { type: 'lawyer', label: 'Adv. Sabir Ahmed — Criminal Law', href: '/dashboard/citizen/find' },
  { type: 'lawyer', label: 'Adv. Faiza Noor — Family Law', href: '/dashboard/citizen/find' },
  { type: 'case', label: 'QB-10112 — Tenant/Landlord Conflict', href: '/dashboard/citizen/cases' },
];

function DashboardLayoutInner({ children }: { children: React.ReactNode }) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const { dark, toggle } = useTheme();
  const urlRole = pathname.split('/')[2] || 'citizen';
  const roleKey = urlRole === 'super-admin' ? 'super_admin' : urlRole;
  const currentMenu = menuItems[roleKey as keyof typeof menuItems] || menuItems.citizen;
  const roleLabel = roleLabels[roleKey] || 'Portal';

  function formatRelativeTime(dateStr: string): string {
    const date = new Date(dateStr);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString('en-PK', { month: 'short', day: 'numeric' });
  }

  // Notification dropdown state
  const [showNotifDropdown, setShowNotifDropdown] = useState(false);
  const [notifications, setNotifications] = useState(sampleNotifications);
  const notifRef = useRef<HTMLDivElement>(null);

  // Fetch real notifications on mount
  useEffect(() => {
    const fetchNotifs = async () => {
      try {
        const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null;
        if (!token) return;
        const res = await fetch('/api/notifications', { headers: { Authorization: `Bearer ${token}` } });
        if (res.ok) {
          const data = await res.json();
          const notifs = (data.notifications || []).slice(0, 10).map((n: any) => ({
            id: n.id,
            title: n.title,
            time: formatRelativeTime(n.created_at),
            read: n.is_read,
            icon: n.type?.includes('case') ? 'file' : n.type?.includes('lawyer') ? 'user' : 'calendar',
          }));
          if (notifs.length > 0) setNotifications(notifs);
        }
      } catch { /* keep sample */ }
    };
    fetchNotifs();
  }, []);

  // Search state
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearch, setShowSearch] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  // Close notification dropdown on outside click
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setShowNotifDropdown(false);
      }
    }
    if (showNotifDropdown) {
      document.addEventListener('mousedown', handleClick);
    }
    return () => document.removeEventListener('mousedown', handleClick);
  }, [showNotifDropdown]);

  // Close search dropdown on outside click
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setShowSearch(false);
        setSearchQuery('');
      }
    }
    if (showSearch) {
      document.addEventListener('mousedown', handleClick);
    }
    return () => document.removeEventListener('mousedown', handleClick);
  }, [showSearch]);

  const filteredResults = searchQuery.trim().length > 0
    ? mockSearchResults.filter(r =>
        r.label.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : [];

  const unreadCount = notifications.filter(n => !n.read).length;

  const markAllRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    // Also mark all read in DB
    const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null;
    if (token) fetch('/api/notifications/read-all', { method: 'PATCH', headers: { Authorization: `Bearer ${token}` } }).catch(() => {});
  };

  const SidebarContent = () => (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: '#0A1A10' }}>
      {/* Logo */}
      <div style={{ padding: '20px 16px 16px', borderBottom: '1px solid rgba(255,255,255,0.07)', marginBottom: '4px' }}>
        <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: '10px', textDecoration: 'none' }}>
          <div style={{
            width: '34px', height: '34px', overflow: 'hidden', borderRadius: '8px',
            display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
            border: '1.5px solid rgba(255,255,255,0.15)'
          }}>
            <img
              src="/QanoonBridge.jpeg"
              alt="QanoonBridge Logo"
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          </div>
          <span style={{ fontSize: '14px', fontWeight: '800', color: 'white', letterSpacing: '-0.02em', fontFamily: 'var(--font-display)' }}>
            QanoonBridge
          </span>
        </Link>
      </div>

      {/* Role Label */}
      <div style={{ padding: '12px 16px 8px' }}>
        <span style={{
          fontSize: '10px', fontWeight: '700', color: 'rgba(255,255,255,0.3)',
          textTransform: 'uppercase', letterSpacing: '0.1em'
        }}>
          {roleLabel}
        </span>
      </div>

      {/* Navigation */}
      <nav style={{ flex: 1, padding: '4px 8px', display: 'flex', flexDirection: 'column', gap: '1px' }}>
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
      <div style={{ padding: '12px 8px', borderTop: '1px solid rgba(255,255,255,0.07)', marginTop: '8px' }}>
        {user && (
          <div style={{
            padding: '10px 12px', marginBottom: '4px',
            background: 'rgba(255,255,255,0.06)', borderRadius: '8px',
            border: '1px solid rgba(255,255,255,0.08)',
          }}>
            <p style={{ fontSize: '13px', fontWeight: '600', color: 'rgba(255,255,255,0.9)', margin: '0 0 2px', letterSpacing: '-0.01em' }}>
              {user.full_name}
            </p>
            <p style={{ fontSize: '11px', color: 'rgba(255,255,255,0.4)', margin: 0, textTransform: 'capitalize' }}>
              {user.role.replace('_', ' ')}
            </p>
          </div>
        )}
        <button
          onClick={logout}
          style={{
            display: 'flex', alignItems: 'center', gap: '10px',
            width: '100%', padding: '8px 12px', borderRadius: '8px',
            background: 'none', border: 'none', cursor: 'pointer',
            fontSize: '13px', fontWeight: '500', color: 'rgba(255,255,255,0.4)',
            transition: 'all 0.15s', fontFamily: 'var(--font-sans)'
          }}
          onMouseEnter={e => {
            (e.currentTarget as HTMLElement).style.background = 'rgba(220,38,38,0.12)';
            (e.currentTarget as HTMLElement).style.color = '#f87171';
          }}
          onMouseLeave={e => {
            (e.currentTarget as HTMLElement).style.background = 'none';
            (e.currentTarget as HTMLElement).style.color = 'rgba(255,255,255,0.4)';
          }}
        >
          <LogOut size={15} />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', display: 'flex' }}>
      {/* Desktop Sidebar */}
      <aside style={{
        width: '220px', background: '#0A1A10', borderRight: '1px solid rgba(255,255,255,0.06)',
        flexShrink: 0, position: 'fixed', top: 0, left: 0, bottom: 0,
        display: 'none', zIndex: 40
      }} className="lg-sidebar">
        <SidebarContent />
      </aside>

      {/* Mobile Sidebar Overlay */}
      {isSidebarOpen && (
        <>
          <div
            style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 50 }}
            onClick={() => setIsSidebarOpen(false)}
          />
          <aside style={{
            position: 'fixed', top: 0, left: 0, bottom: 0, width: '220px',
            background: '#0A1A10', zIndex: 60, borderRight: '1px solid rgba(255,255,255,0.06)', overflowY: 'auto'
          }}>
            <button
              onClick={() => setIsSidebarOpen(false)}
              style={{ position: 'absolute', top: '16px', right: '16px', background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(255,255,255,0.4)' }}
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
          background: 'var(--surface)', borderBottom: '1px solid var(--border)',
          padding: '12px 16px', minHeight: '56px',
          display: 'flex', flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'center', gap: '10px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', width: '100%', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0, flex: 1 }}>
              <button
                className="mobile-menu-btn"
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-primary)', display: 'none', flexShrink: 0 }}
                onClick={() => setIsSidebarOpen(true)}
              >
                <Menu size={20} />
              </button>
              {/* Breadcrumb */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', minWidth: 0, flexWrap: 'wrap' }}>
                <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>QanoonBridge</span>
                <span style={{ color: 'var(--border)' }}>/</span>
                <span style={{ fontSize: '13px', fontWeight: '500', color: 'var(--text-primary)', textTransform: 'capitalize' }}>
                  {urlRole.replace('-', ' ')}
                </span>
              </div>

              {/* Global Search — desktop only */}
              <div ref={searchRef} className="header-search" style={{ position: 'relative', marginLeft: '8px' }}>
                {showSearch ? (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <div style={{ position: 'relative' }}>
                      <Search size={14} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#9ca3af', pointerEvents: 'none' }} />
                      <input
                        autoFocus
                        type="text"
                        value={searchQuery}
                        onChange={e => setSearchQuery(e.target.value)}
                        placeholder="Search cases, lawyers..."
                        style={{
                          width: '240px', padding: '7px 10px 7px 32px',
                          borderRadius: '8px', border: '1.5px solid #0F766E',
                          fontSize: '13px', outline: 'none', fontFamily: 'inherit',
                          background: 'var(--surface)', color: 'var(--text-primary)',
                        }}
                      />
                    </div>
                    <button
                      onClick={() => { setShowSearch(false); setSearchQuery(''); }}
                      style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)', padding: '4px' }}
                    >
                      <X size={16} />
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => setShowSearch(true)}
                    style={{
                      background: 'none', border: '1px solid var(--border)',
                      borderRadius: '8px', cursor: 'pointer',
                      color: 'var(--text-secondary)', padding: '6px 10px',
                      display: 'flex', alignItems: 'center', gap: '6px',
                      fontSize: '12px',
                    }}
                  >
                    <Search size={14} />
                    <span>Search</span>
                  </button>
                )}

                {/* Search Results Dropdown */}
                {showSearch && filteredResults.length > 0 && (
                  <div style={{
                    position: 'absolute', top: 'calc(100% + 6px)', left: 0,
                    width: '300px', background: 'var(--surface)',
                    border: '1px solid var(--border)', borderRadius: '10px',
                    boxShadow: '0 8px 32px rgba(0,0,0,0.12)', zIndex: 100,
                    overflow: 'hidden',
                  }}>
                    {['case', 'lawyer'].map(type => {
                      const group = filteredResults.filter(r => r.type === type);
                      if (group.length === 0) return null;
                      return (
                        <div key={type}>
                          <div style={{ padding: '8px 12px 4px', fontSize: '10px', fontWeight: '700', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                            {type === 'case' ? 'Cases' : 'Lawyers'}
                          </div>
                          {group.map((r, i) => (
                            <Link
                              key={i}
                              href={r.href}
                              onClick={() => { setShowSearch(false); setSearchQuery(''); }}
                              style={{
                                display: 'flex', alignItems: 'center', gap: '10px',
                                padding: '9px 12px', textDecoration: 'none',
                                color: 'var(--text-primary)', fontSize: '13px',
                                transition: 'background 0.15s',
                              }}
                              onMouseEnter={e => (e.currentTarget.style.background = 'rgba(15,118,110,0.06)')}
                              onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
                            >
                              {type === 'case' ? <FileText size={13} color="#0F766E" /> : <User size={13} color="#0F766E" />}
                              {r.label}
                            </Link>
                          ))}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexShrink: 0 }}>
              {/* Dark mode toggle */}
              <button
                onClick={toggle}
                className="theme-toggle"
                title={dark ? 'Switch to light mode' : 'Switch to dark mode'}
              >
                {dark ? <Sun size={16} /> : <Moon size={16} />}
              </button>

              {/* Notification Bell */}
              <div ref={notifRef} style={{ position: 'relative' }}>
                <button
                  onClick={() => setShowNotifDropdown(prev => !prev)}
                  style={{
                    position: 'relative', background: 'none', border: 'none',
                    cursor: 'pointer', color: 'var(--text-secondary)', padding: '6px',
                    borderRadius: '8px',
                  }}
                >
                  <Bell size={18} />
                  {unreadCount > 0 && (
                    <span style={{
                      position: 'absolute', top: '2px', right: '2px',
                      minWidth: '16px', height: '16px',
                      background: '#E11D48', borderRadius: '99px',
                      border: '1.5px solid var(--surface)',
                      fontSize: '9px', fontWeight: '700', color: 'white',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      padding: '0 3px',
                    }}>
                      {unreadCount}
                    </span>
                  )}
                </button>

                {/* Notification Dropdown */}
                {showNotifDropdown && (
                  <div style={{
                    position: 'absolute', top: 'calc(100% + 8px)', right: 0,
                    width: '320px', background: 'white',
                    border: '1px solid #e5e7eb', borderRadius: '12px',
                    boxShadow: '0 12px 40px rgba(0,0,0,0.14)', zIndex: 100,
                    overflow: 'hidden',
                  }}>
                    <div style={{ padding: '14px 16px 10px', borderBottom: '1px solid #f3f4f6', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: '13px', fontWeight: '700', color: '#111827' }}>Notifications</span>
                      {unreadCount > 0 && (
                        <span style={{ fontSize: '11px', background: '#fef2f2', color: '#E11D48', padding: '2px 8px', borderRadius: '99px', fontWeight: '600' }}>
                          {unreadCount} new
                        </span>
                      )}
                    </div>
                    <div style={{ maxHeight: '280px', overflowY: 'auto' }}>
                      {notifications.map(n => (
                        <div key={n.id} style={{
                          display: 'flex', alignItems: 'flex-start', gap: '12px',
                          padding: '12px 16px',
                          background: n.read ? 'transparent' : 'rgba(15,118,110,0.04)',
                          borderBottom: '1px solid #f9fafb',
                          transition: 'background 0.15s',
                          cursor: 'pointer',
                        }}
                          onMouseEnter={e => (e.currentTarget.style.background = '#f9fafb')}
                          onMouseLeave={e => (e.currentTarget.style.background = n.read ? 'transparent' : 'rgba(15,118,110,0.04)')}
                        >
                          <div style={{
                            width: '32px', height: '32px', borderRadius: '8px', flexShrink: 0,
                            background: n.read ? '#f3f4f6' : 'rgba(15,118,110,0.1)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                          }}>
                            {n.icon === 'file' && <FileText size={14} color={n.read ? '#9ca3af' : '#0F766E'} />}
                            {n.icon === 'user' && <User size={14} color={n.read ? '#9ca3af' : '#0F766E'} />}
                            {n.icon === 'calendar' && <Calendar size={14} color={n.read ? '#9ca3af' : '#0F766E'} />}
                          </div>
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <p style={{ margin: '0 0 2px', fontSize: '12.5px', fontWeight: n.read ? '500' : '600', color: '#111827' }}>{n.title}</p>
                            <p style={{ margin: 0, fontSize: '11px', color: '#9ca3af' }}>{n.time}</p>
                          </div>
                          {!n.read && (
                            <div style={{ width: '7px', height: '7px', borderRadius: '50%', background: '#0F766E', flexShrink: 0, marginTop: '4px' }} />
                          )}
                        </div>
                      ))}
                    </div>
                    <div style={{ padding: '10px 16px', borderTop: '1px solid #f3f4f6' }}>
                      <button
                        onClick={markAllRead}
                        style={{
                          width: '100%', padding: '8px', borderRadius: '8px',
                          background: 'none', border: '1px solid #e5e7eb',
                          cursor: 'pointer', fontSize: '12px', fontWeight: '600',
                          color: '#0F766E', fontFamily: 'inherit',
                          transition: 'background 0.15s',
                        }}
                        onMouseEnter={e => (e.currentTarget.style.background = 'rgba(15,118,110,0.06)')}
                        onMouseLeave={e => (e.currentTarget.style.background = 'none')}
                      >
                        Mark all read
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {user && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                  <div style={{
                    width: '30px', height: '30px', background: 'var(--primary)',
                    borderRadius: 'var(--radius-sm)', display: 'flex', alignItems: 'center',
                    justifyContent: 'center', fontSize: '12px', fontWeight: '600',
                    color: 'white', flexShrink: 0
                  }}>
                    {user.full_name?.charAt(0) || 'U'}
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column' }}>
                    <span className="user-name-text" style={{ fontSize: '12px', fontWeight: '600', color: 'var(--text-primary)', lineHeight: 1.2 }}>
                      {user.full_name}
                    </span>
                    <span className="user-name-text" style={{ fontSize: '11px', color: 'var(--text-secondary)', lineHeight: 1.2 }}>
                      {user.role.replace('_', ' ')}
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main style={{ flex: 1, padding: '16px', maxWidth: '1400px', width: '100%', margin: '0' }}>
          {children}
        </main>
        <LegalChatbot />
      </div>

      <style>{`
        @media (min-width: 1024px) {
          .lg-sidebar { display: block !important; }
          .main-content { margin-left: 220px; }
          header {
            padding: 0 24px !important;
            height: 56px !important;
            min-height: 56px !important;
            flex-direction: row !important;
            align-items: center !important;
            justify-content: space-between !important;
          }
          main { padding: 24px !important; }
          .header-search { display: flex !important; }
        }
        @media (max-width: 1023px) {
          .mobile-menu-btn { display: block !important; }
          .main-content { margin-left: 0 !important; }
          .header-search { display: none !important; }
        }
        @media (max-width: 640px) {
          header { padding: 10px 12px !important; min-height: 52px !important; }
          main { padding: 12px !important; }
          .user-name-text { display: none !important; }
        }
      `}</style>
    </div>
  );
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return <DashboardLayoutInner>{children}</DashboardLayoutInner>;
}
