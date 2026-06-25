import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { Plus, UploadCloud, Download, Clock, CheckCircle2, XCircle, AlertCircle, FileText, Landmark } from 'lucide-react';

interface DocumentInfo {
  id: number;
  documentName: string;
  documentType: string;
  uploadedAt: string;
}

interface LoanApplication {
  id: number;
  loanType: string;
  amount: number;
  interestRate: number;
  durationMonths: number;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  remarks: string | null;
  appliedAt: string;
  documents: DocumentInfo[];
}

export const CustomerDashboard: React.FC = () => {
  const [loans, setLoans] = useState<LoanApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Upload modal states
  const [selectedLoanId, setSelectedLoanId] = useState<number | null>(null);
  const [documentType, setDocumentType] = useState('ID_PROOF');
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [uploadSuccess, setUploadSuccess] = useState('');

  // Selected loan details view (expanded drawer/modal)
  const [selectedLoan, setSelectedLoan] = useState<LoanApplication | null>(null);

  const fetchLoans = async () => {
    try {
      setError('');
      const response = await api.get('/loans/my-applications');
      setLoans(response.data);
    } catch (err: any) {
      console.error(err);
      setError('Failed to fetch loan applications. Connection error.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLoans();
  }, []);

  const handleOpenUpload = (loanId: number) => {
    setSelectedLoanId(loanId);
    setDocumentType('ID_PROOF');
    setFile(null);
    setUploadError('');
    setUploadSuccess('');
  };

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedLoanId || !file) {
      setUploadError('Please select a file to upload');
      return;
    }

    setUploading(true);
    setUploadError('');
    setUploadSuccess('');

    const formData = new FormData();
    formData.append('file', file);
    formData.append('documentType', documentType);

    try {
      await api.post(`/loans/${selectedLoanId}/upload`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      setUploadSuccess('Document uploaded successfully!');
      fetchLoans(); // Refresh database state
      
      // Update expanded view details if open
      if (selectedLoan && selectedLoan.id === selectedLoanId) {
        setTimeout(async () => {
          const updated = await api.get(`/loans/${selectedLoanId}`);
          setSelectedLoan(updated.data);
        }, 300);
      }

      setTimeout(() => {
        setSelectedLoanId(null); // Close modal
      }, 1500);
    } catch (err: any) {
      console.error(err);
      if (err.response && err.response.data && err.response.data.message) {
        setUploadError(err.response.data.message);
      } else {
        setUploadError('Failed to upload document. Please try again.');
      }
    } finally {
      setUploading(false);
    }
  };

  const handleDownload = async (docId: number, filename: string) => {
    try {
      const response = await api.get(`/loans/documents/download/${docId}`, {
        responseType: 'blob',
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', filename);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      console.error('Download failed', err);
      alert('Could not download file. Please try again.');
    }
  };

  // Metrics calculations
  const totalApplied = loans.reduce((sum, loan) => sum + loan.amount, 0);
  const pendingCount = loans.filter(l => l.status === 'PENDING').length;
  const approvedCount = loans.filter(l => l.status === 'APPROVED').length;

  return (
    <div className="container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h1>Customer Dashboard</h1>
          <p>Track your loan application statuses and upload supporting documentation</p>
        </div>
        <Link to="/apply" className="btn btn-primary">
          <Plus size={18} /> Apply for a New Loan
        </Link>
      </div>

      {error && (
        <div style={{
          background: 'var(--color-rejected-bg)',
          border: '1px solid rgba(239, 68, 68, 0.2)',
          borderRadius: '10px',
          padding: '1rem',
          color: '#fca5a5',
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem',
          marginBottom: '2rem'
        }}>
          <AlertCircle size={20} />
          <span>{error}</span>
        </div>
      )}

      {/* Metrics Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
        gap: '1.5rem',
        marginBottom: '2.5rem'
      }}>
        <div className="glass-panel" style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', padding: '1.5rem' }}>
          <div style={{ background: 'rgba(255, 255, 255, 0.05)', borderRadius: '12px', padding: '1rem', display: 'flex' }}>
            <Landmark size={28} style={{ color: 'var(--color-primary)' }} />
          </div>
          <div>
            <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--color-text-muted)', textTransform: 'uppercase' }}>Total Applied Amount</div>
            <div style={{ fontSize: '1.75rem', fontWeight: 800, marginTop: '0.25rem' }}>
              ₹{totalApplied.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </div>
          </div>
        </div>

        <div className="glass-panel" style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', padding: '1.5rem' }}>
          <div style={{ background: 'var(--color-pending-bg)', borderRadius: '12px', padding: '1rem', display: 'flex' }}>
            <Clock size={28} style={{ color: 'var(--color-pending)' }} />
          </div>
          <div>
            <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--color-text-muted)', textTransform: 'uppercase' }}>Pending Applications</div>
            <div style={{ fontSize: '1.75rem', fontWeight: 800, marginTop: '0.25rem', color: 'var(--color-pending)' }}>{pendingCount}</div>
          </div>
        </div>

        <div className="glass-panel" style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', padding: '1.5rem' }}>
          <div style={{ background: 'var(--color-approved-bg)', borderRadius: '12px', padding: '1rem', display: 'flex' }}>
            <CheckCircle2 size={28} style={{ color: 'var(--color-approved)' }} />
          </div>
          <div>
            <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--color-text-muted)', textTransform: 'uppercase' }}>Approved Applications</div>
            <div style={{ fontSize: '1.75rem', fontWeight: 800, marginTop: '0.25rem', color: 'var(--color-approved)' }}>{approvedCount}</div>
          </div>
        </div>
      </div>

      {/* Main Loan List */}
      <div className="glass-panel" style={{ padding: '1.5rem' }}>
        <h3 style={{ marginBottom: '1.25rem', textAlign: 'left' }}>Your Loan Applications</h3>
        
        {loading ? (
          <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--color-text-muted)' }}>Loading application details...</div>
        ) : loans.length === 0 ? (
          <div style={{ padding: '4rem 2rem', textAlign: 'center', color: 'var(--color-text-muted)' }}>
            <Landmark size={48} style={{ marginBottom: '1rem', opacity: 0.3 }} />
            <p style={{ marginBottom: '1.5rem' }}>You haven't submitted any loan applications yet.</p>
            <Link to="/apply" className="btn btn-primary btn-secondary">Apply for your first loan</Link>
          </div>
        ) : (
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>Application ID</th>
                  <th>Loan Type</th>
                  <th>Amount</th>
                  <th>Rate</th>
                  <th>Term</th>
                  <th>Status</th>
                  <th>Applied On</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {loans.map((loan) => (
                  <tr key={loan.id}>
                    <td style={{ fontWeight: 700 }}>#LOS-{loan.id}</td>
                    <td style={{ fontWeight: 600 }}>{loan.loanType}</td>
                    <td style={{ fontWeight: 700 }}>₹{loan.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                    <td>{loan.interestRate}%</td>
                    <td>{loan.durationMonths} Months</td>
                    <td>
                      <span className={`status-badge ${loan.status.toLowerCase()}`}>
                        {loan.status === 'PENDING' && <Clock size={12} />}
                        {loan.status === 'APPROVED' && <CheckCircle2 size={12} />}
                        {loan.status === 'REJECTED' && <XCircle size={12} />}
                        {loan.status}
                      </span>
                    </td>
                    <td>{new Date(loan.appliedAt).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}</td>
                    <td style={{ textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', gap: '0.5rem' }}>
                        <button onClick={() => setSelectedLoan(loan)} className="btn btn-secondary" style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}>
                          View Details
                        </button>
                        {loan.status === 'PENDING' && (
                          <button onClick={() => handleOpenUpload(loan.id)} className="btn btn-primary" style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}>
                            <UploadCloud size={14} /> Upload Docs
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Expanded Loan Details Panel */}
      {selectedLoan && (
        <div className="modal-overlay" onClick={() => setSelectedLoan(null)}>
          <div className="modal-content" style={{ maxWidth: '600px', textAlign: 'left' }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h3>Application #LOS-{selectedLoan.id}</h3>
              <span className={`status-badge ${selectedLoan.status.toLowerCase()}`}>{selectedLoan.status}</span>
            </div>
            
            <div style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '1rem',
              background: 'rgba(0, 0, 0, 0.2)',
              padding: '1.25rem',
              borderRadius: '10px',
              border: '1px solid var(--panel-border)',
              marginBottom: '1.5rem'
            }}>
              <div>
                <span className="form-label" style={{ margin: 0 }}>Loan Category</span>
                <strong style={{ fontSize: '1.1rem' }}>{selectedLoan.loanType}</strong>
              </div>
              <div>
                <span className="form-label" style={{ margin: 0 }}>Requested Amount</span>
                <strong style={{ fontSize: '1.1rem' }}>₹{selectedLoan.amount.toLocaleString()}</strong>
              </div>
              <div>
                <span className="form-label" style={{ margin: 0 }}>Interest Rate</span>
                <strong>{selectedLoan.interestRate}% P.A.</strong>
              </div>
              <div>
                <span className="form-label" style={{ margin: 0 }}>Duration / Term</span>
                <strong>{selectedLoan.durationMonths} Months</strong>
              </div>
            </div>

            {selectedLoan.remarks && (
              <div style={{
                background: 'rgba(255, 255, 255, 0.02)',
                border: '1px solid var(--panel-border)',
                padding: '1rem',
                borderRadius: '10px',
                marginBottom: '1.5rem'
              }}>
                <span className="form-label" style={{ margin: 0 }}>Reviewer Remarks</span>
                <p style={{ color: 'var(--color-text-main)', marginTop: '0.25rem' }}>{selectedLoan.remarks}</p>
              </div>
            )}

            <div style={{ marginBottom: '1.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                <span className="form-label" style={{ margin: 0 }}>Attached Documents ({selectedLoan.documents.length})</span>
                {selectedLoan.status === 'PENDING' && (
                  <button onClick={() => { setSelectedLoanId(selectedLoan.id); setSelectedLoan(null); }} className="btn btn-secondary" style={{ padding: '0.3rem 0.6rem', fontSize: '0.75rem' }}>
                    + Add New
                  </button>
                )}
              </div>

              {selectedLoan.documents.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '1.5rem', background: 'rgba(0, 0, 0, 0.1)', borderRadius: '8px', color: 'var(--color-text-muted)', fontSize: '0.85rem' }}>
                  No documents uploaded yet.
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  {selectedLoan.documents.map((doc) => (
                    <div key={doc.id} style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      background: 'rgba(255, 255, 255, 0.02)',
                      padding: '0.75rem 1rem',
                      borderRadius: '8px',
                      border: '1px solid rgba(255, 255, 255, 0.05)'
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <FileText size={16} style={{ color: 'var(--color-primary)' }} />
                        <div>
                          <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--color-text-main)' }}>{doc.documentName}</div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>{doc.documentType.replace('_', ' ')}</div>
                        </div>
                      </div>
                      <button onClick={() => handleDownload(doc.id, doc.documentName)} className="btn btn-secondary" style={{ padding: '0.35rem', borderRadius: '6px' }}>
                        <Download size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button onClick={() => setSelectedLoan(null)} className="btn btn-secondary">Close Details</button>
            </div>
          </div>
        </div>
      )}

      {/* Document Upload Modal */}
      {selectedLoanId !== null && (
        <div className="modal-overlay" onClick={() => setSelectedLoanId(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h3>Upload Supporting Document</h3>
            <p style={{ fontSize: '0.85rem', marginBottom: '1.5rem' }}>Add ID proof, income statements, or address verification to accelerate reviews.</p>

            {uploadError && (
              <div style={{
                background: 'var(--color-rejected-bg)',
                border: '1px solid rgba(239, 68, 68, 0.2)',
                borderRadius: '8px',
                padding: '0.75rem',
                color: '#fca5a5',
                fontSize: '0.85rem',
                marginBottom: '1rem',
                textAlign: 'left'
              }}>
                {uploadError}
              </div>
            )}

            {uploadSuccess && (
              <div style={{
                background: 'var(--color-approved-bg)',
                border: '1px solid rgba(16, 185, 129, 0.2)',
                borderRadius: '8px',
                padding: '0.75rem',
                color: '#a7f3d0',
                fontSize: '0.85rem',
                marginBottom: '1rem',
                textAlign: 'left'
              }}>
                {uploadSuccess}
              </div>
            )}

            <form onSubmit={handleUploadSubmit}>
              <div className="form-group">
                <label className="form-label">Document Category</label>
                <select className="form-control" value={documentType} onChange={(e) => setDocumentType(e.target.value)}>
                  <option value="ID_PROOF">ID Proof (Passport, Driver License)</option>
                  <option value="INCOME_STATEMENT">Income Statement (Payslips, Tax Returns)</option>
                  <option value="ADDRESS_PROOF">Address Proof (Utility Bills, Lease Agreement)</option>
                </select>
              </div>

              <div className="form-group" style={{ marginBottom: '2rem' }}>
                <label className="form-label">Choose File</label>
                <div style={{
                  border: '2px dashed var(--panel-border)',
                  borderRadius: '10px',
                  padding: '2rem 1rem',
                  textAlign: 'center',
                  background: 'rgba(0, 0, 0, 0.2)',
                  cursor: 'pointer',
                  position: 'relative'
                }}>
                  <input
                    type="file"
                    onChange={(e) => setFile(e.target.files ? e.target.files[0] : null)}
                    style={{
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      width: '100%',
                      height: '100%',
                      opacity: 0,
                      cursor: 'pointer'
                    }}
                    disabled={uploading}
                  />
                  <UploadCloud size={32} style={{ color: 'var(--color-primary)', marginBottom: '0.5rem' }} />
                  <div style={{ fontSize: '0.9rem', fontWeight: 600 }}>
                    {file ? file.name : 'Click to select or drag a file'}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', marginTop: '0.25rem' }}>
                    PDF, PNG, JPG, or Doc up to 10MB
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
                <button type="button" onClick={() => setSelectedLoanId(null)} className="btn btn-secondary" disabled={uploading}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={uploading || !file}>
                  {uploading ? 'Uploading...' : 'Upload File'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default CustomerDashboard;
