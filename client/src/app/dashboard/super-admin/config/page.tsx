'use client';

import { useState } from 'react';
import { Settings, Shield, Lock, Zap, Bell, Server, Save, Globe, RefreshCw, Database } from 'lucide-react';
import { toast } from 'react-hot-toast';

export default function GlobalConfig() {
  const [isSaving, setIsSaving] = useState(false);
  const [securityToggles, setSecurityToggles] = useState([true, true, true]);
  const [autoAgg, setAutoAgg] = useState(false);

  const handleSave = () => {
    setIsSaving(true);
    setTimeout(() => {
      setIsSaving(false);
      toast.success('Master configuration propagation complete');
    }, 1500);
  };

  const toggleSecurity = (idx: number) => {
    setSecurityToggles(prev => prev.map((v, i) => i === idx ? !v : v));
  };

  return (
    <div style={{ maxWidth: '900px' }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Global Master Configuration</h1>
          <p className="page-subtitle">Platform-wide infrastructure policies, security headers, and core API parameters</p>
        </div>
        <button
          className="btn-primary"
          onClick={handleSave}
          disabled={isSaving}
        >
          <Zap size={14} />
          {isSaving ? 'Propagating...' : 'Propagate Config'}
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: '24px' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* Security Policy */}
          <div className="crm-card" style={{ padding: '24px' }}>
            <h3 style={{ fontSize: '15px', fontWeight: '700', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Shield size={18} color="#01411C" />
              Master Security Policy (MSP)
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {[
                { label: 'End-to-End Encryption', sub: 'Mandatory for all legal documents' },
                { label: 'Blockchain Audit Trail', sub: 'Enable immutable case filing logs' },
                { label: 'Multi-Tenant Isolation', sub: 'Strict database logical separation' },
              ].map((item, idx) => (
                <div key={idx} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '16px' }}>
                  <div>
                    <p style={{ fontSize: '13px', fontWeight: '600', margin: 0 }}>{item.label}</p>
                    <p style={{ fontSize: '11px', color: '#6b7280', margin: 0 }}>{item.sub}</p>
                  </div>
                  <button
                    onClick={() => toggleSecurity(idx)}
                    style={{
                      width: '40px', height: '22px', flexShrink: 0,
                      background: securityToggles[idx] ? '#01411C' : '#e5e7eb',
                      borderRadius: '11px', position: 'relative', border: 'none', cursor: 'pointer',
                      transition: 'background 0.2s'
                    }}
                  >
                    <div style={{
                      width: '16px', height: '16px', background: 'white', borderRadius: '50%',
                      position: 'absolute', top: '3px',
                      right: securityToggles[idx] ? '3px' : 'auto',
                      left: securityToggles[idx] ? 'auto' : '3px',
                      transition: 'left 0.2s, right 0.2s'
                    }} />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Infrastructure Routing */}
          <div className="crm-card" style={{ padding: '24px' }}>
            <h3 style={{ fontSize: '15px', fontWeight: '700', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Server size={18} color="#01411C" />
              Infrastructure Routing
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div>
                <label style={{ fontSize: '11px', fontWeight: '700', color: '#6b7280', display: 'block', marginBottom: '6px' }}>API Version Lock</label>
                <select style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #e5e7eb', fontSize: '13px' }}>
                  <option>v1.5.0-stable</option>
                  <option>v1.6.0-beta</option>
                </select>
              </div>
              <div>
                <label style={{ fontSize: '11px', fontWeight: '700', color: '#6b7280', display: 'block', marginBottom: '6px' }}>Cache TTL (ms)</label>
                <input type="number" defaultValue={3600000} style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #e5e7eb', fontSize: '13px', boxSizing: 'border-box' }} />
              </div>
              <div>
                <label style={{ fontSize: '11px', fontWeight: '700', color: '#6b7280', display: 'block', marginBottom: '6px' }}>Max Geofence Radius (km)</label>
                <input type="number" defaultValue={50} style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #e5e7eb', fontSize: '13px', boxSizing: 'border-box' }} />
              </div>
              <div>
                <label style={{ fontSize: '11px', fontWeight: '700', color: '#6b7280', display: 'block', marginBottom: '6px' }}>Rate Limit (req/min)</label>
                <input type="number" defaultValue={100} style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #e5e7eb', fontSize: '13px', boxSizing: 'border-box' }} />
              </div>
            </div>
          </div>

          {/* Notification Policy */}
          <div className="crm-card" style={{ padding: '24px' }}>
            <h3 style={{ fontSize: '15px', fontWeight: '700', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Bell size={18} color="#01411C" />
              Notification Policy
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {[
                { label: 'Email Alerts for Critical Events', enabled: true },
                { label: 'SMS Notifications for Hearings', enabled: false },
                { label: 'Auto-Aggregation Alerts', enabled: autoAgg },
              ].map((item, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span style={{ fontSize: '13px', color: '#374151' }}>{item.label}</span>
                  <button
                    onClick={() => i === 2 && setAutoAgg(!autoAgg)}
                    style={{
                      width: '36px', height: '20px', flexShrink: 0,
                      background: item.enabled ? '#01411C' : '#e5e7eb',
                      borderRadius: '10px', position: 'relative', border: 'none', cursor: 'pointer'
                    }}
                  >
                    <div style={{
                      width: '14px', height: '14px', background: 'white', borderRadius: '50%',
                      position: 'absolute', top: '3px',
                      right: item.enabled ? '3px' : 'auto',
                      left: item.enabled ? 'auto' : '3px',
                    }} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Sidebar */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* System Integrity */}
          <div className="crm-card" style={{ padding: '20px' }}>
            <h4 style={{ fontSize: '12px', fontWeight: '700', color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '12px' }}>
              System Integrity
            </h4>
            {[
              { label: 'Auth Service', status: 'Up' },
              { label: 'DB Layer', status: 'Active' },
              { label: 'Geo Engine', status: 'Running' },
              { label: 'Audit Chain', status: 'Synced' },
            ].map((item, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 10px', background: '#f0faf4', borderRadius: '6px', marginBottom: '6px' }}>
                <div style={{ width: '6px', height: '6px', background: '#059669', borderRadius: '50%', flexShrink: 0 }} />
                <span style={{ fontSize: '11px', fontWeight: '600', color: '#01411C' }}>{item.label}: {item.status}</span>
              </div>
            ))}
          </div>

          {/* Quick Actions */}
          <div className="crm-card" style={{ padding: '20px' }}>
            <h4 style={{ fontSize: '12px', fontWeight: '700', color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '12px' }}>
              Quick Actions
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <button className="btn-secondary" style={{ justifyContent: 'flex-start', width: '100%' }} onClick={() => toast.success('Re-indexing search...')}>
                <RefreshCw size={13} />
                Re-index Search
              </button>
              <button className="btn-secondary" style={{ justifyContent: 'flex-start', width: '100%' }} onClick={() => toast.success('Auth cache flushed')}>
                <Lock size={13} />
                Flush Auth Cache
              </button>
              <button className="btn-secondary" style={{ justifyContent: 'flex-start', width: '100%' }} onClick={() => toast.success('DB backup initiated')}>
                <Database size={13} />
                Backup Database
              </button>
            </div>
          </div>

          {/* Emergency Mode */}
          <div className="crm-card" style={{ padding: '20px', borderColor: '#fecaca', background: '#fef2f2' }}>
            <h4 style={{ fontSize: '12px', fontWeight: '700', color: '#dc2626', marginBottom: '8px' }}>Emergency Mode</h4>
            <p style={{ fontSize: '11px', color: '#991b1b', marginBottom: '12px', lineHeight: '1.5' }}>
              Disable all case filings nationwide in case of system-wide audit.
            </p>
            <button
              className="btn-secondary"
              style={{ width: '100%', borderColor: '#fecaca', color: '#dc2626', background: 'white' }}
              onClick={() => toast.error('Emergency lockdown requires 2FA confirmation')}
            >
              Activate Lockdown
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
