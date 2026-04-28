'use client';

import { useState } from 'react';
import { FileText, Plus, Search, Filter, ChevronRight, Upload, X, Clock, CheckCircle } from 'lucide-react';
import { toast } from 'react-hot-toast';
import CaseTimeline from '@/components/CaseTimeline';

export default function CitizenCases() {
  const [isUploading, setIsUploading] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [showForm, setShowForm] = useState(false);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: '',
    city: '',
    district: '',
    province: '',
  });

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
    setTimeout(() => {
      setIsUploading(false);
      setSelectedFile(null);
      toast.success('Evidence uploaded successfully');
    }, 1500);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title || !formData.description || !formData.category) {
      toast.error('Please fill in all required fields');
      return;
    }
    toast.success('Case filed successfully! You will be notified once reviewed.');
    setShowForm(false);
    setFormData({ title: '', description: '', category: '', city: '', district: '', province: '' });
  };

  return (
    <div style={{ maxWidth: '1200px' }}>
      <div className="page-header" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h1 className="page-title">My Legal Cases</h1>
          <p className="page-subtitle">Track and manage your legal submissions and evidence</p>
        </div>
        <button className="btn-primary" onClick={() => setShowForm(true)}>
          <Plus size={14} />
          File New Case
        </button>
      </div>

      {/* Case Filing Modal */}
      {showForm && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 1000,
          display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px'
        }}>
          <div style={{
            background: 'white', borderRadius: '16px', padding: '32px', width: '100%', maxWidth: '560px',
            boxShadow: '0 20px 60px rgba(0,0,0,0.2)', maxHeight: '90vh', overflowY: 'auto'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
              <div>
                <h2 style={{ fontSize: '18px', fontWeight: '700', color: '#111827', margin: 0 }}>File New Case</h2>
                <p style={{ fontSize: '13px', color: '#6b7280', margin: '4px 0 0' }}>Submit your legal matter for review</p>
              </div>
              <button
                onClick={() => setShowForm(false)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#9ca3af', padding: '4px' }}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleFormSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {/* Title */}
              <div>
                <label style={{ fontSize: '12px', fontWeight: '600', color: '#374151', display: 'block', marginBottom: '6px' }}>
                  Case Title <span style={{ color: '#ef4444' }}>*</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. Property Dispute - Gulberg III"
                  value={formData.title}
                  onChange={e => setFormData(p => ({ ...p, title: e.target.value }))}
                  style={{
                    width: '100%', padding: '10px 12px', borderRadius: '8px',
                    border: '1px solid #e5e7eb', fontSize: '13px', outline: 'none',
                    boxSizing: 'border-box'
                  }}
                />
              </div>

              {/* Description */}
              <div>
                <label style={{ fontSize: '12px', fontWeight: '600', color: '#374151', display: 'block', marginBottom: '6px' }}>
                  Description <span style={{ color: '#ef4444' }}>*</span>
                </label>
                <textarea
                  placeholder="Describe your legal issue in detail..."
                  value={formData.description}
                  onChange={e => setFormData(p => ({ ...p, description: e.target.value }))}
                  rows={4}
                  style={{
                    width: '100%', padding: '10px 12px', borderRadius: '8px',
                    border: '1px solid #e5e7eb', fontSize: '13px', resize: 'vertical',
                    outline: 'none', fontFamily: 'inherit', boxSizing: 'border-box'
                  }}
                />
              </div>

              {/* Category */}
              <div>
                <label style={{ fontSize: '12px', fontWeight: '600', color: '#374151', display: 'block', marginBottom: '6px' }}>
                  Category <span style={{ color: '#ef4444' }}>*</span>
                </label>
                <select
                  value={formData.category}
                  onChange={e => setFormData(p => ({ ...p, category: e.target.value }))}
                  style={{
                    width: '100%', padding: '10px 12px', borderRadius: '8px',
                    border: '1px solid #e5e7eb', fontSize: '13px', outline: 'none',
                    background: 'white', boxSizing: 'border-box'
                  }}
                >
                  <option value="">Select a category...</option>
                  <option value="Criminal">Criminal</option>
                  <option value="Civil">Civil</option>
                  <option value="Family">Family</option>
                  <option value="Labor">Labor</option>
                  <option value="Property">Property</option>
                  <option value="Corporate">Corporate</option>
                </select>
              </div>

              {/* Location */}
              <div>
                <label style={{ fontSize: '12px', fontWeight: '600', color: '#374151', display: 'block', marginBottom: '6px' }}>
                  Location
                </label>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px' }}>
                  <input
                    type="text"
                    placeholder="City"
                    value={formData.city}
                    onChange={e => setFormData(p => ({ ...p, city: e.target.value }))}
                    style={{
                      padding: '10px 12px', borderRadius: '8px',
                      border: '1px solid #e5e7eb', fontSize: '13px', outline: 'none'
                    }}
                  />
                  <input
                    type="text"
                    placeholder="District"
                    value={formData.district}
                    onChange={e => setFormData(p => ({ ...p, district: e.target.value }))}
                    style={{
                      padding: '10px 12px', borderRadius: '8px',
                      border: '1px solid #e5e7eb', fontSize: '13px', outline: 'none'
                    }}
                  />
                  <input
                    type="text"
                    placeholder="Province"
                    value={formData.province}
                    onChange={e => setFormData(p => ({ ...p, province: e.target.value }))}
                    style={{
                      padding: '10px 12px', borderRadius: '8px',
                      border: '1px solid #e5e7eb', fontSize: '13px', outline: 'none'
                    }}
                  />
                </div>
              </div>

              {/* Actions */}
              <div style={{ display: 'flex', gap: '10px', marginTop: '8px' }}>
                <button
                  type="button"
                  className="btn-secondary"
                  style={{ flex: 1, justifyContent: 'center' }}
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-primary"
                  style={{ flex: 1, justifyContent: 'center' }}
                >
                  <FileText size={14} />
                  Submit Case
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Case Progress Tracker */}
      {cases.length > 0 && (
        <div className="crm-card" style={{ padding: '20px', marginBottom: '24px' }}>
          <h3 style={{ fontSize: '14px', fontWeight: '700', color: 'var(--text-primary)', marginBottom: '4px' }}>
            Case Progress Tracker
          </h3>
          <p style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '20px' }}>
            {cases[0].id} — {cases[0].title}
          </p>
          <CaseTimeline status={cases[0].status} />
        </div>
      )}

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
                <th>Title &amp; Lawyer</th>
                <th>Filed Date</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {cases.map((c) => (
                <tr key={c.id}>
                  <td>
                    <span style={{ fontFamily: 'monospace', fontWeight: '600', color: '#0F766E' }}>{c.id}</span>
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
              <Upload size={16} color="#0F766E" />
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
