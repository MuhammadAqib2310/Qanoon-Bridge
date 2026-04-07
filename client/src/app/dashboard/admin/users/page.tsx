'use client';

import { useState, useMemo } from 'react';
import { 
  Users, 
  Search, 
  Filter, 
  ChevronRight, 
  Shield, 
  MapPin,
  Mail,
  MoreHorizontal,
  UserCheck,
  UserX,
  Eye
} from 'lucide-react';
import { toast } from 'react-hot-toast';

type UserRole = 'citizen' | 'lawyer' | 'admin';
type UserStatus = 'Active' | 'Suspended' | 'Pending';

interface PlatformUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  district: string;
  joinDate: string;
}

const roleStyle: Record<UserRole, { background: string; color: string }> = {
  citizen: { background: '#dbeafe', color: '#1e40af' },
  lawyer: { background: '#dcf5e7', color: '#01411C' },
  admin: { background: '#f3e8ff', color: '#7c3aed' },
};

const statusStyle: Record<UserStatus, { background: string; color: string }> = {
  Active: { background: '#dcf5e7', color: '#01411C' },
  Suspended: { background: '#fee2e2', color: '#991b1b' },
  Pending: { background: '#fef9c3', color: '#854d0e' },
};

export default function AdminUsers() {
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('All');

  const users: PlatformUser[] = [
    { id: 'U-1001', name: 'Ahmed Khan', email: 'ahmed@mail.com', role: 'citizen', status: 'Active', district: 'Lahore', joinDate: '2026-03-01' },
    { id: 'U-1002', name: 'Adv. Sabir Ahmed', email: 'sabir@qbridge.pk', role: 'lawyer', status: 'Active', district: 'Lahore', joinDate: '2026-02-15' },
    { id: 'U-1003', name: 'Fatima Noor', email: 'fatima@mail.com', role: 'citizen', status: 'Pending', district: 'Karachi', joinDate: '2026-03-25' },
    { id: 'U-1004', name: 'Adv. Usman Ghani', email: 'usman@qbridge.pk', role: 'lawyer', status: 'Active', district: 'Islamabad', joinDate: '2026-01-10' },
    { id: 'U-1005', name: 'Zoya Malik', email: 'zoya@mail.com', role: 'citizen', status: 'Active', district: 'Multan', joinDate: '2026-03-18' },
    { id: 'U-1006', name: 'Adv. Mahrin Shah', email: 'mahrin@qbridge.pk', role: 'lawyer', status: 'Suspended', district: 'Karachi', joinDate: '2026-02-28' },
    { id: 'U-1007', name: 'Regional Admin Punjab', email: 'admin.punjab@qbridge.pk', role: 'admin', status: 'Active', district: 'Lahore', joinDate: '2026-01-01' },
  ];

  const filteredUsers = useMemo(() => {
    return users.filter(u => {
      const matchesSearch = u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                           u.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
                           u.id.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesRole = roleFilter === 'All' || u.role === roleFilter;
      return matchesSearch && matchesRole;
    });
  }, [searchQuery, roleFilter]);

  const handleAction = (userId: string, action: string) => {
    toast.success(`User ${userId}: ${action} action applied`);
  };

  return (
    <div style={{ maxWidth: '1200px' }}>
      <div className="page-header" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h1 className="page-title">User Management Registry</h1>
          <p className="page-subtitle">Manage all platform users — citizens, lawyers, and regional administrators</p>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button className="btn-secondary" onClick={() => toast.success('Export started...')}>Export CSV</button>
          <button className="btn-primary">
            <Users size={14} />
            Invite User
          </button>
        </div>
      </div>

      {/* Stats Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginBottom: '24px' }}>
        {[
          { label: 'Total Users', value: '12,495', change: '+8.2%' },
          { label: 'Active Citizens', value: '11,800', change: '+7.5%' },
          { label: 'Verified Lawyers', value: '450', change: '+3.1%' },
          { label: 'Suspended', value: '14', change: '-2' },
        ].map((stat) => (
          <div key={stat.label} className="stat-card">
            <p style={{ fontSize: '12px', color: '#6b7280', fontWeight: '500', margin: '0 0 8px' }}>{stat.label}</p>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
              <p style={{ fontSize: '24px', fontWeight: '700', color: '#111827', margin: 0 }}>{stat.value}</p>
              <span style={{ fontSize: '11px', fontWeight: '600', color: '#01411C' }}>{stat.change}</span>
            </div>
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
              style={{ width: '100%', padding: '8px 10px 8px 32px', borderRadius: '6px', border: '1px solid #e5e7eb', fontSize: '13px' }}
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
        <div style={{ overflowX: 'auto' }}>
          <table className="crm-table">
            <thead>
              <tr>
                <th>User ID</th>
                <th>Name & Email</th>
                <th>Role</th>
                <th>District</th>
                <th>Status</th>
                <th>Joined</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.length > 0 ? filteredUsers.map((user) => (
                <tr key={user.id}>
                  <td>
                    <span style={{ fontFamily: 'monospace', fontWeight: '600', color: '#01411C' }}>{user.id}</span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <div style={{ 
                        width: '30px', height: '30px', background: '#01411C', borderRadius: '6px',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: '11px', fontWeight: '700', color: 'white', flexShrink: 0
                      }}>
                        {user.name.charAt(0)}
                      </div>
                      <div>
                        <p style={{ fontWeight: '600', margin: 0, fontSize: '13px' }}>{user.name}</p>
                        <p style={{ fontSize: '11px', color: '#6b7280', margin: 0 }}>{user.email}</p>
                      </div>
                    </div>
                  </td>
                  <td>
                    <span className="badge" style={roleStyle[user.role]}>
                      {user.role.charAt(0).toUpperCase() + user.role.slice(1)}
                    </span>
                  </td>
                  <td>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#6b7280', fontSize: '13px' }}>
                      <MapPin size={11} />
                      {user.district}
                    </span>
                  </td>
                  <td>
                    <span className="badge" style={statusStyle[user.status]}>{user.status}</span>
                  </td>
                  <td style={{ color: '#9ca3af', fontSize: '13px' }}>{user.joinDate}</td>
                  <td>
                    <div style={{ display: 'flex', gap: '4px' }}>
                      <button 
                        onClick={() => handleAction(user.id, 'View')}
                        style={{ background: 'none', border: '1px solid #e5e7eb', borderRadius: '4px', padding: '4px 6px', cursor: 'pointer', color: '#374151' }}
                      >
                        <Eye size={13} />
                      </button>
                      {user.status === 'Active' ? (
                        <button 
                          onClick={() => handleAction(user.id, 'Suspend')}
                          style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: '4px', padding: '4px 6px', cursor: 'pointer', color: '#dc2626' }}
                        >
                          <UserX size={13} />
                        </button>
                      ) : (
                        <button 
                          onClick={() => handleAction(user.id, 'Activate')}
                          style={{ background: '#f0faf4', border: '1px solid #dcf5e7', borderRadius: '4px', padding: '4px 6px', cursor: 'pointer', color: '#01411C' }}
                        >
                          <UserCheck size={13} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', padding: '40px', color: '#6b7280' }}>
                    No users found matching your criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        {/* Pagination Footer */}
        <div style={{ padding: '12px 20px', borderTop: '1px solid #e5e7eb', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: '12px', color: '#6b7280' }}>Showing {filteredUsers.length} of {users.length} users</span>
          <div style={{ display: 'flex', gap: '4px' }}>
            {[1, 2, 3].map(p => (
              <button 
                key={p}
                style={{ 
                  width: '28px', height: '28px', borderRadius: '4px', border: '1px solid #e5e7eb',
                  background: p === 1 ? '#01411C' : 'white', color: p === 1 ? 'white' : '#374151',
                  fontSize: '12px', fontWeight: '600', cursor: 'pointer'
                }}
              >
                {p}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
