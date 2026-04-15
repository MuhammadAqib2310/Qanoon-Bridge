'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Database, 
  Globe, 
  Users, 
  Shield, 
  Settings, 
  Search,
  CheckCircle,
  AlertCircle,
  Plus,
  Activity,
  MapPin
} from 'lucide-react';
import { toast } from 'react-hot-toast';

interface Tenant {
  id: string;
  name: string;
  region: string;
  province: string;
  status: 'Active' | 'Provisioning' | 'Maintenance';
  users: number;
  lawyers: number;
  cases: number;
  dbSchema: string;
  lastSync: string;
}

const statusStyle: Record<string, { background: string; color: string }> = {
  Active: { background: '#dcf5e7', color: '#01411C' },
  Provisioning: { background: '#dbeafe', color: '#1e40af' },
  Maintenance: { background: '#fef9c3', color: '#854d0e' },
};

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 14 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.35, ease: 'easeOut' as const },
  },
};

const cardContainerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.06,
    },
  },
};

const cardItemVariants = {
  hidden: { opacity: 0, y: 20, scale: 0.95 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.3, ease: 'easeOut' as const },
  },
};

export default function SuperAdminTenants() {
  const [searchQuery, setSearchQuery] = useState('');

  const getRegionCode = (region: string) => {
    if (region.length <= 3) return region.toUpperCase();
    const words = region.trim().split(/\s+/);
    if (words.length > 1) {
      return words.map((word) => word.charAt(0)).join('').slice(0, 3).toUpperCase();
    }
    return region.slice(0, 3).toUpperCase();
  };

  const tenants: Tenant[] = [
    { id: 'TN-PB', name: 'Punjab Region', region: 'Punjab', province: 'Punjab', status: 'Active', users: 8500, lawyers: 280, cases: 4500, dbSchema: 'tenant_punjab', lastSync: '2 min ago' },
    { id: 'TN-SD', name: 'Sindh Region', region: 'Sindh', province: 'Sindh', status: 'Active', users: 5200, lawyers: 180, cases: 3200, dbSchema: 'tenant_sindh', lastSync: '5 min ago' },
    { id: 'TN-KP', name: 'KPK Region', region: 'KPK', province: 'Khyber Pakhtunkhwa', status: 'Active', users: 2800, lawyers: 95, cases: 1800, dbSchema: 'tenant_kpk', lastSync: '3 min ago' },
    { id: 'TN-BL', name: 'Balochistan Region', region: 'Balochistan', province: 'Balochistan', status: 'Provisioning', users: 900, lawyers: 32, cases: 450, dbSchema: 'tenant_balochistan', lastSync: '8 min ago' },
    { id: 'TN-ICT', name: 'Federal Capital', region: 'ICT', province: 'Islamabad', status: 'Active', users: 3100, lawyers: 120, cases: 1200, dbSchema: 'tenant_ict', lastSync: '1 min ago' },
    { id: 'TN-GB', name: 'Gilgit-Baltistan', region: 'GB', province: 'Gilgit-Baltistan', status: 'Maintenance', users: 340, lawyers: 12, cases: 85, dbSchema: 'tenant_gb', lastSync: '15 min ago' },
  ];

  const filteredTenants = tenants.filter(t =>
    t.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    t.region.toLowerCase().includes(searchQuery.toLowerCase()) ||
    t.id.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const totalUsers = tenants.reduce((sum, t) => sum + t.users, 0);
  const totalLawyers = tenants.reduce((sum, t) => sum + t.lawyers, 0);
  const totalCases = tenants.reduce((sum, t) => sum + t.cases, 0);
  const activeTenants = tenants.filter(t => t.status === 'Active').length;

  return (
    <motion.div
      className="w-full max-w-300 mx-auto px-3 sm:px-4 lg:px-0 font-display"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      <motion.div className="page-header flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4" variants={itemVariants}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
            <Database size={14} color="#01411C" />
            <span style={{ fontSize: '11px', fontWeight: '600', color: '#01411C', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Multi-Tenant Infrastructure
            </span>
          </div>
          <h1 className="page-title">Tenant Management</h1>
          <p className="page-subtitle">Manage regional database schemas, isolations, and tenant provisioning</p>
        </div>
        <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:flex-wrap">
          <motion.button className="btn-secondary w-full justify-center sm:w-auto" onClick={() => toast.success('Running health check across all tenants...')} whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }}>
            <Activity size={14} />
            Health Check
          </motion.button>
          <motion.button className="btn-primary w-full justify-center sm:w-auto" whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }}>
            <Plus size={14} />
            Provision Tenant
          </motion.button>
        </div>
      </motion.div>

      {/* Aggregate Stats */}
      <motion.div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6 items-stretch" variants={itemVariants}>
        {[
          { label: 'Active Tenants', value: `${activeTenants}/${tenants.length}`, icon: Database },
          { label: 'Total Users', value: totalUsers.toLocaleString(), icon: Users },
          { label: 'Total Lawyers', value: totalLawyers.toLocaleString(), icon: Shield },
          { label: 'Total Cases', value: totalCases.toLocaleString(), icon: Globe },
        ].map((stat) => (
          <motion.div key={stat.label} className="stat-card text-center" whileHover={{ y: -4 }} transition={{ duration: 0.2 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
              <span style={{ fontSize: '12px', color: '#6b7280', fontWeight: '500' }}>{stat.label}</span>
              <div style={{ width: '28px', height: '28px', background: '#f0faf4', borderRadius: '6px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <stat.icon size={14} color="#01411C" />
              </div>
            </div>
            <p style={{ fontSize: '24px', fontWeight: '700', color: '#111827', margin: 0 }}>{stat.value}</p>
          </motion.div>
        ))}
      </motion.div>

      {/* Tenant Table */}
      <motion.div className="crm-card" variants={itemVariants} whileHover={{ y: -2 }} transition={{ duration: 0.2 }}>
        <div className="flex flex-col sm:flex-row gap-3 p-4 sm:p-5 border-b border-gray-200">
          <div className="relative w-full sm:flex-1">
            <Search size={14} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} />
            <input
              type="text"
              placeholder="Search tenants by name or region..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full px-2 py-2 pl-8 text-sm border border-gray-200 rounded"
            />
          </div>
        </div>
        {/* Mobile Card View */}
        <motion.div 
          className="md:hidden space-y-4 p-4"
          variants={cardContainerVariants}
          initial="hidden"
          animate="visible"
        >
          {filteredTenants.map((tenant) => (
            <motion.div 
              key={tenant.id} 
              className="bg-white border border-gray-200 rounded-xl p-4 space-y-4 cursor-pointer" 
              variants={cardItemVariants}
              whileHover={{ y: -4, boxShadow: '0 10px 25px rgba(0, 0, 0, 0.1)' }} 
              whileTap={{ scale: 0.98 }}
              transition={{ duration: 0.3 }}
            >
              <motion.div className="flex items-center justify-between gap-3" whileHover={{ x: 2 }}>
                <div className="flex min-w-0 items-center gap-3">
                  <motion.div 
                    className="w-9 h-9 bg-pak-green rounded text-white text-xs font-bold flex items-center justify-center"
                    whileHover={{ scale: 1.1 }}
                  >
                    {getRegionCode(tenant.region)}
                  </motion.div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-gray-900 leading-5 wrap-break-word">{tenant.name}</p>
                    <p className="text-xs text-gray-500 font-mono break-all mt-0.5">{tenant.id}</p>
                  </div>
                </div>
                <motion.button
                  onClick={() => toast.success(`Opening ${tenant.name} tenant controls...`)}
                  whileHover={{ scale: 1.15, rotate: 10 }}
                  whileTap={{ scale: 0.9 }}
                  className="text-gray-400 hover:text-pak-green transition-colors"
                >
                  <Settings size={16} />
                </motion.button>
              </motion.div>
              <motion.div className="h-px bg-gray-100" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }} />

              <motion.div className="rounded-lg bg-gray-50 px-3 py-2.5" variants={cardItemVariants}>
                <p className="text-[11px] font-semibold uppercase tracking-wide text-gray-500 mb-1">Province</p>
                <p className="text-sm font-medium text-gray-900 flex items-start gap-1.5 wrap-break-word"><MapPin size={12} className="mt-0.5 shrink-0" />{tenant.province}</p>
              </motion.div>

              <motion.div className="grid grid-cols-2 gap-3" variants={cardContainerVariants} initial="hidden" animate="visible">
                <motion.div className="rounded-lg border border-gray-100 bg-white px-3 py-2.5" variants={cardItemVariants}>
                  <p className="text-[11px] text-gray-500 mb-1">Users</p>
                  <p className="text-sm font-semibold text-gray-900 leading-5">{tenant.users.toLocaleString()}</p>
                </motion.div>
                <motion.div className="rounded-lg border border-gray-100 bg-white px-3 py-2.5" variants={cardItemVariants}>
                  <p className="text-[11px] text-gray-500 mb-1">Lawyers</p>
                  <p className="text-sm font-semibold text-gray-900 leading-5">{tenant.lawyers}</p>
                </motion.div>
                <motion.div className="rounded-lg border border-gray-100 bg-white px-3 py-2.5 col-span-2" variants={cardItemVariants}>
                  <p className="text-[11px] text-gray-500 mb-1">Cases</p>
                  <p className="text-sm font-semibold text-gray-900 leading-5">{tenant.cases.toLocaleString()}</p>
                </motion.div>
              </motion.div>

              <motion.div className="grid grid-cols-2 gap-3 items-center" variants={cardContainerVariants} initial="hidden" animate="visible">
                <motion.div variants={cardItemVariants}>
                  <p className="text-[11px] text-gray-500 mb-1">Status</p>
                  <span className="badge" style={statusStyle[tenant.status]}>{tenant.status}</span>
                </motion.div>
                <motion.div className="text-right" variants={cardItemVariants}>
                  <p className="text-[11px] text-gray-500 mb-1">Last Sync</p>
                  <motion.div 
                    className="flex items-center justify-end gap-1 text-xs text-gray-600"
                    animate={{ opacity: [0.6, 1] }}
                    transition={{ duration: 1, repeat: Infinity }}
                  >
                    <motion.div 
                      className="w-1.5 h-1.5 rounded-full" 
                      style={{ background: tenant.status === 'Active' ? '#01411C' : '#fbbf24' }}
                      animate={{ scale: [1, 1.2, 1] }}
                      transition={{ duration: 1.5, repeat: Infinity }}
                    />
                    {tenant.lastSync}
                  </motion.div>
                </motion.div>
              </motion.div>
            </motion.div>
          ))}
        </motion.div>

        {/* Desktop Table View */}
        <div className="hidden md:block overflow-x-auto">
          <table className="crm-table">
            <thead>
              <tr>
                <th>Tenant</th>
                <th className="hidden lg:table-cell">Province</th>
                <th className="hidden lg:table-cell">Users</th>
                <th className="hidden xl:table-cell">Lawyers</th>
                <th className="hidden xl:table-cell">Cases</th>
                <th className="hidden 2xl:table-cell">DB Schema</th>
                <th>Status</th>
                <th className="hidden lg:table-cell">Last Sync</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {filteredTenants.map((tenant) => (
                <tr key={tenant.id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <div style={{ 
                        width: '32px', height: '32px', background: '#01411C', borderRadius: '6px',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: '10px', fontWeight: '700', color: 'white'
                      }}>
                        {getRegionCode(tenant.region)}
                      </div>
                      <div>
                        <p style={{ fontSize: '13px', fontWeight: '600', margin: 0, overflowWrap: 'anywhere' }}>{tenant.name}</p>
                        <p style={{ fontSize: '11px', color: '#9ca3af', margin: 0, fontFamily: 'monospace' }}>{tenant.id}</p>
                      </div>
                    </div>
                  </td>
                  <td className="hidden lg:table-cell">
                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#6b7280', fontSize: '13px' }}>
                      <MapPin size={11} />
                      {tenant.province}
                    </span>
                  </td>
                  <td className="hidden lg:table-cell font-semibold">{tenant.users.toLocaleString()}</td>
                  <td className="hidden xl:table-cell font-semibold">{tenant.lawyers}</td>
                  <td className="hidden xl:table-cell font-semibold">{tenant.cases.toLocaleString()}</td>
                  <td className="hidden 2xl:table-cell">
                    <span style={{ fontSize: '11px', fontFamily: 'monospace', padding: '2px 8px', background: '#f9fafb', border: '1px solid #e5e7eb', borderRadius: '4px' }}>
                      {tenant.dbSchema}
                    </span>
                  </td>
                  <td>
                    <span className="badge" style={statusStyle[tenant.status]}>{tenant.status}</span>
                  </td>
                  <td className="hidden lg:table-cell">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#6b7280' }}>
                      <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: tenant.status === 'Active' ? '#01411C' : '#fbbf24' }} />
                      <span style={{ fontSize: '11px' }}>{tenant.lastSync}</span>
                    </div>
                  </td>
                  <td>
                    <motion.button
                      onClick={() => toast.success(`Opening ${tenant.name} tenant controls...`)}
                      style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#9ca3af', padding: '4px' }}
                      whileHover={{ scale: 1.08 }}
                      whileTap={{ scale: 0.96 }}
                    >
                      <Settings size={14} />
                    </motion.button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Footer */}
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 p-4 sm:p-5 border-t border-gray-200">
          <span className="text-xs text-gray-500">{filteredTenants.length} of {tenants.length} tenants</span>
          <div className="flex flex-wrap items-center gap-4">
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <CheckCircle size={12} color="#01411C" />
              <span style={{ fontSize: '11px', color: '#01411C', fontWeight: '600' }}>{activeTenants} Active</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <AlertCircle size={12} color="#854d0e" />
              <span style={{ fontSize: '11px', color: '#854d0e', fontWeight: '600' }}>{tenants.length - activeTenants} Other</span>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
