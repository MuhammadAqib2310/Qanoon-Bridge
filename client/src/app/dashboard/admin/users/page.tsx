'use client';

import { useState, useEffect, useMemo } from 'react';
import {
  Users, Search, MapPin, Mail, UserCheck, UserX, Eye, Loader2, RefreshCw
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import { userService } from '@/services/api';
import type { User } from '@/types';

type UserStatus = 'Active' | 'Suspended' | 'Pending';

interface PlatformUser extends User {
  role: string;
}

const roleStyle: Record<string, { background: string; color: string }> = {
  citizen:     { background: '#dbeafe', color: '#1e40af' },
  lawyer:      { background: '#dcf5e7', color: '#01411C' },
  admin:       { background: '#f3e8ff', color: '#7c3aed' },
  super_admin: { background: '#fef9c3', color: '#854d0e' },
};

export default function AdminUsers() {
  const [users, setUsers] = useState<PlatformUser[]>([]);
  const [total, setTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('All');
  const [processingId, setProcessingId] = useState<string | null>(null);

  const fetchUsers = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const res = await userService.getAll({ limit: 100 });
      setUsers(res.data.users as PlatformUser[] || []);
      setTotal(res.data.total || 0);
    } catch {
      setError('Failed to load users.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { fetchUsers(); }, []);

  const filteredUsers = useMemo(() => {
    return users.filter(u => {
      const matchesSearch =
        (u.full_name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
        (u.email || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
        u.id.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesRole = roleFilter === 'All' || u.role === roleFilter;
      return matchesSearch && matchesRole;
    });
  }, [users, searchQuery, roleFilter]);

  const handleToggleStatus = async (userId: string, currentlyActive: boolean) => {
    setProcessingId(userId);
    try {
      await userService.updateStatus(userId, !currentlyActive);
      setUsers(prev => prev.map(u =>
        u.id === userId ? { ...u, is_active: !currentlyActive } : u
      ));
      toast.success(`User ${currentlyActive ? 'suspended' : 'activated'} successfully`);
    } catch {
      toast.error('Failed to update user status');
    } finally {
      setProcessingId(null);
    }
  };

  const formatDate = (d: string) =>
    d ? new Date(d).toLocaleDateString('en-PK', { year: 'numeric', month: 'short', day: 'numeric' }) : '—';

  const getStatus = (u: PlatformUser): UserStatus => {
    if (!u.is_active) return 'Suspended';
    if (!u.is_verified) return 'Pending';
    return 'Active';
  };

  const statusStyle: Record<UserStatus, { background: string; color: string }> = {
    Active:    { background: '#dcf5e7', color: '#01411C' },
    Suspended: { background: '#fee2e2', color: '#991b1b' },
    Pending:   { background: '#fef9c3', color: '#854d0e' },
  };

  const stats = [
    { label: 'Total Users', value: total },
    { label: 'Citizens', value: users.filter(u => u.role === 'citizen').length },
    { label: 'Verified Lawyers', value: users.filter(u => u.role === 'lawyer' && u.is_verified).length },
    { label: 'Suspended', value: users.filter(u => !u.is_active).length },
  ];

  return (
    <div style={{ maxWidth: '1200px' }}>
      <div className="page-header" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h1 className="page-title">User Management Registry</h1>
          <p className="page-subtitle">Manage all platform users — citizens, lawyers, and regional administrators</p>
        </div>
        <button className="btn-secondary" onClick={fetchUsers} disabled={isLoading}>
          <RefreshCw size={14} />
          Refresh
        </button>
      </div>

      {/* Stats Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginBottom: '24px' }}>
        {stats.map((stat) => (
          <div key={stat.label} className="stat-card">
            <p style={{ fontSize: '12px', color: '#6b7280', fontWeight: '500', margin: '0 0 8px' }}>{stat.label}</p>
            <p style={{ fontSize: '24px', fontWeight: '700', color: '#111827', margin: 0 }}>
              {isLoading ? '—' : stat.value.toLocaleString()}
            </p>
          </div>
        ))}
      </div>

      {/* User Table */}
      <div className="crm-card">
        <div style={{ padding: '16px 20px', borderBottom: '1px solid #e5e7eb', display: 'flex', gap: '12px', alignItems: 'center' }}>
          <div style={{ position: 'relative', flex: 1 }}>
            <Search size={14} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} />
            <input
              type="text"
              placeholder="Search users by name, email, or ID..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{ width: '100%', padding: '8px 10px 8px 32px', borderRadius: '6px', border: '1px solid #e5e7eb', fontSize: '13px', outline: 'none' }}
            />
          </div>
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            style={{ padding: '8px 12px', borderRadius: '6px', border: '1px solid #e5e7eb', fontSize: '13px', background: 'white' }}
          >
            <option value="All">All Roles</option>
            <option value="citizen">Citizens</option>
            <option value="lawyer">Lawyers</option>
            <option value="admin">Admins</option>
          </select>
        </div>

        {isLoading ? (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '60px', gap: '10px', color: '#6b7280' }}>
            <Loader2 size={18} className="animate-spin" />
            <span style={{ fontSize: '13px' }}>Loading users...</span>
          </div>
        ) : error ? (
          <div style={{ padding: '48px', textAlign: 'center' }}>
            <p style={{ fontSize: '14px', color: '#DC2626', margin: '0 0 16px' }}>{error}</p>
            <button className="btn-secondary" onClick={fetchUsers}><RefreshCw size={13} />Retry</button>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="crm-table">
              <thead>
                <tr>
                  <th>User ID</th>
                  <th>Name &amp; Email</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Joined</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.length > 0 ? filteredUsers.map((user) => {
                  const status = getStatus(user);
                  return (
                    <tr key={user.id}>
                      <td>
                        <span style={{ fontFamily: 'monospace', fontWeight: '600', color: '#01411C', fontSize: '11px' }}>
                          {user.id.slice(0, 8).toUpperCase()}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <div style={{
                            width: '30px', height: '30px', background: '#01411C', borderRadius: '6px',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            fontSize: '11px', fontWeight: '700', color: 'white', flexShrink: 0,
                          }}>
                            {(user.full_name || 'U').charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <p style={{ fontWeight: '600', margin: 0, fontSize: '13px' }}>{user.full_name}</p>
                            <p style={{ fontSize: '11px', color: '#6b7280', margin: 0 }}>{user.email}</p>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span className="badge" style={roleStyle[user.role] || { background: '#f3f4f6', color: '#6b7280' }}>
                          {user.role.replace('_', ' ').replace(/\b\w/g, c => c.toUpperCase())}
                        </span>
                      </td>
                      <td>
                        <span className="badge" style={statusStyle[status]}>{status}</span>
                      </td>
                      <td style={{ color: '#9ca3af', fontSize: '12px' }}>{formatDate(user.created_at)}</td>
                      <td>
                        <div style={{ display: 'flex', gap: '4px' }}>
                          {user.is_active ? (
                            <button
                              onClick={() => handleToggleStatus(user.id, true)}
                              disabled={processingId === user.id}
                              style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: '4px', padding: '4px 8px', cursor: 'pointer', color: '#dc2626', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '11px', fontWeight: '600' }}
                            >
                              {processingId === user.id ? <Loader2 size={11} className="animate-spin" /> : <UserX size={11} />}
                              Suspend
                            </button>
                          ) : (
                            <button
                              onClick={() => handleToggleStatus(user.id, false)}
                              disabled={processingId === user.id}
                              style={{ background: '#f0faf4', border: '1px solid #dcf5e7', borderRadius: '4px', padding: '4px 8px', cursor: 'pointer', color: '#01411C', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '11px', fontWeight: '600' }}
                            >
                              {processingId === user.id ? <Loader2 size={11} className="animate-spin" /> : <UserCheck size={11} />}
                              Activate
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                }) : (
                  <tr>
                    <td colSpan={6} style={{ textAlign: 'center', padding: '40px', color: '#6b7280' }}>
                      {users.length === 0 ? 'No users found.' : 'No users match your search.'}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        <div style={{ padding: '12px 20px', borderTop: '1px solid #e5e7eb', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: '12px', color: '#6b7280' }}>
            Showing {filteredUsers.length} of {users.length} users
          </span>
        </div>
      </div>
    </div>
  );
}
