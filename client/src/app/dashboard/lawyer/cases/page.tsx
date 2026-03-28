'use client';

import { useState, useMemo } from 'react';
import { 
  Scale, 
  Search, 
  Filter, 
  ChevronRight, 
  Upload, 
  Clock, 
  CheckCircle, 
  FileText, 
  Plus,
  ArrowLeft,
  Calendar,
  User,
  MapPin,
  ExternalLink
} from 'lucide-react';
import { toast } from 'react-hot-toast';

export default function LawyerCases() {
  const [isUploading, setIsUploading] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedCaseId, setSelectedCaseId] = useState<string | null>(null);

  const activeCases = [
    { 
      id: 'LD-4221', 
      title: 'Workplace Harassment Case', 
      client: 'Fatima Ali', 
      nextHearing: '2026-04-05', 
      status: 'In Progress',
      location: 'Islamabad High Court',
      description: 'Case regarding workplace environment and harassment allegations at a private tech firm.',
      docs: ['Petition.pdf', 'Evidence_Log.xlsx']
    },
    { 
      id: 'LD-4029', 
      title: 'Cyber Fraud (Batched)', 
      client: 'Public Interest', 
      nextHearing: '2026-04-12', 
      status: 'In Progress',
      location: 'FIA Cyber Crime Wing',
      description: 'Collective filing for 15+ victims of a local phishing scam.',
      docs: ['Initial_Report.pdf']
    },
    { 
      id: 'LD-4102', 
      title: 'Labor Rights Collective', 
      client: 'Multan Industrial Union', 
      nextHearing: '2026-03-31', 
      status: 'Urgent',
      location: 'Multan Labor Court',
      description: 'Dispute over unpaid wages and safety violations in textile manufacturing sector.',
      docs: ['Union_Demands.pdf', 'Safety_Audit.pdf']
    },
  ];

  const filteredCases = useMemo(() => {
    return activeCases.filter(c => {
      const matchesSearch = c.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                           c.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
                           c.client.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesStatus = statusFilter === 'All' || c.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [searchQuery, statusFilter]);

  const selectedCase = activeCases.find(c => c.id === selectedCaseId);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
    }
  };

  const submitFiling = () => {
    if (!selectedFile) return;
    setIsUploading(true);
    setTimeout(() => {
      setIsUploading(false);
      setSelectedFile(null);
      toast.success('Legal filing submitted to registry');
    }, 1500);
  };

  if (selectedCaseId && selectedCase) {
    return (
      <div style={{ maxWidth: '1000px' }}>
        <button 
          onClick={() => setSelectedCaseId(null)}
          style={{ 
            display: 'flex', alignItems: 'center', gap: '8px', 
            background: 'none', border: 'none', color: '#6b7280', 
            cursor: 'pointer', marginBottom: '20px', fontSize: '14px' 
          }}
        >
          <ArrowLeft size={16} />
          Back to Docket
        </button>

        <div className="page-header" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
              <span style={{ fontSize: '12px', fontWeight: '700', color: '#01411C', fontFamily: 'monospace' }}>{selectedCase.id}</span>
              <span className={`badge ${selectedCase.status === 'Urgent' ? 'badge-red' : 'badge-blue'}`}>{selectedCase.status}</span>
            </div>
            <h1 className="page-title">{selectedCase.title}</h1>
          </div>
          <button className="btn-primary">
            <Plus size={14} />
            Add Action Entry
          </button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: '24px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            <div className="crm-card" style={{ padding: '24px' }}>
              <h3 style={{ fontSize: '15px', fontWeight: '700', marginBottom: '16px' }}>Case Description</h3>
              <p style={{ fontSize: '14px', color: '#374151', lineHeight: '1.6', margin: 0 }}>
                {selectedCase.description}
              </p>
            </div>

            <div className="crm-card">
              <div style={{ padding: '16px 20px', borderBottom: '1px solid #e5e7eb' }}>
                <h3 style={{ fontSize: '15px', fontWeight: '700', margin: 0 }}>Case Documents</h3>
              </div>
              <div style={{ padding: '8px 0' }}>
                {selectedCase.docs.map((doc, idx) => (
                  <div key={idx} style={{ 
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                    padding: '12px 20px', borderBottom: idx < selectedCase.docs.length - 1 ? '1px solid #f3f4f6' : 'none'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <FileText size={18} color="#6b7280" />
                      <span style={{ fontSize: '14px', color: '#374151' }}>{doc}</span>
                    </div>
                    <button style={{ background: 'none', border: 'none', color: '#01411C', cursor: 'pointer' }}>
                      <ExternalLink size={16} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div className="crm-card" style={{ padding: '20px' }}>
              <h3 style={{ fontSize: '14px', fontWeight: '700', marginBottom: '16px' }}>Case Details</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div style={{ display: 'flex', gap: '12px' }}>
                  <User size={18} color="#9ca3af" />
                  <div>
                    <p style={{ fontSize: '11px', color: '#6b7280', margin: 0 }}>Client</p>
                    <p style={{ fontSize: '13px', fontWeight: '600', margin: 0 }}>{selectedCase.client}</p>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '12px' }}>
                  <Calendar size={18} color="#9ca3af" />
                  <div>
                    <p style={{ fontSize: '11px', color: '#6b7280', margin: 0 }}>Next Hearing</p>
                    <p style={{ fontSize: '13px', fontWeight: '600', margin: 0 }}>{selectedCase.nextHearing}</p>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '12px' }}>
                  <MapPin size={18} color="#9ca3af" />
                  <div>
                    <p style={{ fontSize: '11px', color: '#6b7280', margin: 0 }}>Jurisdiction</p>
                    <p style={{ fontSize: '13px', fontWeight: '600', margin: 0 }}>{selectedCase.location}</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="crm-card" style={{ padding: '20px', background: '#f8fafc' }}>
              <h4 style={{ fontSize: '13px', fontWeight: '700', marginBottom: '12px' }}>New Filing</h4>
              <div style={{ 
                border: '1px dashed #01411C', borderRadius: '6px', padding: '16px', 
                textAlign: 'center', background: 'white', cursor: 'pointer'
              }} onClick={() => document.getElementById('case-file-input')?.click()}>
                <input id="case-file-input" type="file" hidden onChange={handleFileUpload} />
                <Upload size={20} color="#01411C" style={{ opacity: 0.5, marginBottom: '4px' }} />
                <p style={{ fontSize: '12px', fontWeight: '600', margin: 0 }}>
                  {selectedFile ? selectedFile.name : 'Choose File'}
                </p>
              </div>
              {selectedFile && (
                <button 
                  className="btn-primary" 
                  style={{ width: '100%', marginTop: '12px', justifyContent: 'center' }}
                  onClick={submitFiling}
                  disabled={isUploading}
                >
                  {isUploading ? 'Uploading...' : 'Submit Filing'}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '1200px' }}>
      <div className="page-header" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h1 className="page-title">Active Legal Docket</h1>
          <p className="page-subtitle">Manage cases, submit filings, and track court proceedings</p>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button className="btn-secondary" onClick={() => toast.success('Docket report generating...')}>
            <FileText size={14} />
            Download Docket
          </button>
          <button className="btn-primary" onClick={() => toast.success('Opening leads browser...')}>
            <Plus size={14} />
            Accept New Leads
          </button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: '24px' }}>
        {/* Cases List */}
        <div className="crm-card">
          <div style={{ padding: '16px 20px', borderBottom: '1px solid #e5e7eb', display: 'flex', gap: '12px' }}>
            <div style={{ position: 'relative', flex: 1 }}>
              <Search size={14} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} />
              <input 
                type="text" 
                placeholder="Search docket..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{ width: '100%', padding: '8px 10px 8px 32px', borderRadius: '6px', border: '1px solid #e5e7eb', fontSize: '13px' }}
              />
            </div>
            <select 
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              style={{ padding: '8px 12px', borderRadius: '6px', border: '1px solid #e5e7eb', fontSize: '13px', background: 'white' }}
            >
              <option value="All">All Status</option>
              <option value="In Progress">In Progress</option>
              <option value="Urgent">Urgent</option>
            </select>
          </div>
          <div style={{ overflowX: 'auto' }}>
            <table className="crm-table">
              <thead>
                <tr>
                  <th>Case ID</th>
                  <th>Case & Client</th>
                  <th>Hearing</th>
                  <th>Status</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {filteredCases.length > 0 ? filteredCases.map((c) => (
                  <tr key={c.id} style={{ cursor: 'pointer' }} onClick={() => setSelectedCaseId(c.id)}>
                    <td>
                      <span style={{ fontFamily: 'monospace', fontWeight: '600', color: '#01411C' }}>{c.id}</span>
                    </td>
                    <td>
                      <p style={{ fontWeight: '600', margin: 0 }}>{c.title}</p>
                      <p style={{ fontSize: '11px', color: '#6b7280', margin: 0 }}>Client: {c.client}</p>
                    </td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#6b7280' }}>
                        <Clock size={11} />
                        {c.nextHearing}
                      </div>
                    </td>
                    <td>
                      <span className={`badge ${c.status === 'Urgent' ? 'badge-red' : 'badge-blue'}`}>
                        {c.status}
                      </span>
                    </td>
                    <td>
                      <button style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#9ca3af' }}>
                        <ChevronRight size={16} />
                      </button>
                    </td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan={5} style={{ textAlign: 'center', padding: '40px', color: '#6b7280' }}>
                      No cases found matching your criteria.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Action Panel */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div className="crm-card" style={{ padding: '20px', background: '#f8fafc' }}>
            <h3 style={{ fontSize: '14px', fontWeight: '700', color: '#111827', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Upload size={16} color="#01411C" />
              Digital Filing System
            </h3>
            <p style={{ fontSize: '12px', color: '#6b7280', marginBottom: '16px' }}>
              Submit legal responses, petitions, or evidence directly to the case aggregation registry.
            </p>
            
            <div style={{ 
              border: '2px dashed rgba(1, 65, 28, 0.2)', borderRadius: '8px', padding: '24px', 
              textAlign: 'center', background: 'white', marginBottom: '16px',
              cursor: 'pointer'
            }} onClick={() => document.getElementById('lawyer-file-input')?.click()}>
              <input 
                id="lawyer-file-input" 
                type="file" 
                hidden 
                onChange={handleFileUpload}
              />
              <FileText size={24} color="#01411C" style={{ opacity: 0.5, marginBottom: '8px' }} />
              <p style={{ fontSize: '13px', color: '#374151', fontWeight: '600', margin: '0' }}>
                {selectedFile ? selectedFile.name : 'Select Legal Document'}
              </p>
              <p style={{ fontSize: '11px', color: '#9ca3af', margin: '4px 0 0' }}>Legally signed PDF only</p>
            </div>

            {selectedFile && (
              <button 
                className="btn-primary" 
                style={{ width: '100%', justifyContent: 'center' }}
                onClick={submitFiling}
                disabled={isUploading}
              >
                {isUploading ? 'Encrypting & Uploading...' : 'Submit Official Filing'}
              </button>
            )}
          </div>

          <div className="crm-card" style={{ padding: '16px' }}>
            <h3 style={{ fontSize: '12px', fontWeight: '600', color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '12px' }}>
              Pending Lead Requests
            </h3>
            <div style={{ padding: '12px', background: '#f0faf4', borderRadius: '6px', border: '1px solid #dcf5e7' }}>
              <p style={{ fontSize: '13px', fontWeight: '700', color: '#01411C', margin: '0 0 4px' }}>2 New Inquiries</p>
              <p style={{ fontSize: '11px', color: '#01411C', margin: 0 }}>From Johar Town, Lahore</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
