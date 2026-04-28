'use client';

import { useState } from 'react';
import {
  Bell,
  Check,
  CheckCheck,
  FileText,
  Scale,
  UserCheck,
  Shield,
  Clock,
  Trash2,
  Settings,
  MapPin,
  AlertTriangle
} from 'lucide-react';
import { toast } from 'react-hot-toast';

type NotificationType = 'case_assigned' | 'hearing' | 'filing' | 'system' | 'lead';

interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  caseId?: string;
}

const typeConfig: Record<NotificationType, { icon: React.ElementType; color: string; bg: string }> = {
  case_assigned: { icon: Scale, color: '#0F766E', bg: 'rgba(15,118,110,0.08)' },
  hearing: { icon: AlertTriangle, color: '#854d0e', bg: '#fefce8' },
  filing: { icon: FileText, color: '#1e40af', bg: '#eff6ff' },
  system: { icon: Shield, color: '#6b7280', bg: '#f9fafb' },
  lead: { icon: UserCheck, color: '#7c3aed', bg: '#faf5ff' },
};

export default function LawyerNotifications() {
  const [notifications, setNotifications] = useState<Notification[]>([
    { id: 'LN-001', type: 'case_assigned', title: 'New Case Assigned', message: 'You have been assigned case LD-4221 (Workplace Harassment Case) — client Fatima Ali, Islamabad High Court jurisdiction.', timestamp: '1 hour ago', read: false, caseId: 'LD-4221' },
    { id: 'LN-002', type: 'lead', title: 'New Client Inquiry', message: '2 new consultation requests from Johar Town, Lahore. Review and accept leads from your dashboard.', timestamp: '3 hours ago', read: false },
    { id: 'LN-003', type: 'hearing', title: 'Hearing Reminder', message: 'Case LD-4029 (Cyber Fraud) hearing at FIA Cyber Crime Wing tomorrow at 10:00 AM. Ensure all filings are submitted.', timestamp: '6 hours ago', read: false, caseId: 'LD-4029' },
    { id: 'LN-004', type: 'filing', title: 'Filing Accepted', message: 'Your legal response for case LD-4102 has been accepted into the Multan Labor Court registry.', timestamp: '1 day ago', read: true, caseId: 'LD-4102' },
    { id: 'LN-005', type: 'system', title: 'Coverage Area Approved', message: 'Your service area request for Islamabad (ICT) has been approved by the admin. You are now discoverable in that zone.', timestamp: '2 days ago', read: true },
    { id: 'LN-006', type: 'system', title: 'Profile Verification Renewed', message: 'Your Bar Council credential verification has been renewed for another 12 months.', timestamp: '5 days ago', read: true },
  ]);

  const [filter, setFilter] = useState<'all' | 'unread'>('all');
  const unreadCount = notifications.filter(n => !n.read).length;
  const filteredNotifications = filter === 'unread' ? notifications.filter(n => !n.read) : notifications;

  const markAsRead = (id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  };

  const markAllRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    toast.success('All notifications marked as read');
  };

  const deleteNotification = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
    toast.success('Notification dismissed');
  };

  return (
    <div style={{ maxWidth: '900px' }}>
      <div className="page-header" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h1 className="page-title">Notifications</h1>
          <p className="page-subtitle">Case assignments, hearing reminders, filing updates, and lead inquiries</p>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button className="btn-secondary" onClick={markAllRead}>
            <CheckCheck size={14} />
            Mark All Read
          </button>
          <button className="btn-secondary">
            <Settings size={14} />
            Preferences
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
              display: 'flex', alignItems: 'center', gap: '6px'
            }}
          >
            {tab.label}
            <span style={{
              padding: '0 6px', borderRadius: '10px', fontSize: '11px', fontWeight: '700',
              background: filter === tab.key ? 'rgba(255,255,255,0.2)' : '#f3f4f6',
              color: filter === tab.key ? 'white' : '#6b7280'
            }}>
              {tab.count}
            </span>
          </button>
        ))}
      </div>

      {/* Notifications List */}
      <div className="crm-card">
        {filteredNotifications.length > 0 ? filteredNotifications.map((notification, idx) => {
          const config = typeConfig[notification.type];
          const Icon = config.icon;
          return (
            <div
              key={notification.id}
              style={{
                padding: '16px 20px',
                borderBottom: idx < filteredNotifications.length - 1 ? '1px solid #f3f4f6' : 'none',
                display: 'flex', gap: '14px', alignItems: 'flex-start',
                background: notification.read ? 'white' : '#fafffe',
                cursor: 'pointer', transition: 'background 0.15s'
              }}
              onClick={() => markAsRead(notification.id)}
              onMouseEnter={e => e.currentTarget.style.background = '#f9fafb'}
              onMouseLeave={e => e.currentTarget.style.background = notification.read ? 'white' : '#fafffe'}
            >
              <div style={{
                width: '36px', height: '36px', background: config.bg, borderRadius: '8px',
                display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
              }}>
                <Icon size={16} color={config.color} />
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                  {!notification.read && (
                    <div style={{ width: '6px', height: '6px', background: '#0F766E', borderRadius: '50%', flexShrink: 0 }} />
                  )}
                  <h4 style={{ fontSize: '13px', fontWeight: notification.read ? '500' : '700', color: '#111827', margin: 0 }}>
                    {notification.title}
                  </h4>
                  {notification.caseId && (
                    <span style={{ fontSize: '11px', fontFamily: 'monospace', fontWeight: '600', color: '#0F766E', padding: '1px 6px', background: 'rgba(15,118,110,0.08)', borderRadius: '3px', border: '1px solid rgba(15,118,110,0.2)' }}>
                      {notification.caseId}
                    </span>
                  )}
                </div>
                <p style={{ fontSize: '12px', color: '#6b7280', margin: '0 0 6px', lineHeight: '1.5' }}>
                  {notification.message}
                </p>
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <Clock size={11} color="#9ca3af" />
                  <span style={{ fontSize: '11px', color: '#9ca3af' }}>{notification.timestamp}</span>
                </div>
              </div>
              <div style={{ display: 'flex', gap: '4px', flexShrink: 0 }}>
                {!notification.read && (
                  <button
                    onClick={(e) => { e.stopPropagation(); markAsRead(notification.id); }}
                    style={{ background: 'none', border: 'none', color: '#0F766E', cursor: 'pointer', padding: '4px' }}
                    title="Mark as read"
                  >
                    <Check size={14} />
                  </button>
                )}
                <button
                  onClick={(e) => { e.stopPropagation(); deleteNotification(notification.id); }}
                  style={{ background: 'none', border: 'none', color: '#9ca3af', cursor: 'pointer', padding: '4px' }}
                  title="Dismiss"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          );
        }) : (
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
