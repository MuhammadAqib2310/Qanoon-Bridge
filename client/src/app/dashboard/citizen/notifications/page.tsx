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
  ChevronRight,
  Trash2,
  Settings
} from 'lucide-react';
import { toast } from 'react-hot-toast';

type NotificationType = 'case_update' | 'lawyer_assigned' | 'hearing' | 'system' | 'document';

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
  case_update: { icon: FileText, color: '#0F766E', bg: 'rgba(15,118,110,0.08)' },
  lawyer_assigned: { icon: UserCheck, color: '#1e40af', bg: '#eff6ff' },
  hearing: { icon: Scale, color: '#854d0e', bg: '#fefce8' },
  system: { icon: Shield, color: '#6b7280', bg: '#f9fafb' },
  document: { icon: FileText, color: '#7c3aed', bg: '#faf5ff' },
};

export default function CitizenNotifications() {
  const [notifications, setNotifications] = useState<Notification[]>([
    { id: 'N-001', type: 'lawyer_assigned', title: 'Lawyer Assigned', message: 'Adv. Sabir Ahmed has been assigned to your case QB-10256. You can now communicate via the case portal.', timestamp: '2 hours ago', read: false, caseId: 'QB-10256' },
    { id: 'N-002', type: 'hearing', title: 'Hearing Scheduled', message: 'Your case QB-10256 has a hearing scheduled for April 2, 2026 at District Court Lahore. Please ensure all documents are submitted.', timestamp: '5 hours ago', read: false, caseId: 'QB-10256' },
    { id: 'N-003', type: 'case_update', title: 'Case Status Updated', message: 'Case QB-10293 has been moved to "Under Review". An administrator will assign counsel within 48 hours.', timestamp: '1 day ago', read: true, caseId: 'QB-10293' },
    { id: 'N-004', type: 'document', title: 'Document Verified', message: 'Your CNIC copy for case QB-10256 has been verified and accepted into the records.', timestamp: '2 days ago', read: true, caseId: 'QB-10256' },
    { id: 'N-005', type: 'system', title: 'Profile Verification Complete', message: 'Your citizen identity has been validated via NADRA database. You now have full platform access.', timestamp: '5 days ago', read: true },
    { id: 'N-006', type: 'case_update', title: 'Case Resolved', message: 'Case QB-10112 (Tenant/Landlord Conflict) has been marked as Resolved. Thank you for using QanoonBridge.', timestamp: '1 week ago', read: true, caseId: 'QB-10112' },
  ]);

  const [filter, setFilter] = useState<'all' | 'unread'>('all');

  const filteredNotifications = filter === 'unread'
    ? notifications.filter(n => !n.read)
    : notifications;

  const unreadCount = notifications.filter(n => !n.read).length;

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
          <p className="page-subtitle">
            Stay informed about case updates, hearings, and platform communications
          </p>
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
                cursor: 'pointer',
                transition: 'background 0.15s'
              }}
              onClick={() => markAsRead(notification.id)}
              onMouseEnter={e => e.currentTarget.style.background = '#f9fafb'}
              onMouseLeave={e => e.currentTarget.style.background = notification.read ? 'white' : '#fafffe'}
            >
              {/* Icon */}
              <div style={{
                width: '36px', height: '36px', background: config.bg, borderRadius: '8px',
                display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
              }}>
                <Icon size={16} color={config.color} />
              </div>

              {/* Content */}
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

              {/* Actions */}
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
