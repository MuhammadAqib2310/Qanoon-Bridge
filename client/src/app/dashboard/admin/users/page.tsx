'use client';

import { useState, useEffect, useMemo } from 'react';
import {
  Users, Search, UserCheck, UserX, Loader2, RefreshCw,
  Shield, Scale, Crown, Filter, ChevronDown, X,
  TrendingUp, AlertCircle, CheckCircle,
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import { userService } from '@/services/api';
import type { User } from '@/types';

const T = '#0F766E';

type UserStatus = 'Active' | 'Suspended' | 'Pending';

interface PlatformUser extends User {
  role: string;
}

// ── Skeleton ─────────────────────────────────────────────────
function Skeleton({ w = '100%', h = '16px', r = '6px' }: { w?: string; h?: string; r?: string }) {
  return <div className="skeleton" style={{ width: w, height: h, borderRadius: r }} />;
}

// ── Role config ───────────────────────────────────────────────
const roleConfig: Record<string, { bg: string; color: string; icon: React.ElementType; label: string }> = {
  citizen:     { bg: '#EFF6FF', color: '#1D4ED8', icon: Users,  label: 'Citizen' },
  lawyer:      { bg: '#F0FDF4', color: '#166534', icon: Scale,  label: 'Lawyer' },
  admin:       { bg: '#F5F3FF', color: '#7C3AED', icon: Shield, label: 'Admin' },
  super_admin: { bg: '#FEFCE8', color: '#854D0E', icon: Crown,  label: 'Super Admin' },
};

const statusConfig: Record<UserStatus, { bg: string; color: string; dot: string }> = {
  Active:    { bg: '#F0FDF4', color: '#166534', dot: '#10B981' },
  Suspended: { bg: '#FFF1F2', color: '#BE123C', dot: '#EF4444' },
  Pending:   { bg: '#FEFCE8', color: '#854D0E', dot: '#F59E0B' },
};

function getStatus(u: PlatformUser): UserStatus {
  if (!u.is_active) return 'Suspended';
  if (!u.is_verified) return 'Pending';
  return 'Active';
}

function getInitials(name: string) {
  return (name || 'U').split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
}

function formatDate(d: string) {
  return d ? new Date(d).toLocaleDateString('en-PK', { year: 'numeric', month: 'short', day: 'numeric' }) : '—';
}

export default function AdminUsers() {
  const [users, setUsers] = useState<PlatformUser[]>([]);
  const [total, setTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [showFilters, setShowFilters] = useState(false);

  const fetchUsers = async () => {
    setIsLoading(true);
    setError(null);
    try {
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
      const matchesSearch = !searchQuery ||
        (u.full_name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
        (u.email || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
        u.id.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesRole   = roleFilter === 'All' || u.role === roleFilter;
      const matchesStatus = statusFilter === 'All' || getStatus(u) === statusFilter;
      return matchesSearch && matchesRole && matchesStatus;
    });
  }, [users, searchQuery, roleFilter, statusFilter]);

  const handleToggleStatus = async (userId: string, currentlyActive: boolean) => {
    setProcessingId(userId);
    try {
      await userService.updateStatus(userId, !currentlyActive);
      setUsers(prev => prev.map(u => u.id === userId ? { ...u, is_active: !currentlyActive } : u));
      toast.success(`User ${currentlyActive ? 'suspended' : 'activated'} successfully`);
    } catch {
      toast.error('Failed to update user status');
    } finally {
      setProcessingId(null);
    }
  };

  const clearFilters = () => {
    setSearchQuery('');
    setRoleFilter('All');
    setStatusFilter('All');
  };

  const hasActiveFilters = searchQuery || roleFilter !== 'All' || statusFilter !== 'All';

  const stats = [
    { label: 'Total Users',      value: total,                                                    gradient: 'linear-gradient(135deg,#0F766E,#0D9488)', icon: Users },
    { label: 'Citizens',         value: users.filter(u => u.role === 'citizen').length,           gradient: 'linear-gradient(135deg,#6366F1,#8B5CF6)', icon: Users },
    { label: 'Verified Lawyers', value: users.filter(u => u.role === 'lawyer' && u.is_verified).length, gradient: 'linear-gradient(135deg,#059669,#10B981)', icon: Scale },
    { label: 'Suspended',        value: users.filter(u => !u.is_active).length,                  gradient: 'linear-gradient(135deg,#EF4444,#F87171)', icon: AlertCircle },
  ];

  return (
    <div style={{ maxWidth: '1200px' }}>

      {/* ── Header ── */}
      <div className="page-header">
        <div>
          <h1 className="page-title">User Management</h1>
          <p className="page-subtitle">Manage all platform users — citizens, lawyers, and administrators</p>
        </div>
        <button className="btn-secondary" onClick={fetchUsers} disabled={isLoading}>
          <RefreshCw size={14} style={{ animation: isLoading ? 'spin 0.7s linear infinite' : 'none' }} />
          Refresh
        </button>
      </div>

      {/* ── Stat Cards ── */}
      <div className="dash-grid-4" style={{ marginBottom: '24px' }}>
        {stats.map((stat, i) => (
          <div key={stat.label} className="stat-card animate-fade-in-up" style={{ position: 'relative', overflow: 'hidden', animationDelay: `${i * 60}ms` }}>
            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '3px', background: stat.gradient }} />
            <div style={{ position: 'absolute', top: 0, right: 0, width: '60px', height: '60px', background: stat.gradient, opacity: 0.07, borderRadius: '0 0 0 60px' }} />
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '12px' }}>
              <span style={{ fontSize: '11px', fontWeight: '700', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{stat.label}</span>
              <div style={{ width: '32px', height: '32px', background: stat.gradient, borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <stat.icon size={14} color="white" />
              </div>
            </div>
            {isLoading
              ? <Skeleton w="40%" h="26px" r="6px" />
              : <p style={{ fontSize: '30px', fontWeight: '800', color: 'var(--text-primary)', margin: 0, letterSpacing: '-0.04em', fontFamily: 'var(--font-display)', lineHeight: 1 }}>{stat.value.toLocaleString()}</p>
            }
          </div>
        ))}
      </div>

      {/* ── User Table ── */}
      <div className="crm-card animate-fade-in-up" style={{ animationDelay: '200ms' }}>

        {/* Search & Filters */}
        <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)', display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
          {/* Search */}
          <div style={{ position: 'relative', flex: 1, minWidth: '200px' }}>
            <Search size={14} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', pointerEvents: 'none' }} />
            <input
              type="text"
              placeholder="Search by name, email, or ID..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              style={{ width: '100%', padding: '8px 10px 8px 32px', borderRadius: '8px', border: '1px solid var(--border)', fontSize: '13px', outline: 'none', background: 'var(--surface)', color: 'var(--text-primary)', boxSizing: 'border-box' }}
              onFocus={e => e.currentTarget.style.borderColor = T}
              onBlur={e => e.currentTarget.style.borderColor = 'var(--border)'}
            />
          </div>

          {/* Role Filter */}
          <select
            value={roleFilter}
            onChange={e => setRoleFilter(e.target.value)}
            style={{ padding: '8px 12px', borderRadius: '8px', border: '1px solid var(--border)', fontSize: '13px', background: 'var(--surface)', color: 'var(--text-primary)', cursor: 'pointer' }}
          >
            <option value="All">All Roles</option>
            <option value="citizen">Citizens</option>
            <option value="lawyer">Lawyers</option>
            <option value="admin">Admins</option>
          </select>

          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
            style={{ padding: '8px 12px', borderRadius: '8px', border: '1px solid var(--border)', fontSize: '13px', background: 'var(--surface)', color: 'var(--text-primary)', cursor: 'pointer' }}
          >
            <option value="All">All Status</option>
            <option value="Active">Active</option>
            <option value="Pending">Pending</option>
            <option value="Suspended">Suspended</option>
          </select>

          {/* Clear filters */}
          {hasActiveFilters && (
            <button
              onClick={clearFilters}
              style={{ display: 'flex', alignItems: 'center', gap: '5px', padding: '7px 12px', borderRadius: '8px', border: '1px solid #FECDD3', background: '#FFF1F2', color: '#DC2626', fontSize: '12px', fontWeight: '600', cursor: 'pointer' }}
            >
              <X size={12} />Clear
            </button>
          )}

          {/* Count badge */}
          <span style={{ fontSize: '12px', color: 'var(--text-muted)', marginLeft: 'auto', whiteSpace: 'nowrap' }}>
            {filteredUsers.length} of {users.length} users
          </span>
        </div>

        {/* Table */}
        {isLoading ? (
          <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {[1,2,3,4,5].map(i => (
              <div key={i} style={{ display: 'flex', gap: '14px', alignItems: 'center' }}>
                <Skeleton w="36px" h="36px" r="9px" />
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <Skeleton w="45%" h="13px" />
                  <Skeleton w="30%" h="11px" />
                </div>
                <Skeleton w="60px" h="22px" r="99px" />
                <Skeleton w="60px" h="22px" r="99px" />
                <Skeleton w="80px" h="28px" r="7px" />
              </div>
            ))}
          </div>
        ) : error ? (
          <div style={{ padding: '48px', textAlign: 'center' }}>
            <AlertCircle size={32} color="#DC2626" style={{ marginBottom: '12px' }} />
            <p style={{ fontSize: '14px', color: '#DC2626', margin: '0 0 16px' }}>{error}</p>
            <button className="btn-secondary" onClick={fetchUsers}><RefreshCw size={13} />Retry</button>
          </div>
        ) : filteredUsers.length === 0 ? (
          <div style={{ padding: '60px 20px', textAlign: 'center' }}>
            <div style={{ width: '56px', height: '56px', borderRadius: '14px', background: 'rgba(15,118,110,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 14px' }}>
              <Users size={26} color={T} />
            </div>
            <p style={{ fontSize: '15px', fontWeight: '700', color: 'var(--text-primary)', margin: '0 0 6px' }}>
              {users.length === 0 ? 'No users found' : 'No users match your filters'}
            </p>
            {hasActiveFilters && (
              <button className="btn-secondary" style={{ marginTop: '12px', fontSize: '12px' }} onClick={clearFilters}>
                <X size={12} />Clear Filters
              </button>
            )}
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="crm-table">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Joined</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((user, idx) => {
                  const status = getStatus(user);
                  const role   = roleConfig[user.role] || roleConfig.citizen;
                  const st     = statusConfig[status];
                  const RoleIcon = role.icon;
                  return (
                    <tr key={user.id} style={{ animationDelay: `${idx * 30}ms` }} className="animate-fade-in">
                      {/* User */}
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                          <div style={{
                            width: '36px', height: '36px', flexShrink: 0,
                            background: `linear-gradient(135deg, ${T}, #0D9488)`,
                            borderRadius: '9px', display: 'flex', alignItems: 'center',
                            justifyContent: 'center', fontSize: '12px', fontWeight: '800',
                            color: 'white', boxShadow: '0 2px 6px rgba(15,118,110,0.25)',
                          }}>
                            {getInitials(user.full_name)}
                          </div>
                          <div style={{ minWidth: 0 }}>
                            <p style={{ fontSize: '13px', fontWeight: '600', color: 'var(--text-primary)', margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                              {user.full_name}
                            </p>
                            <p style={{ fontSize: '11px', color: 'var(--text-muted)', margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                              {user.email}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Role */}
                      <td>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', padding: '3px 10px', borderRadius: '99px', fontSize: '11px', fontWeight: '600', background: role.bg, color: role.color }}>
                          <RoleIcon size={11} />
                          {role.label}
                        </span>
                      </td>

                      {/* Status */}
                      <td>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', padding: '3px 10px', borderRadius: '99px', fontSize: '11px', fontWeight: '600', background: st.bg, color: st.color }}>
                          <span style={{ width: '5px', height: '5px', borderRadius: '50%', background: st.dot, flexShrink: 0 }} />
                          {status}
                        </span>
                      </td>

                      {/* Joined */}
                      <td style={{ fontSize: '12px', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
                        {formatDate(user.created_at)}
                      </td>

                      {/* Actions */}
                      <td>
                        {user.role !== 'super_admin' && (
                          user.is_active ? (
                            <button
                              onClick={() => handleToggleStatus(user.id, true)}
                              disabled={processingId === user.id}
                              style={{
                                display: 'flex', alignItems: 'center', gap: '5px',
                                padding: '5px 11px', background: '#FFF1F2',
                                border: '1px solid #FECDD3', borderRadius: '7px',
                                fontSize: '11px', fontWeight: '700', color: '#DC2626',
                                cursor: 'pointer', transition: 'all 0.15s',
                                opacity: processingId === user.id ? 0.5 : 1,
                              }}
                            >
                              {processingId === user.id
                                ? <Loader2 size={11} style={{ animation: 'spin 0.7s linear infinite' }} />
                                : <UserX size={11} />
                              }
                              Suspend
                            </button>
                          ) : (
                            <button
                              onClick={() => handleToggleStatus(user.id, false)}
                              disabled={processingId === user.id}
                              style={{
                                display: 'flex', alignItems: 'center', gap: '5px',
                                padding: '5px 11px', background: 'rgba(15,118,110,0.08)',
                                border: '1px solid rgba(15,118,110,0.2)', borderRadius: '7px',
                                fontSize: '11px', fontWeight: '700', color: T,
                                cursor: 'pointer', transition: 'all 0.15s',
                                opacity: processingId === user.id ? 0.5 : 1,
                              }}
                            >
                              {processingId === user.id
                                ? <Loader2 size={11} style={{ animation: 'spin 0.7s linear infinite' }} />
                                : <UserCheck size={11} />
                              }
                              Activate
                            </button>
                          )
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Footer */}
        {!isLoading && !error && (
          <div style={{ padding: '12px 20px', borderTop: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
            <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
              Showing <strong>{filteredUsers.length}</strong> of <strong>{users.length}</strong> users
            </span>
            <div style={{ display: 'flex', gap: '12px' }}>
              {[
                { label: 'Active',    count: users.filter(u => u.is_active && u.is_verified).length,  color: '#10B981' },
                { label: 'Pending',   count: users.filter(u => u.is_active && !u.is_verified).length, color: '#F59E0B' },
                { label: 'Suspended', count: users.filter(u => !u.is_active).length,                  color: '#EF4444' },
              ].map(item => (
                <div key={item.label} style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                  <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: item.color }} />
                  <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{item.label}: <strong style={{ color: 'var(--text-primary)' }}>{item.count}</strong></span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
