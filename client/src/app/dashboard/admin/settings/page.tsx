'use client';

import { useState } from 'react';
import { Settings, Lock, Bell, Database, Users, Shield, Save, RefreshCw } from 'lucide-react';
import { toast } from 'react-hot-toast';

export default function AdminSettings() {
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = () => {
    setIsSaving(true);
    setTimeout(() => {
      setIsSaving(false);
      toast.success('System configuration updated');
    }, 1000);
  };

  return (
    <div style={{ maxWidth: '800px' }}>
      <div className="page-header" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h1 className="page-title">Tenant Settings</h1>
          <p className="page-subtitle">Configure regional parameters, compliance rules, and system behavior</p>
        </div>
        <button 
          className="btn-primary" 
          onClick={handleSave}
          disabled={isSaving}
        >
          <Save size={14} />
          {isSaving ? 'Applying...' : 'Save Settings'}
        </button>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
        {/* Compliance Section */}
        <div className="crm-card" style={{ padding: '24px' }}>
          <h3 style={{ fontSize: '15px', fontWeight: '700', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Shield size={18} color="#01411C" />
            Regional Compliance Rules
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <p style={{ fontSize: '13px', fontWeight: '600', margin: 0 }}>Strict Bar Validation</p>
                <p style={{ fontSize: '11px', color: '#6b7280', margin: 0 }}>Auto-reject lawyers without active High Court license</p>
              </div>
              <div style={{ width: '40px', height: '22px', background: '#01411C', borderRadius: '11px', position: 'relative', cursor: 'pointer' }}>
                <div style={{ width: '16px', height: '16px', background: 'white', borderRadius: '50%', position: 'absolute', right: '3px', top: '3px' }} />
              </div>
            </div>
            <hr style={{ border: 'none', borderTop: '1px solid #f3f4f6' }} />
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <p style={{ fontSize: '13px', fontWeight: '600', margin: 0 }}>Automatic Aggregation</p>
                <p style={{ fontSize: '11px', color: '#6b7280', margin: 0 }}>Cluster cases with &gt;85% textual similarity</p>
              </div>
              <div style={{ width: '40px', height: '22px', background: '#e5e7eb', borderRadius: '11px', position: 'relative', cursor: 'pointer' }}>
                <div style={{ width: '16px', height: '16px', background: 'white', borderRadius: '50%', position: 'absolute', left: '3px', top: '3px' }} />
              </div>
            </div>
          </div>
        </div>

        {/* System Thresholds */}
        <div className="crm-card" style={{ padding: '24px' }}>
          <h3 style={{ fontSize: '15px', fontWeight: '700', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Database size={18} color="#01411C" />
            Jurisdiction Geofencing
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
            <div>
              <label style={{ fontSize: '12px', fontWeight: '700', color: '#4b5563', display: 'block', marginBottom: '8px' }}>Search Radius (km)</label>
              <input type="number" defaultValue={25} style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #e5e7eb', fontSize: '13px' }} />
            </div>
            <div>
              <label style={{ fontSize: '12px', fontWeight: '700', color: '#4b5563', display: 'block', marginBottom: '8px' }}>Max Leads Per Practitioner</label>
              <input type="number" defaultValue={10} style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #e5e7eb', fontSize: '13px' }} />
            </div>
          </div>
        </div>

        {/* Danger Zone */}
        <div className="crm-card" style={{ padding: '24px', borderColor: '#fecaca' }}>
          <h3 style={{ fontSize: '14px', fontWeight: '700', color: '#dc2626', marginBottom: '16px' }}>Infrastructure Controls</h3>
          <div style={{ display: 'flex', gap: '12px' }}>
             <button className="btn-secondary" style={{ flex: 1, borderColor: '#fecaca', color: '#dc2626' }}>
               <RefreshCw size={14} />
               Re-index Search
             </button>
             <button className="btn-secondary" style={{ flex: 1, borderColor: '#fecaca', color: '#dc2626' }}>
               <Lock size={14} />
               Flush Auth Cache
             </button>
          </div>
        </div>
      </div>
    </div>
  );
}
