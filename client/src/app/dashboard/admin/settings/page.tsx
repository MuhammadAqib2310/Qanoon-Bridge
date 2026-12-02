'use client';

import { useState } from 'react';
import { Settings, Lock, Database, Shield, Save, RefreshCw, Bell, Zap, AlertTriangle, CheckCircle } from 'lucide-react';
import { toast } from 'react-hot-toast';

const T = '#0F766E';

function Toggle({ on, onToggle }: { on: boolean; onToggle: () => void }) {
  return (
    <button
      onClick={onToggle}
      style={{
        width: '42px', height: '24px', flexShrink: 0,
        background: on ? T : 'var(--surface-3)',
        borderRadius: '12px', position: 'relative', border: 'none',
        cursor: 'pointer', transition: 'background 0.2s',
        boxShadow: on ? `0 2px 8px rgba(15,118,110,0.35)` : 'none',
      }}
    >
      <div style={{
        width: '18px', height: '18px', background: 'white', borderRadius: '50%',
        position: 'absolute', top: '3px',
        left: on ? '21px' : '3px',
        transition: 'left 0.2s',
        boxShadow: '0 1px 4px rgba(0,0,0,0.2)',
      }} />
    </button>
  );
}

function SettingRow({ label, sub, on, onToggle }: { label: string; sub: string; on: boolean; onToggle: () => void }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '16px', padding: '14px 0', borderBottom: '1px solid var(--border)' }}>
      <div>
        <p style={{ fontSize: '13px', fontWeight: '600', color: 'var(--text-primary)', margin: 0 }}>{label}</p>
        <p style={{ fontSize: '11px', color: 'var(--text-muted)', margin: '2px 0 0' }}>{sub}</p>
      </div>
      <Toggle on={on} onToggle={onToggle} />
    </div>
  );
}

export default function AdminSettings() {
  const [isSaving, setIsSaving] = useState(false);
  const [strictBar, setStrictBar] = useState(true);
  const [autoAgg, setAutoAgg] = useState(false);
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [smsNotif, setSmsNotif] = useState(false);
  const [radius, setRadius] = useState(25);
  const [maxLeads, setMaxLeads] = useState(10);

  const handleSave = () => {
    setIsSaving(true);
    setTimeout(() => {
      setIsSaving(false);
      toast.success('✅ Settings saved successfully');
    }, 1000);
  };

  return (
    <div style={{ maxWidth: '900px' }}>
      <div className="page-header">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
            <div style={{ width: '28px', height: '28px', borderRadius: '7px', background: 'rgba(15,118,110,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Settings size={14} color={T} />
            </div>
            <span style={{ fontSize: '11px', fontWeight: '700', color: T, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Tenant Configuration</span>
          </div>
          <h1 className="page-title">Tenant Settings</h1>
          <p className="page-subtitle">Configure regional parameters, compliance rules, and system behavior</p>
        </div>
        <button className="btn-primary" onClick={handleSave} disabled={isSaving}>
          {isSaving ? <><span style={{ width: '14px', height: '14px', border: '2px solid rgba(255,255,255,0.3)', borderTopColor: 'white', borderRadius: '50%', animation: 'spin 0.7s linear infinite', display: 'inline-block' }} />Saving...</> : <><Save size={14} />Save Settings</>}
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 280px', gap: '24px' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

          {/* Compliance */}
          <div className="crm-card animate-fade-in-up" style={{ padding: '24px' }}>
            <h3 style={{ fontSize: '15px', fontWeight: '700', margin: '0 0 4px', display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-primary)' }}>
              <Shield size={17} color={T} />Regional Compliance Rules
            </h3>
            <p style={{ fontSize: '12px', color: 'var(--text-muted)', margin: '0 0 16px' }}>Control how lawyers are validated and cases are processed in this region.</p>
            <div>
              <SettingRow label="Strict Bar Validation" sub="Auto-reject lawyers without active High Court license" on={strictBar} onToggle={() => setStrictBar(p => !p)} />
              <SettingRow label="Automatic Aggregation" sub="Cluster cases with >85% textual similarity" on={autoAgg} onToggle={() => setAutoAgg(p => !p)} />
            </div>
          </div>

          {/* Geofencing */}
          <div className="crm-card animate-fade-in-up" style={{ padding: '24px', animationDelay: '80ms' }}>
            <h3 style={{ fontSize: '15px', fontWeight: '700', margin: '0 0 4px', display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-primary)' }}>
              <Database size={17} color={T} />Jurisdiction Geofencing
            </h3>
            <p style={{ fontSize: '12px', color: 'var(--text-muted)', margin: '0 0 20px' }}>Set geographic boundaries for lawyer-case matching.</p>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
              {[
                { label: 'Search Radius (km)', value: radius, onChange: setRadius, min: 5, max: 200 },
                { label: 'Max Leads Per Practitioner', value: maxLeads, onChange: setMaxLeads, min: 1, max: 50 },
              ].map(field => (
                <div key={field.label}>
                  <label style={{ fontSize: '12px', fontWeight: '600', color: 'var(--text-secondary)', display: 'block', marginBottom: '8px' }}>{field.label}</label>
                  <input
                    type="number"
                    value={field.value}
                    min={field.min}
                    max={field.max}
                    onChange={e => field.onChange(Number(e.target.value))}
                    style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid var(--border)', fontSize: '13px', outline: 'none', background: 'var(--surface)', color: 'var(--text-primary)', boxSizing: 'border-box', transition: 'border-color 0.15s' }}
                    onFocus={e => e.currentTarget.style.borderColor = T}
                    onBlur={e => e.currentTarget.style.borderColor = 'var(--border)'}
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Notifications */}
          <div className="crm-card animate-fade-in-up" style={{ padding: '24px', animationDelay: '120ms' }}>
            <h3 style={{ fontSize: '15px', fontWeight: '700', margin: '0 0 4px', display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-primary)' }}>
              <Bell size={17} color={T} />Notification Policy
            </h3>
            <p style={{ fontSize: '12px', color: 'var(--text-muted)', margin: '0 0 16px' }}>Configure how users are notified about case updates and hearings.</p>
            <div>
              <SettingRow label="Email Alerts for Critical Events" sub="Send email on case status changes and verifications" on={emailAlerts} onToggle={() => setEmailAlerts(p => !p)} />
              <SettingRow label="SMS Notifications for Hearings" sub="Send SMS reminders before scheduled hearings" on={smsNotif} onToggle={() => setSmsNotif(p => !p)} />
            </div>
          </div>

          {/* Danger Zone */}
          <div className="crm-card animate-fade-in-up" style={{ padding: '24px', borderColor: '#FECDD3', animationDelay: '160ms' }}>
            <h3 style={{ fontSize: '14px', fontWeight: '700', color: '#DC2626', margin: '0 0 8px', display: 'flex', alignItems: 'center', gap: '7px' }}>
              <AlertTriangle size={15} color="#DC2626" />Infrastructure Controls
            </h3>
            <p style={{ fontSize: '12px', color: 'var(--text-muted)', margin: '0 0 16px' }}>These actions affect the live system. Use with caution.</p>
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              <button className="btn-secondary" style={{ borderColor: '#FECDD3', color: '#DC2626' }} onClick={() => toast.success('Re-indexing search...')}>
                <RefreshCw size={13} />Re-index Search
              </button>
              <button className="btn-secondary" style={{ borderColor: '#FECDD3', color: '#DC2626' }} onClick={() => toast.success('Auth cache flushed')}>
                <Lock size={13} />Flush Auth Cache
              </button>
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>

          {/* Current Config Summary */}
          <div className="crm-card animate-fade-in-up" style={{ animationDelay: '50ms', overflow: 'hidden' }}>
            <div style={{ background: `linear-gradient(135deg, #0A1628, #0F766E)`, padding: '16px 20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                <Zap size={14} color="#D4AF37" />
                <span style={{ fontSize: '12px', fontWeight: '700', color: 'white' }}>Active Config</span>
              </div>
              <p style={{ fontSize: '11px', color: 'rgba(255,255,255,0.5)', margin: 0 }}>Current settings summary</p>
            </div>
            <div style={{ padding: '16px' }}>
              {[
                { label: 'Bar Validation', value: strictBar ? 'Strict' : 'Relaxed', ok: strictBar },
                { label: 'Auto Aggregation', value: autoAgg ? 'Enabled' : 'Disabled', ok: autoAgg },
                { label: 'Search Radius', value: `${radius} km`, ok: true },
                { label: 'Max Leads', value: maxLeads.toString(), ok: true },
                { label: 'Email Alerts', value: emailAlerts ? 'On' : 'Off', ok: emailAlerts },
              ].map(item => (
                <div key={item.label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: '1px solid var(--border)' }}>
                  <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{item.label}</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                    <span style={{ fontSize: '12px', fontWeight: '700', color: item.ok ? T : 'var(--text-secondary)' }}>{item.value}</span>
                    {item.ok && <CheckCircle size={11} color={T} />}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Save reminder */}
          <div style={{ padding: '14px 16px', borderRadius: '10px', background: 'rgba(15,118,110,0.06)', border: '1px solid rgba(15,118,110,0.15)' }}>
            <p style={{ fontSize: '12px', color: T, fontWeight: '600', margin: '0 0 4px' }}>💡 Remember to save</p>
            <p style={{ fontSize: '11px', color: 'var(--text-muted)', margin: 0 }}>Changes won't take effect until you click "Save Settings".</p>
          </div>
        </div>
      </div>
    </div>
  );
}
