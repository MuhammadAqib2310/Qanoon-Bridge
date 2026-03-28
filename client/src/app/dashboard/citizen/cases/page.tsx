'use client';

import { useState } from 'react';
import { FileText, Plus, Search, Filter, ChevronRight, Upload, X, Clock, CheckCircle } from 'lucide-react';
import { toast } from 'react-hot-toast';

export default function CitizenCases() {
  const [isUploading, setIsUploading] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const cases = [
    { id: 'QB-10293', title: 'Property Dispute - Gulberg III', status: 'Under Review', lawyer: 'Pending', filedDate: '2026-03-25' },
    { id: 'QB-10256', title: 'Consumer Rights Violation', status: 'Lawyer Assigned', lawyer: 'Adv. Sabir Ahmed', filedDate: '2026-03-24' },
    { id: 'QB-10112', title: 'Tenant/Landlord Conflict', status: 'Resolved', lawyer: 'Adv. Faiza Noor', filedDate: '2026-03-20' },
  ];

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
      toast.success(`File "${e.target.files[0].name}" selected`);
    }
  };

  const submitFile = () => {
    if (!selectedFile) return;
    setIsUploading(true);
    // Simulate upload
    setTimeout(() => {
      setIsUploading(false);
      setSelectedFile(null);
      toast.success('Evidence uploaded successfully');
    }, 1500);
  };

  return (
    <div style={{ maxWidth: '1200px' }}>
      <div className="page-header" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h1 className="page-title">My Legal Cases</h1>
          <p className="page-subtitle">Track and manage your legal submissions and evidence</p>
        </div>
        <button className="btn-primary">
          <Plus size={14} />
          File New Case
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: '24px' }}>
        {/* Cases List */}
        <div className="crm-card">
          <div style={{ padding: '16px 20px', borderBottom: '1px solid #e5e7eb', display: 'flex', gap: '12px' }}>
            <div style={{ position: 'relative', flex: 1 }}>
              <Search size={14} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} />
              <input 
                type="text" 
                placeholder="Search cases..." 
                style={{ width: '100%', padding: '8px 10px 8px 32px', borderRadius: '6px', border: '1px solid #e5e7eb', fontSize: '13px' }}
              />
            </div>
            <button className="btn-secondary">
              <Filter size={14} />
              Filter
            </button>
          </div>
          <table className="crm-table">
            <thead>
              <tr>
                <th>Case ID</th>
                <th>Title & Lawyer</th>
                <th>Filed Date</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {cases.map((c) => (
                <tr key={c.id}>
                  <td>
                    <span style={{ fontFamily: 'monospace', fontWeight: '600', color: '#01411C' }}>{c.id}</span>
                  </td>
                  <td>
                    <p style={{ fontWeight: '600', margin: 0 }}>{c.title}</p>
                    <p style={{ fontSize: '11px', color: '#6b7280', margin: 0 }}>{c.lawyer}</p>
                  </td>
                  <td style={{ color: '#6b7280' }}>{c.filedDate}</td>
                  <td>
                    <span className={`badge ${
                      c.status === 'Resolved' ? 'badge-green' : 
                      c.status === 'Under Review' ? 'badge-yellow' : 'badge-blue'
                    }`}>
                      {c.status}
                    </span>
                  </td>
                  <td>
                    <button style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#9ca3af' }}>
                      <ChevronRight size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Upload Panel */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div className="crm-card" style={{ padding: '20px' }}>
            <h3 style={{ fontSize: '14px', fontWeight: '700', color: '#111827', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Upload size={16} color="#01411C" />
              Evidence Upload
            </h3>
            <p style={{ fontSize: '12px', color: '#6b7280', marginBottom: '16px' }}>
              Upload supporting documents, CNIC copies, or legal notices for your active cases.
            </p>
            
            <div style={{ 
              border: '2px dashed #e5e7eb', borderRadius: '8px', padding: '24px', 
              textAlign: 'center', background: '#f9fafb', marginBottom: '16px',
              cursor: 'pointer'
            }} onClick={() => document.getElementById('file-input')?.click()}>
              <input 
                id="file-input" 
                type="file" 
                hidden 
                onChange={handleFileUpload}
              />
              <Upload size={24} color="#9ca3af" style={{ marginBottom: '8px' }} />
              <p style={{ fontSize: '13px', color: '#374151', fontWeight: '500', margin: '0' }}>
                {selectedFile ? selectedFile.name : 'Click to select file'}
              </p>
              <p style={{ fontSize: '11px', color: '#9ca3af', margin: '4px 0 0' }}>PDF, JPG, PNG up to 10MB</p>
            </div>

            {selectedFile && (
              <button 
                className="btn-primary" 
                style={{ width: '100%', justifyContent: 'center' }}
                onClick={submitFile}
                disabled={isUploading}
              >
                {isUploading ? 'Uploading...' : 'Upload Evidence'}
              </button>
            )}
          </div>

          <div className="crm-card" style={{ padding: '16px' }}>
            <h3 style={{ fontSize: '12px', fontWeight: '600', color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '12px' }}>
              Upcoming Hearings
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{ display: 'flex', gap: '12px' }}>
                <div style={{ 
                  width: '40px', height: '40px', background: '#fef9c3', borderRadius: '6px',
                  display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', flexShrink: 0
                }}>
                  <span style={{ fontSize: '10px', fontWeight: '700', color: '#854d0e' }}>APR</span>
                  <span style={{ fontSize: '14px', fontWeight: '700', color: '#854d0e', lineHeight: '1' }}>02</span>
                </div>
                <div>
                  <p style={{ fontSize: '13px', fontWeight: '600', margin: 0 }}>District Court Lahore</p>
                  <p style={{ fontSize: '11px', color: '#6b7280', margin: 0 }}>QB-10256 · 09:30 AM</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
