'use client';

import { useState, useEffect } from 'react';
import {
  Bell, Check, CheckCheck, FileText, Scale, UserCheck,
  Shield, Clock, Trash2, Settings, Loader2, RefreshCw
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import { notificationService, type Notification } from '@/services/api';

const typeConfig: Record<string, { icon: React.ElementType; color: string; bg: string }> = {
  case_update:      { icon: FileText,  color: '#0F766E', bg: 'rgba(15,118,110,0.08)' },
  lawyer_assigned:  { icon: UserCheck, color: '#1e40af', bg: '#eff6ff' },
  hearing:          { icon: Scale,     color: '#854d0e', bg: '#fefce8' },
  system:           { icon: Shield,    color: '#6b7280', bg: '#f9fafb' },
  document:         { icon: FileText,  color: '#7c3aed', bg: '#faf5ff' },
  case_assigned:    { icon: Scale,     color: '#0F766E', bg: 'rgba(15,118,110,0.08)' },
  default:          { icon: Bell,      color: '#6b7280', bg: '#f9fafb' },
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

export default function CitizenNotifications() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<'all' | 'unread'>('all');

  const fetchNotifications = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const res = await notificationService.getAll();
      setNotifications(res.data.notifications || []);
    } catch {
      setError('Failed to load notifications.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { fetchNotifications(); }, []);

  const filteredNotifications = filter === 'unread'
    ? notifications.filter(n => !n.is_read)
    : notifications;

  const unreadCount = notifications.filter(n => !n.is_read).length;

  const markAsRead = async (id: string) => {
    try {
      await notificationService.markRead(id);
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read: true } : n));
    } catch {
      // Optimistic update already done, silently fail
    }
  };

  const markAllRead = async () => {
    try {
      await notificationService.markAllRead();
      setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
      toast.success('All notifications marked as read');
    } catch {
      toast.error('Failed to mark all as read');
    }
  };

  return (
    <div style={{ maxWidth: '900px' }}>
      <div className="page-header" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h1 className="page-title">Notifications</h1>
          <p className="page-subtitle">Stay informed about case updates, hearings, and platform communications</p>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          {unreadCount > 0 && (
            <button className="btn-secondary" onClick={markAllRead}>
              <CheckCheck size={14} />
              Mark All Read
            </button>
          )}
          <button className="btn-secondary" onClick={fetchNotifications} disabled={isLoading}>
            <RefreshCw size={14} />
          </button>
        </div>
      </div>

      {/* Filter Tabs */}
      <div style={{ display: 'flex', gap: '4px', marginBottom: '20px' }}>
        {[
          { key: 'all' as const, label: 'All', count: notifications.length },
          { key: 'unread' as const, label: 'Unread', count: unreadCount },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setFilter(tab.key)}
            style={{
              padding: '6px 16px', borderRadius: '6px', fontSize: '13px', fontWeight: '500',
              border: '1px solid',
              background: filter === tab.key ? '#0F766E' : 'white',
              color: filter === tab.key ? 'white' : '#374151',
              borderColor: filter === tab.key ? '#0F766E' : '#e5e7eb',
              cursor: 'pointer', transition: 'all 0.15s',
              display: 'flex', alignItems: 'center', gap: '6px',
            }}
          >
            {tab.label}
            <span style={{
              padding: '0 6px', borderRadius: '10px', fontSize: '11px', fontWeight: '700',
              background: filter === tab.key ? 'rgba(255,255,255,0.2)' : '#f3f4f6',
              color: filter === tab.key ? 'white' : '#6b7280',
            }}>
              {tab.count}
            </span>
          </button>
        ))}
      </div>

      {/* Notifications List */}
      <div className="crm-card">
        {isLoading ? (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '60px', gap: '10px', color: '#6b7280' }}>
            <Loader2 size={18} className="animate-spin" />
            <span style={{ fontSize: '13px' }}>Loading notifications...</span>
          </div>
        ) : error ? (
          <div style={{ padding: '48px', textAlign: 'center' }}>
            <p style={{ fontSize: '14px', color: '#DC2626', margin: '0 0 16px' }}>{error}</p>
            <button className="btn-secondary" onClick={fetchNotifications}><RefreshCw size={13} />Retry</button>
          </div>
        ) : filteredNotifications.length > 0 ? (
          filteredNotifications.map((notification, idx) => {
            const config = typeConfig[notification.type] || typeConfig.default;
            const Icon = config.icon;
            return (
              <div
                key={notification.id}
                style={{
                  padding: '16px 20px',
                  borderBottom: idx < filteredNotifications.length - 1 ? '1px solid #f3f4f6' : 'none',
                  display: 'flex', gap: '14px', alignItems: 'flex-start',
                  background: notification.is_read ? 'white' : '#fafffe',
                  cursor: 'pointer', transition: 'background 0.15s',
                }}
                onClick={() => !notification.is_read && markAsRead(notification.id)}
                onMouseEnter={e => (e.currentTarget.style.background = '#f9fafb')}
                onMouseLeave={e => (e.currentTarget.style.background = notification.is_read ? 'white' : '#fafffe')}
              >
                <div style={{
                  width: '36px', height: '36px', background: config.bg, borderRadius: '8px',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                }}>
                  <Icon size={16} color={config.color} />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                    {!notification.is_read && (
                      <div style={{ width: '6px', height: '6px', background: '#0F766E', borderRadius: '50%', flexShrink: 0 }} />
                    )}
                    <h4 style={{ fontSize: '13px', fontWeight: notification.is_read ? '500' : '700', color: '#111827', margin: 0 }}>
                      {notification.title}
                    </h4>
                  </div>
                  <p style={{ fontSize: '12px', color: '#6b7280', margin: '0 0 6px', lineHeight: '1.5' }}>
                    {notification.message}
                  </p>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <Clock size={11} color="#9ca3af" />
                    <span style={{ fontSize: '11px', color: '#9ca3af' }}>
                      {formatRelativeTime(notification.created_at)}
                    </span>
                  </div>
                </div>
                {!notification.is_read && (
                  <button
                    onClick={(e) => { e.stopPropagation(); markAsRead(notification.id); }}
                    style={{ background: 'none', border: 'none', color: '#0F766E', cursor: 'pointer', padding: '4px' }}
                    title="Mark as read"
                  >
                    <Check size={14} />
                  </button>
                )}
              </div>
            );
          })
        ) : (
          <div style={{ padding: '60px 20px', textAlign: 'center' }}>
            <Bell size={32} color="#d1d5db" style={{ marginBottom: '12px' }} />
            <p style={{ fontSize: '14px', fontWeight: '600', color: '#6b7280', margin: '0 0 4px' }}>No notifications</p>
            <p style={{ fontSize: '12px', color: '#9ca3af', margin: 0 }}>You&apos;re all caught up!</p>
          </div>
        )}
      </div>
    </div>
  );
}
