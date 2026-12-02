'use client';

import { useState } from 'react';
import { Settings, Shield, Lock, Zap, Bell, Server, Save, RefreshCw, Database, CheckCircle, AlertTriangle } from 'lucide-react';
import { toast } from 'react-hot-toast';

const T = '#0F766E';
const G = '#D4AF37';

function Toggle({ on, onToggle }: { on: boolean; onToggle: () => void }) {
  return (
    <button onClick={onToggle} style={{ width: '42px', height: '24px', flexShrink: 0, background: on ? T : 'var(--surface-3)', borderRadius: '12px', position: 'relative', border: 'none', cursor: 'pointer', transition: 'background 0.2s', boxShadow: on ? `0 2px 8px rgba(15,118,110,0.35)` : 'none' }}>
      <div style={{ width: '18px', height: '18px', background: 'white', borderRadius: '50%', position: 'absolute', top: '3px', left: on ? '21px' : '3px', transition: 'left 0.2s', boxShadow: '0 1px 4px rgba(0,0,0,0.2)' }} />
    </button>
  );
}

export default function GlobalConfig() {
  const [isSaving, setIsSaving] = useState(false);
  const [e2e, setE2e] = useState(true);
  const [blockchain, setBlockchain] = useState(true);
  const [isolation, setIsolation] = useState(true);
  const [emailCritical, setEmailCritical] = useState(true);
  const [smsHearings, setSmsHearings] = useState(false);
  const [autoAgg, setAutoAgg] = useState(false);
  const [apiVersion, setApiVersion] = useState('v1.5.0-stable');
  const [cacheTtl, setCacheTtl] = useState(3600000);
  const [geoRadius, setGeoRadius] = useState(50);
  const [rateLimit, setRateLimit] = useState(100);

  const handleSave = () => {
    setIsSaving(true);
    setTimeout(() => {
      setIsSaving(false);
      toast.success('✅ Global config propagated to all tenants');
    }, 1500);
  };

  const securityItems = [
    { label: 'End-to-End Encryption', sub: 'Mandatory for all legal documents', on: e2e, toggle: () => setE2e(p => !p) },
    { label: 'Blockchain Audit Trail', sub: 'Enable immutable case filing logs', on: blockchain, toggle: () => setBlockchain(p => !p) },
    { label: 'Multi-Tenant Isolation', sub: 'Strict database logical separation', on: isolation, toggle: () => setIsolation(p => !p) },
  ];

  const notifItems = [
    { label: 'Email Alerts for Critical Events', on: emailCritical, toggle: () => setEmailCritical(p => !p) },
    { label: 'SMS Notifications for Hearings', on: smsHearings, toggle: () => setSmsHearings(p => !p) },
    { label: 'Auto-Aggregation Alerts', on: autoAgg, toggle: () => setAutoAgg(p => !p) },
  ];

  return (
    <div style={{ maxWidth: '900px' }}>
      <div className="page-header">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
            <div style={{ width: '28px', height: '28px', borderRadius: '7px', background: 'rgba(15,118,110,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Settings size={14} color={T} />
            </div>
            <span style={{ fontSize: '11px', fontWeight: '700', color: T, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Master Control</span>
          </div>
          <h1 className="page-title">Global Master Configuration</h1>
          <p className="page-subtitle">Platform-wide infrastructure policies, security headers, and core API parameters</p>
        </div>
        <button className="btn-primary" onClick={handleSave} disabled={isSaving}>
          {isSaving ? <><span style={{ width: '14px', height: '14px', border: '2px solid rgba(255,255,255,0.3)', borderTopColor: 'white', borderRadius: '50%', animation: 'spin 0.7s linear infinite', display: 'inline-block' }} />Propagating...</> : <><Zap size={14} />Propagate Config</>}
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 280px', gap: '24px' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

          {/* Security Policy */}
          <div className="crm-card animate-fade-in-up" style={{ padding: '24px' }}>
            <h3 style={{ fontSize: '15px', fontWeight: '700', margin: '0 0 4px', display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-primary)' }}>
              <Shield size={17} color={T} />Master Security Policy (MSP)
            </h3>
            <p style={{ fontSize: '12px', color: 'var(--text-muted)', margin: '0 0 16px' }}>These settings apply globally across all tenants.</p>
            <div>
              {securityItems.map((item, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '16px', padding: '14px 0', borderBottom: i < securityItems.length - 1 ? '1px solid var(--border)' : 'none' }}>
                  <div>
                    <p style={{ fontSize: '13px', fontWeight: '600', color: 'var(--text-primary)', margin: 0 }}>{item.label}</p>
                    <p style={{ fontSize: '11px', color: 'var(--text-muted)', margin: '2px 0 0' }}>{item.sub}</p>
                  </div>
                  <Toggle on={item.on} onToggle={item.toggle} />
                </div>
              ))}
            </div>
          </div>

          {/* Infrastructure */}
          <div className="crm-card animate-fade-in-up" style={{ padding: '24px', animationDelay: '80ms' }}>
            <h3 style={{ fontSize: '15px', fontWeight: '700', margin: '0 0 4px', display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-primary)' }}>
              <Server size={17} color={T} />Infrastructure Routing
            </h3>
            <p style={{ fontSize: '12px', color: 'var(--text-muted)', margin: '0 0 20px' }}>Core API and performance parameters.</p>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div>
                <label style={{ fontSize: '12px', fontWeight: '600', color: 'var(--text-secondary)', display: 'block', marginBottom: '7px' }}>API Version Lock</label>
                <select value={apiVersion} onChange={e => setApiVersion(e.target.value)} style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid var(--border)', fontSize: '13px', background: 'var(--surface)', color: 'var(--text-primary)', outline: 'none' }}>
                  <option value="v1.5.0-stable">v1.5.0-stable</option>
                  <option value="v1.6.0-beta">v1.6.0-beta</option>
                </select>
              </div>
              <div>
                <label style={{ fontSize: '12px', fontWeight: '600', color: 'var(--text-secondary)', display: 'block', marginBottom: '7px' }}>Cache TTL (ms)</label>
                <input type="number" value={cacheTtl} onChange={e => setCacheTtl(Number(e.target.value))} style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid var(--border)', fontSize: '13px', background: 'var(--surface)', color: 'var(--text-primary)', outline: 'none', boxSizing: 'border-box' }} onFocus={e => e.currentTarget.style.borderColor = T} onBlur={e => e.currentTarget.style.borderColor = 'var(--border)'} />
              </div>
              <div>
                <label style={{ fontSize: '12px', fontWeight: '600', color: 'var(--text-secondary)', display: 'block', marginBottom: '7px' }}>Max Geofence Radius (km)</label>
                <input type="number" value={geoRadius} onChange={e => setGeoRadius(Number(e.target.value))} style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid var(--border)', fontSize: '13px', background: 'var(--surface)', color: 'var(--text-primary)', outline: 'none', boxSizing: 'border-box' }} onFocus={e => e.currentTarget.style.borderColor = T} onBlur={e => e.currentTarget.style.borderColor = 'var(--border)'} />
              </div>
              <div>
                <label style={{ fontSize: '12px', fontWeight: '600', color: 'var(--text-secondary)', display: 'block', marginBottom: '7px' }}>Rate Limit (req/min)</label>
                <input type="number" value={rateLimit} onChange={e => setRateLimit(Number(e.target.value))} style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid var(--border)', fontSize: '13px', background: 'var(--surface)', color: 'var(--text-primary)', outline: 'none', boxSizing: 'border-box' }} onFocus={e => e.currentTarget.style.borderColor = T} onBlur={e => e.currentTarget.style.borderColor = 'var(--border)'} />
              </div>
            </div>
          </div>

          {/* Notifications */}
          <div className="crm-card animate-fade-in-up" style={{ padding: '24px', animationDelay: '120ms' }}>
            <h3 style={{ fontSize: '15px', fontWeight: '700', margin: '0 0 4px', display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-primary)' }}>
              <Bell size={17} color={T} />Notification Policy
            </h3>
            <p style={{ fontSize: '12px', color: 'var(--text-muted)', margin: '0 0 16px' }}>Global notification settings for all tenants.</p>
            <div>
              {notifItems.map((item, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '16px', padding: '12px 0', borderBottom: i < notifItems.length - 1 ? '1px solid var(--border)' : 'none' }}>
                  <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>{item.label}</span>
                  <Toggle on={item.on} onToggle={item.toggle} />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>

          {/* System Integrity */}
          <div className="crm-card animate-fade-in-up" style={{ animationDelay: '50ms', overflow: 'hidden' }}>
            <div style={{ background: `linear-gradient(135deg, #0A1628, #0F766E)`, padding: '16px 20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                <Shield size={14} color={G} />
                <span style={{ fontSize: '12px', fontWeight: '700', color: 'white' }}>System Integrity</span>
              </div>
              <p style={{ fontSize: '11px', color: 'rgba(255,255,255,0.5)', margin: 0 }}>All services operational</p>
            </div>
            <div style={{ padding: '12px 16px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
              {[
                { label: 'Auth Service', status: 'Up' },
                { label: 'DB Layer', status: 'Active' },
                { label: 'Geo Engine', status: 'Running' },
                { label: 'Audit Chain', status: 'Synced' },
              ].map((item, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 10px', background: 'rgba(15,118,110,0.06)', borderRadius: '7px', border: '1px solid rgba(15,118,110,0.1)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
                    <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#10B981', boxShadow: '0 0 5px rgba(16,185,129,0.5)' }} />
                    <span style={{ fontSize: '12px', color: 'var(--text-secondary)', fontWeight: '500' }}>{item.label}</span>
                  </div>
                  <span style={{ fontSize: '11px', fontWeight: '700', color: T }}>{item.status}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Actions */}
          <div className="crm-card animate-fade-in-up" style={{ animationDelay: '100ms', padding: '16px' }}>
            <h4 style={{ fontSize: '12px', fontWeight: '700', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', margin: '0 0 12px' }}>Quick Actions</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '7px' }}>
              {[
                { label: 'Re-index Search', icon: RefreshCw, action: () => toast.success('Re-indexing...') },
                { label: 'Flush Auth Cache', icon: Lock, action: () => toast.success('Cache flushed') },
                { label: 'Backup Database', icon: Database, action: () => toast.success('Backup initiated') },
              ].map(({ label, icon: Icon, action }) => (
                <button key={label} className="btn-secondary" style={{ justifyContent: 'flex-start', width: '100%', fontSize: '12px' }} onClick={action}>
                  <Icon size={13} />{label}
                </button>
              ))}
            </div>
          </div>

          {/* Emergency */}
          <div className="crm-card animate-fade-in-up" style={{ animationDelay: '150ms', padding: '16px', borderColor: '#FECDD3', background: '#FFF1F2' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '7px', marginBottom: '8px' }}>
              <AlertTriangle size={14} color="#DC2626" />
              <h4 style={{ fontSize: '13px', fontWeight: '700', color: '#DC2626', margin: 0 }}>Emergency Mode</h4>
            </div>
            <p style={{ fontSize: '11px', color: '#991B1B', margin: '0 0 12px', lineHeight: '1.5' }}>
              Disable all case filings nationwide in case of system-wide audit.
            </p>
            <button className="btn-secondary" style={{ width: '100%', borderColor: '#FECDD3', color: '#DC2626', background: 'white', justifyContent: 'center' }} onClick={() => toast.error('Emergency lockdown requires 2FA confirmation')}>
              Activate Lockdown
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
