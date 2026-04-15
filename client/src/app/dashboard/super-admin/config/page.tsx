'use client';

import { useState } from 'react';
import { Settings, Shield, Lock, Zap, Bell, Server, Save, Globe } from 'lucide-react';
import { toast } from 'react-hot-toast';

export default function GlobalConfig() {
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = () => {
    setIsSaving(true);
    setTimeout(() => {
      setIsSaving(false);
      toast.success('Master configuration propagation complete');
    }, 1500);
  };

  return (
    <div className="w-full max-w-225 mx-auto px-3 sm:px-4 lg:px-0">
      <div className="page-header flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="page-title">Global Master Configuration</h1>
          <p className="page-subtitle">Platform-wide infrastructure policies, security headers, and core API parameters</p>
        </div>
        <button 
          className="btn-primary w-full justify-center sm:w-auto" 
          onClick={handleSave}
          disabled={isSaving}
        >
          <Zap size={14} />
          {isSaving ? 'Propagating...' : 'Propagate Config'}
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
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
                  <div key={idx} className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0">
                      <p style={{ fontSize: '13px', fontWeight: '600', margin: 0 }}>{item.label}</p>
                      <p style={{ fontSize: '11px', color: '#6b7280', margin: 0 }}>{item.sub}</p>
                    </div>
                    <div style={{ width: '40px', height: '22px', background: '#01411C', borderRadius: '11px', position: 'relative' }}>
                      <div style={{ width: '16px', height: '16px', background: 'white', borderRadius: '50%', position: 'absolute', right: '3px', top: '3px' }} />
                    </div>
                 </div>
               ))}
             </div>
           </div>

           <div className="crm-card" style={{ padding: '24px' }}>
             <h3 style={{ fontSize: '15px', fontWeight: '700', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
               <Server size={18} color="#01411C" />
               Infrastructure Routing
             </h3>
             <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label style={{ fontSize: '11px', fontWeight: '700', color: '#6b7280', display: 'block', marginBottom: '6px' }}>API Version Lock</label>
                  <select style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #e5e7eb', fontSize: '13px' }}>
                    <option>v1.5.0-stable</option>
                    <option>v1.6.0-beta</option>
                  </select>
                </div>
                <div>
                  <label style={{ fontSize: '11px', fontWeight: '700', color: '#6b7280', display: 'block', marginBottom: '6px' }}>Cache TTL (ms)</label>
                  <input type="number" defaultValue={3600000} style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #e5e7eb', fontSize: '13px' }} />
                </div>
             </div>
           </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div className="crm-card" style={{ padding: '20px' }}>
            <h4 style={{ fontSize: '12px', fontWeight: '700', color: '#6b7280', textTransform: 'uppercase', marginBottom: '12px' }}>System Integrity</h4>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px', background: '#f0faf4', borderRadius: '6px', marginBottom: '8px' }}>
               <div style={{ width: '6px', height: '6px', background: '#059669', borderRadius: '50%' }} />
               <span style={{ fontSize: '11px', fontWeight: '600', color: '#01411C' }}>Auth Service: Up</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px', background: '#f0faf4', borderRadius: '6px', marginBottom: '8px' }}>
               <div style={{ width: '6px', height: '6px', background: '#059669', borderRadius: '50%' }} />
               <span style={{ fontSize: '11px', fontWeight: '600', color: '#01411C' }}>DB Layer: Active</span>
            </div>
          </div>

          <div className="crm-card" style={{ padding: '20px', background: '#fef2f2', borderColor: '#fecaca' }}>
             <h4 style={{ fontSize: '12px', fontWeight: '700', color: '#dc2626', marginBottom: '8px' }}>Emergency Mode</h4>
             <p style={{ fontSize: '11px', color: '#991b1b', marginBottom: '12px' }}>Disable all case filings nationwide in case of system-wide audit.</p>
             <button className="btn-secondary" style={{ width: '100%', borderColor: '#fecaca', color: '#dc2626', background: 'white' }}>Activate Lockdown</button>
          </div>
        </div>
      </div>
    </div>
  );
}
