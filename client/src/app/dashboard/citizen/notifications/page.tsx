'use client';

import { useState, useEffect } from 'react';
import {
  Bell, Check, CheckCheck, FileText, Scale, UserCheck,
  Shield, Clock, Loader2, RefreshCw, Star, MessageSquare,
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import { notificationService, type Notification } from '@/services/api';

const T = '#0F766E';

const typeConfig: Record<string, { icon: React.ElementType; color: string; bg: string; gradient: string }> = {
  case_update:   { icon: FileText,    color: '#0F766E', bg: 'rgba(15,118,110,0.08)', gradient: 'linear-gradient(135deg,#0F766E,#0D9488)' },
  case_assigned: { icon: Scale,       color: '#0F766E', bg: 'rgba(15,118,110,0.08)', gradient: 'linear-gradient(135deg,#0F766E,#0D9488)' },
  lawyer_assigned:{ icon: UserCheck,  color: '#1D4ED8', bg: '#EFF6FF',              gradient: 'linear-gradient(135deg,#6366F1,#8B5CF6)' },
  comment:       { icon: MessageSquare,color:'#7C3AED', bg: '#F5F3FF',              gradient: 'linear-gradient(135deg,#7C3AED,#A855F7)' },
  rating:        { icon: Star,        color: '#CA8A04', bg: '#FEFCE8',              gradient: 'linear-gradient(135deg,#D4AF37,#F0D060)' },
  hearing:       { icon: Clock,       color: '#854D0E', bg: '#FEFCE8',              gradient: 'linear-gradient(135deg,#F59E0B,#FBBF24)' },
  system:        { icon: Shield,      color: '#6B7280', bg: '#F9FAFB',              gradient: 'linear-gradient(135deg,#6B7280,#9CA3AF)' },
  default:       { icon: Bell,        color: '#6B7280', bg: '#F9FAFB',              gradient: 'linear-gradient(135deg,#6B7280,#9CA3AF)' },
};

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

function Skeleton({ w = '100%', h = '16px', r = '6px' }: { w?: string; h?: string; r?: string }) {
  return <div className="skeleton" style={{ width: w, height: h, borderRadius: r }} />;
}

export default function CitizenNotifications() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<'all' | 'unread'>('all');

  const fetchNotifications = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await notificationService.getAll();
      setNotifications(res.data.notifications || []);
    } catch { setError('Failed to load notifications.'); }
    finally { setIsLoading(false); }
  };

  useEffect(() => { fetchNotifications(); }, []);

  const filtered = filter === 'unread' ? notifications.filter(n => !n.is_read) : notifications;
  const unreadCount = notifications.filter(n => !n.is_read).length;

  const markAsRead = async (id: string) => {
    try {
      await notificationService.markRead(id);
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read: true } : n));
    } catch { /* silent */ }
  };

  const markAllRead = async () => {
    try {
      await notificationService.markAllRead();
      setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
      toast.success('All notifications marked as read');
    } catch { toast.error('Failed'); }
  };

  return (
    <div style={{ maxWidth: '800px' }}>
      {/* Header */}
      <div className="page-header">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
            <div style={{ width: '28px', height: '28px', borderRadius: '7px', background: 'rgba(15,118,110,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Bell size={14} color={T} />
            </div>
            {unreadCount > 0 && (
              <span style={{ padding: '2px 8px', borderRadius: '99px', background: '#FEF9C3', color: '#854D0E', fontSize: '11px', fontWeight: '700' }}>
                {unreadCount} new
              </span>
            )}
          </div>
          <h1 className="page-title">Notifications</h1>
          <p className="page-subtitle">Stay informed about case updates, hearings, and platform communications</p>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          {unreadCount > 0 && (
            <button className="btn-secondary" onClick={markAllRead}>
              <CheckCheck size={14} />Mark All Read
            </button>
          )}
          <button className="btn-secondary" onClick={fetchNotifications} disabled={isLoading}>
            <RefreshCw size={14} style={{ animation: isLoading ? 'spin 0.7s linear infinite' : 'none' }} />
          </button>
        </div>
      </div>

      {/* Filter Tabs */}
      <div style={{ display: 'flex', gap: '6px', marginBottom: '20px' }}>
        {[
          { key: 'all' as const, label: 'All', count: notifications.length },
          { key: 'unread' as const, label: 'Unread', count: unreadCount },
        ].map(tab => (
          <button key={tab.key} onClick={() => setFilter(tab.key)} style={{
            padding: '7px 16px', borderRadius: '8px', fontSize: '13px', fontWeight: '600',
            border: '1px solid', cursor: 'pointer', transition: 'all 0.15s',
            display: 'flex', alignItems: 'center', gap: '6px',
            background: filter === tab.key ? T : 'var(--surface)',
            color: filter === tab.key ? 'white' : 'var(--text-secondary)',
            borderColor: filter === tab.key ? T : 'var(--border)',
            boxShadow: filter === tab.key ? `0 2px 8px rgba(15,118,110,0.3)` : 'none',
          }}>
            {tab.label}
            <span style={{ padding: '0 6px', borderRadius: '99px', fontSize: '11px', fontWeight: '700', background: filter === tab.key ? 'rgba(255,255,255,0.2)' : 'var(--surface-2)', color: filter === tab.key ? 'white' : 'var(--text-muted)' }}>
              {tab.count}
            </span>
          </button>
        ))}
      </div>

      {/* List */}
      <div className="crm-card animate-fade-in-up" style={{ overflow: 'hidden' }}>
        {isLoading ? (
          <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {[1,2,3,4].map(i => (
              <div key={i} style={{ display: 'flex', gap: '14px', alignItems: 'flex-start' }}>
                <Skeleton w="40px" h="40px" r="10px" />
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '7px' }}>
                  <Skeleton w="55%" h="13px" />
                  <Skeleton w="80%" h="11px" />
                  <Skeleton w="25%" h="10px" />
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div style={{ padding: '48px', textAlign: 'center' }}>
            <p style={{ fontSize: '14px', color: '#DC2626', margin: '0 0 16px' }}>{error}</p>
            <button className="btn-secondary" onClick={fetchNotifications}><RefreshCw size={13} />Retry</button>
          </div>
        ) : filtered.length === 0 ? (
          <div style={{ padding: '64px 20px', textAlign: 'center' }}>
            <div style={{ width: '60px', height: '60px', borderRadius: '16px', background: 'rgba(15,118,110,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
              <Bell size={28} color={T} />
            </div>
            <p style={{ fontSize: '16px', fontWeight: '700', color: 'var(--text-primary)', margin: '0 0 6px' }}>
              {filter === 'unread' ? 'All caught up!' : 'No notifications yet'}
            </p>
            <p style={{ fontSize: '13px', color: 'var(--text-muted)', margin: 0 }}>
              {filter === 'unread' ? 'You have no unread notifications' : 'Notifications will appear here'}
            </p>
          </div>
        ) : (
          filtered.map((n, idx) => {
            const cfg = typeConfig[n.type] || typeConfig.default;
            const Icon = cfg.icon;
            return (
              <div key={n.id} onClick={() => !n.is_read && markAsRead(n.id)} style={{
                padding: '16px 20px',
                borderBottom: idx < filtered.length - 1 ? '1px solid var(--border)' : 'none',
                display: 'flex', gap: '14px', alignItems: 'flex-start',
                background: n.is_read ? 'var(--surface)' : 'rgba(15,118,110,0.03)',
                cursor: n.is_read ? 'default' : 'pointer',
                transition: 'background 0.15s',
                position: 'relative',
              }}
                onMouseEnter={e => (e.currentTarget.style.background = 'var(--surface-2)')}
                onMouseLeave={e => (e.currentTarget.style.background = n.is_read ? 'var(--surface)' : 'rgba(15,118,110,0.03)')}
              >
                {/* Unread indicator */}
                {!n.is_read && (
                  <div style={{ position: 'absolute', left: 0, top: '50%', transform: 'translateY(-50%)', width: '3px', height: '40%', background: T, borderRadius: '0 3px 3px 0' }} />
                )}

                {/* Icon */}
                <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: cfg.gradient, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, boxShadow: `0 2px 8px ${cfg.color}33` }}>
                  <Icon size={17} color="white" />
                </div>

                {/* Content */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '3px' }}>
                    {!n.is_read && <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: T, flexShrink: 0 }} />}
                    <h4 style={{ fontSize: '13px', fontWeight: n.is_read ? '500' : '700', color: 'var(--text-primary)', margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {n.title}
                    </h4>
                  </div>
                  <p style={{ fontSize: '12px', color: 'var(--text-muted)', margin: '0 0 6px', lineHeight: '1.5' }}>{n.message}</p>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <Clock size={10} color="var(--text-muted)" />
                    <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{formatRelativeTime(n.created_at)}</span>
                  </div>
                </div>

                {/* Mark read btn */}
                {!n.is_read && (
                  <button onClick={e => { e.stopPropagation(); markAsRead(n.id); }} style={{ background: 'rgba(15,118,110,0.08)', border: '1px solid rgba(15,118,110,0.2)', borderRadius: '7px', color: T, cursor: 'pointer', padding: '5px 8px', flexShrink: 0, display: 'flex', alignItems: 'center', gap: '4px', fontSize: '11px', fontWeight: '600' }}>
                    <Check size={12} />Read
                  </button>
                )}
              </div>
            );
          })
        )}

        {!isLoading && filtered.length > 0 && (
          <div style={{ padding: '12px 20px', borderTop: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{filtered.length} notification{filtered.length !== 1 ? 's' : ''}</span>
            {unreadCount > 0 && (
              <button onClick={markAllRead} style={{ fontSize: '12px', color: T, fontWeight: '600', background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <CheckCheck size={13} />Mark all read
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
