'use client';

import { motion } from 'framer-motion';
import {
  Shield,
  Globe,
  Settings,
  Users,
  FileText,
  Database,
  Lock,
  TrendingUp,
  ChevronRight,
} from 'lucide-react';

const metrics = [
  { label: 'Total Citizens', value: '1.2M', sub: 'Registered Population', icon: Users },
  { label: 'Legal Registry', value: '45K', sub: 'Lawyer Hub', icon: FileText },
  { label: 'Case Aggregation', value: '8.9M', sub: 'Total Filings', icon: Globe },
  { label: 'Active Regions', value: '12', sub: 'Infrastructure', icon: Database },
];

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

export default function SuperAdminDashboard() {
  const regions = [
    { name: 'Punjab', cases: '4,500', lawyers: '1,200', growth: '+12%' },
    { name: 'Sindh', cases: '3,200', lawyers: '800', growth: '+8%' },
    { name: 'KPK', cases: '1,800', lawyers: '450', growth: '+5%' },
    { name: 'Balochistan', cases: '450', lawyers: '120', growth: '+2%' },
  ];

  const systemConfig = [
    { icon: Lock, title: 'Security Protocols', sub: 'Latest audit passed' },
    { icon: Users, title: 'Multi-Tenant Keys', sub: '45 active tenants' },
    { icon: Database, title: 'PostGIS Layer', sub: 'Geo-data optimized' },
  ];

  return (
    <motion.div
      className="w-full max-w-300 mx-auto px-3 sm:px-4 lg:px-0 font-display"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      {/* Page Header */}
      <motion.div className="page-header flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3" variants={itemVariants}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
            <Shield size={14} color="#01411C" />
            <span style={{ fontSize: '11px', fontWeight: '600', color: '#01411C', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Platform Master Control
            </span>
          </div>
          <h1 className="page-title">National Dashboard</h1>
          <p className="page-subtitle">System-wide overview across all regions and tenants</p>
        </div>
        <div className="w-full sm:w-auto" style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <motion.button className="btn-secondary" whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }}>
            <TrendingUp size={14} />
            Analytics
          </motion.button>
          <motion.button className="btn-primary" whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }}>
            <Settings size={14} />
            Global Config
          </motion.button>
        </div>
      </motion.div>

      {/* Metrics */}
      <motion.div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6" variants={itemVariants}>
        {metrics.map((m) => (
          <motion.div key={m.label} className="stat-card" whileHover={{ y: -4 }} transition={{ duration: 0.2 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
              <span style={{ fontSize: '12px', color: '#6b7280', fontWeight: '500' }}>{m.label}</span>
              <div style={{
                width: '28px', height: '28px', background: '#f0faf4', borderRadius: '6px',
                display: 'flex', alignItems: 'center', justifyContent: 'center'
              }}>
                <m.icon size={14} color="#01411C" />
              </div>
            </div>
            <p style={{ fontSize: '24px', fontWeight: '700', color: '#111827', margin: '0 0 2px' }}>{m.value}</p>
            <p style={{ fontSize: '11px', color: '#6b7280', margin: 0 }}>{m.sub}</p>
          </motion.div>
        ))}
      </motion.div>

      {/* Content Grid */}
      <motion.div className="grid grid-cols-1 xl:grid-cols-[1fr_280px] gap-5" variants={itemVariants}>
        {/* Regional Table */}
        <motion.div className="crm-card" whileHover={{ y: -2 }} transition={{ duration: 0.2 }}>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2" style={{
            padding: '16px 20px', borderBottom: '1px solid #e5e7eb'
          }}>
            <div>
              <h2 style={{ fontSize: '14px', fontWeight: '600', color: '#111827', margin: '0 0 2px' }}>
                National Region Monitoring
              </h2>
              <p style={{ fontSize: '12px', color: '#6b7280', margin: 0 }}>
                4 provinces reporting
              </p>
            </div>
            <button className="btn-secondary" style={{ fontSize: '12px' }}>
              <Globe size={13} />
              All Regions
            </button>
          </div>
          {/* Mobile Card View */}
          <div className="md:hidden space-y-3 p-4">
            {regions.map((region) => (
              <motion.div
                key={region.name}
                className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm"
                whileHover={{ y: -3 }}
                whileTap={{ scale: 0.98 }}
                transition={{ duration: 0.2 }}
              >
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div>
                    <p className="text-sm font-semibold text-gray-900">{region.name}</p>
                    <p className="text-xs text-gray-500 mt-1">National region monitoring</p>
                  </div>
                  <motion.div
                    className="w-8 h-8 bg-pak-green rounded-full flex items-center justify-center text-white"
                    whileHover={{ scale: 1.08, rotate: 4 }}
                  >
                    <Globe size={14} />
                  </motion.div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-lg bg-green-50 p-3">
                    <p className="text-[11px] uppercase tracking-wide text-gray-500 mb-1">Cases</p>
                    <p className="text-sm font-semibold text-gray-900">{region.cases}</p>
                  </div>
                  <div className="rounded-lg bg-blue-50 p-3">
                    <p className="text-[11px] uppercase tracking-wide text-gray-500 mb-1">Lawyers</p>
                    <p className="text-sm font-semibold text-gray-900">{region.lawyers}</p>
                  </div>
                </div>

                <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-100">
                  <span className="text-xs text-gray-500">Growth</span>
                  <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-pak-green-50 border border-pak-green-100 text-pak-green">
                    {region.growth}
                  </span>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Desktop Table View */}
          <div className="hidden md:block" style={{ overflowX: 'auto' }}>
            <table className="crm-table">
              <thead>
                <tr>
                  <th>Province</th>
                  <th>Total Cases</th>
                  <th>Counsel Strength</th>
                  <th>Growth</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {regions.map((region) => (
                  <tr key={region.name}>
                    <td style={{ fontWeight: '600', color: '#111827' }}>{region.name}</td>
                    <td>{region.cases}</td>
                    <td>{region.lawyers}</td>
                    <td>
                      <span style={{
                        padding: '2px 8px', background: '#f0faf4', border: '1px solid #dcf5e7',
                        borderRadius: '4px', fontSize: '11px', fontWeight: '600', color: '#01411C'
                      }}>
                        {region.growth}
                      </span>
                    </td>
                    <td>
                      <button style={{
                        background: 'none', border: 'none', cursor: 'pointer',
                        color: '#9ca3af', padding: '4px'
                      }}>
                        <ChevronRight size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Compute Capacity Bar */}
          <div style={{ padding: '16px 20px', borderTop: '1px solid #e5e7eb' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
              <span style={{ fontSize: '12px', color: '#6b7280' }}>Compute Capacity</span>
              <span style={{ fontSize: '12px', fontWeight: '600', color: '#111827' }}>88% Utilized</span>
            </div>
            <div style={{ height: '4px', background: '#e5e7eb', borderRadius: '4px' }}>
              <motion.div
                style={{ height: '100%', background: '#01411C', borderRadius: '4px' }}
                initial={{ width: 0 }}
                animate={{ width: '88%' }}
                transition={{ duration: 0.8, ease: 'easeOut', delay: 0.2 }}
              />
            </div>
          </div>
        </motion.div>

        {/* System Config */}
        <motion.div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }} variants={itemVariants}>
          <motion.div className="crm-card" whileHover={{ y: -2 }} transition={{ duration: 0.2 }}>
            <div style={{ padding: '14px 16px', borderBottom: '1px solid #e5e7eb' }}>
              <h3 style={{ fontSize: '13px', fontWeight: '600', color: '#111827', margin: 0 }}>System Config</h3>
            </div>
            <div style={{ padding: '8px 0' }}>
              {systemConfig.map((item, i) => (
                <motion.div key={i} style={{
                  display: 'flex', alignItems: 'center', gap: '10px',
                  padding: '10px 16px',
                  borderBottom: i < systemConfig.length - 1 ? '1px solid #f3f4f6' : 'none',
                  cursor: 'pointer'
                }} whileHover={{ x: 2 }}>
                  <div style={{
                    width: '28px', height: '28px', background: '#f0faf4', borderRadius: '6px',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
                  }}>
                    <item.icon size={13} color="#01411C" />
                  </div>
                  <div>
                    <p style={{ fontSize: '12px', fontWeight: '500', color: '#111827', margin: '0 0 1px' }}>
                      {item.title}
                    </p>
                    <p style={{ fontSize: '11px', color: '#6b7280', margin: 0 }}>{item.sub}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Audit button */}
          <motion.button className="btn-primary" style={{ justifyContent: 'center', padding: '12px' }} whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }}>
            <Shield size={14} />
            Global System Audit
          </motion.button>

          {/* Quick stats */}
          <motion.div className="crm-card" style={{ padding: '16px' }} whileHover={{ y: -2 }} transition={{ duration: 0.2 }}>
            <h3 style={{ fontSize: '12px', fontWeight: '600', color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.05em', margin: '0 0 12px' }}>
              Platform Status
            </h3>
            {[
              { label: 'Uptime', value: '99.9%' },
              { label: 'Active Sessions', value: '1,247' },
              { label: 'API Requests/min', value: '3,400' },
            ].map((item, i) => (
              <div key={i} style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                padding: '8px 0',
                borderBottom: i < 2 ? '1px solid #f3f4f6' : 'none'
              }}>
                <span style={{ fontSize: '12px', color: '#6b7280' }}>{item.label}</span>
                <span style={{ fontSize: '12px', fontWeight: '600', color: '#111827' }}>{item.value}</span>
              </div>
            ))}
          </motion.div>
        </motion.div>
      </motion.div>
    </motion.div>
  );
}
