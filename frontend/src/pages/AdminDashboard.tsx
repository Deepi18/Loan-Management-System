import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { Clock, CheckCircle2, XCircle, AlertCircle, FileText, Download, Check, X, Filter } from 'lucide-react';

interface DocumentInfo {
  id: number;
  documentName: string;
  documentType: string;
  uploadedAt: string;
}

interface UserInfo {
  id: number;
  username: string;
  email: string;
}

interface LoanApplication {
  id: number;
  customer: UserInfo;
  loanType: string;
  amount: number;
  interestRate: number;
  durationMonths: number;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  remarks: string | null;
  personalDetails?: string | null;
  appliedAt: string;
  documents: DocumentInfo[];
}

export const AdminDashboard: React.FC = () => {
  const [loans, setLoans] = useState<LoanApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');

  // Review modal states
  const [selectedLoan, setSelectedLoan] = useState<LoanApplication | null>(null);
  const [remarks, setRemarks] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewError, setReviewError] = useState('');

  const fetchLoans = async () => {
    try {
      setError('');
      let url = '/admin/loans';
      if (statusFilter !== 'ALL') {
        url += `?status=${statusFilter}`;
      }
      const response = await api.get(url);
      setLoans(response.data);
    } catch (err: any) {
      console.error(err);
      setError('Failed to load applications. Permission or connection error.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLoans();
  }, [statusFilter]);

  const handleOpenReview = (loan: LoanApplication) => {
    setSelectedLoan(loan);
    setRemarks(loan.remarks || '');
    setReviewError('');
  };

  const handleUpdateStatus = async (status: 'APPROVED' | 'REJECTED') => {
    if (!selectedLoan) return;

    setSubmittingReview(true);
    setReviewError('');

    try {
      await api.put(`/admin/loans/${selectedLoan.id}/status`, {
        status,
        remarks
      });
      
      // Refresh list
      fetchLoans();
      setSelectedLoan(null); // Close modal
      alert(`Loan application #LOS-${selectedLoan.id} has been ${status.toLowerCase()}!`);
    } catch (err: any) {
      console.error(err);
      if (err.response && err.response.data && err.response.data.message) {
        setReviewError(err.response.data.message);
      } else {
        setReviewError(`Failed to update application status to ${status}.`);
      }
    } finally {
      setSubmittingReview(false);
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
      alert('Could not download file. Please check file path.');
    }
  };

  // Metrics
  const pendingCount = loans.filter(l => l.status === 'PENDING').length;

  return (
    <div className="container">
      <div style={{ marginBottom: '2rem' }}>
        <h1>Admin Control Panel</h1>
        <p>Review customer credentials, verify attached records, approve or reject applications</p>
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

      {/* Filter Tabs */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        background: 'rgba(255, 255, 255, 0.02)',
        padding: '0.75rem 1.25rem',
        borderRadius: '12px',
        border: '1px solid var(--panel-border)',
        marginBottom: '2rem',
        flexWrap: 'wrap',
        gap: '1rem'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Filter size={16} style={{ color: 'var(--color-text-muted)' }} />
          <span style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--color-text-muted)' }}>Filter Applications:</span>
        </div>

        <div style={{ display: 'flex', gap: '0.5rem' }}>
          {['ALL', 'PENDING', 'APPROVED', 'REJECTED'].map((filter) => (
            <button
              key={filter}
              onClick={() => { setStatusFilter(filter); setLoading(true); }}
              className={`btn ${statusFilter === filter ? 'btn-primary' : 'btn-secondary'}`}
              style={{ padding: '0.4rem 1rem', fontSize: '0.8rem', borderRadius: '6px' }}
            >
              {filter} {filter === 'PENDING' && pendingCount > 0 && `(${pendingCount})`}
            </button>
          ))}
        </div>
      </div>

      {/* Applications Table */}
      <div className="glass-panel" style={{ padding: '1.5rem' }}>
        {loading ? (
          <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--color-text-muted)' }}>Loading application queue...</div>
        ) : loans.length === 0 ? (
          <div style={{ padding: '4rem 2rem', textAlign: 'center', color: 'var(--color-text-muted)' }}>
            <CheckCircle2 size={48} style={{ marginBottom: '1rem', opacity: 0.3, color: 'var(--color-approved)' }} />
            <p>No applications found in this category.</p>
          </div>
        ) : (
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Customer</th>
                  <th>Email</th>
                  <th>Loan Type</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Docs</th>
                  <th>Applied On</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {loans.map((loan) => (
                  <tr key={loan.id}>
                    <td style={{ fontWeight: 700 }}>#LOS-{loan.id}</td>
                    <td style={{ fontWeight: 600 }}>{loan.customer?.username || 'Unknown'}</td>
                    <td>{(() => {
                      if (loan.personalDetails) {
                        try {
                          const parsed = JSON.parse(loan.personalDetails);
                          if (parsed.email) return parsed.email;
                        } catch(e) {}
                      }
                      return loan.customer?.email || 'N/A';
                    })()}</td>
                    <td style={{ fontWeight: 600 }}>{loan.loanType}</td>
                    <td style={{ fontWeight: 700 }}>₹{loan.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                    <td>
                      <span className={`status-badge ${loan.status.toLowerCase()}`}>
                        {loan.status === 'PENDING' && <Clock size={12} />}
                        {loan.status === 'APPROVED' && <CheckCircle2 size={12} />}
                        {loan.status === 'REJECTED' && <XCircle size={12} />}
                        {loan.status}
                      </span>
                    </td>
                    <td>
                      <span style={{
                        background: loan.documents.length > 0 ? 'rgba(139, 92, 246, 0.15)' : 'rgba(255, 255, 255, 0.05)',
                        color: loan.documents.length > 0 ? 'var(--color-primary-hover)' : 'var(--color-text-muted)',
                        padding: '0.2rem 0.5rem',
                        borderRadius: '6px',
                        fontSize: '0.75rem',
                        fontWeight: 700
                      }}>
                        {loan.documents.length} File(s)
                      </span>
                    </td>
                    <td>{new Date(loan.appliedAt).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}</td>
                    <td style={{ textAlign: 'right' }}>
                      <button onClick={() => handleOpenReview(loan)} className="btn btn-primary" style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}>
                        Review
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Review Dialog Drawer */}
      {selectedLoan && (
        <div className="modal-overlay" onClick={() => setSelectedLoan(null)}>
          <div className="modal-content" style={{ maxWidth: '650px', textAlign: 'left' }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h3>Review Application #LOS-{selectedLoan.id}</h3>
              <span className={`status-badge ${selectedLoan.status.toLowerCase()}`}>{selectedLoan.status}</span>
            </div>

            {reviewError && (
              <div style={{
                background: 'var(--color-rejected-bg)',
                border: '1px solid rgba(239, 68, 68, 0.2)',
                borderRadius: '8px',
                padding: '0.75rem',
                color: '#fca5a5',
                fontSize: '0.85rem',
                marginBottom: '1rem'
              }}>
                {reviewError}
              </div>
            )}

            {/* Profile Grid */}
            {(() => {
              let parsed: any = null;
              if (selectedLoan.personalDetails) {
                try { parsed = JSON.parse(selectedLoan.personalDetails); } catch(e) {}
              }
              return (
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: '1rem',
                  background: 'rgba(0, 0, 0, 0.2)',
                  padding: '1.25rem',
                  borderRadius: '10px',
                  border: '1px solid var(--panel-border)',
                  marginBottom: '1.5rem',
                  maxHeight: '300px',
                  overflowY: 'auto'
                }}>
                  {/* Basic App Details */}
                  <div><span className="form-label" style={{ margin: 0 }}>Applicant</span><strong>{selectedLoan.customer?.username}</strong></div>
                  <div><span className="form-label" style={{ margin: 0 }}>Contact Email</span><strong>{parsed?.email || selectedLoan.customer?.email}</strong></div>
                  <div><span className="form-label" style={{ margin: 0 }}>Loan Category</span><strong>{selectedLoan.loanType}</strong></div>
                  <div><span className="form-label" style={{ margin: 0 }}>Amount Requested</span><strong style={{ color: 'var(--color-primary-hover)' }}>₹{selectedLoan.amount.toLocaleString()}</strong></div>
                  <div><span className="form-label" style={{ margin: 0 }}>Proposed Rate</span><strong>{selectedLoan.interestRate}% P.A.</strong></div>
                  <div><span className="form-label" style={{ margin: 0 }}>Amortization Period</span><strong>{selectedLoan.durationMonths} Months</strong></div>
                  
                  {/* Additional Personal Details */}
                  {parsed && (
                    <>
                      <div style={{ gridColumn: '1 / -1', marginTop: '0.5rem', paddingTop: '0.5rem', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
                        <span className="form-label" style={{ margin: 0, color: 'var(--color-primary)' }}>Personal & Financial Details</span>
                      </div>
                      <div><span className="form-label" style={{ margin: 0 }}>Full Name</span><strong>{parsed.firstName} {parsed.lastName}</strong></div>
                      <div><span className="form-label" style={{ margin: 0 }}>Mobile</span><strong>{parsed.mobile}</strong></div>
                      <div><span className="form-label" style={{ margin: 0 }}>DOB</span><strong>{parsed.dob} ({parsed.gender})</strong></div>
                      <div><span className="form-label" style={{ margin: 0 }}>Address</span><strong>{parsed.address}</strong></div>
                      <div><span className="form-label" style={{ margin: 0 }}>PAN Number</span><strong>{parsed.panCard}</strong></div>
                      <div><span className="form-label" style={{ margin: 0 }}>Aadhaar Number</span><strong>{parsed.aadhaarCard}</strong></div>
                      <div><span className="form-label" style={{ margin: 0 }}>Salary</span><strong>₹{parsed.salary}</strong></div>
                      <div><span className="form-label" style={{ margin: 0 }}>Monthly Expenses</span><strong>₹{parsed.expense || 0}</strong></div>
                      <div><span className="form-label" style={{ margin: 0 }}>Existing EMI</span><strong>₹{parsed.emi || 0}</strong></div>
                      <div><span className="form-label" style={{ margin: 0 }}>Rent</span><strong>₹{parsed.rent || 0}</strong></div>
                      <div><span className="form-label" style={{ margin: 0 }}>Parents</span><strong>{parsed.fatherName} & {parsed.motherName}</strong></div>
                      <div><span className="form-label" style={{ margin: 0 }}>Marital Status</span><strong>{parsed.maritalStatus} {parsed.spouseName ? `(${parsed.spouseName})` : ''}</strong></div>
                    </>
                  )}
                </div>
              );
            })()}

            {/* Attached files verification */}
            <div style={{ marginBottom: '1.5rem' }}>
              <span className="form-label">Supporting Documents ({selectedLoan.documents.length})</span>
              
              {selectedLoan.documents.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '1.5rem', background: 'rgba(0, 0, 0, 0.1)', borderRadius: '8px', color: 'var(--color-text-muted)', fontSize: '0.85rem' }}>
                  Applicant has not uploaded any credentials yet.
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', maxHeight: '180px', overflowY: 'auto' }}>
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
                          <div style={{ fontSize: '0.85rem', fontWeight: 600 }}>{doc.documentName}</div>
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

            {/* Evaluation Form / Previous remarks */}
            {selectedLoan.status === 'PENDING' ? (
              <div className="form-group" style={{ marginBottom: '1.75rem' }}>
                <label className="form-label">Review Evaluation Remarks</label>
                <textarea
                  className="form-control"
                  rows={3}
                  placeholder="Provide decision description (e.g. credit history, income check feedback...)"
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  disabled={submittingReview}
                  style={{ resize: 'vertical' }}
                />
              </div>
            ) : (
              selectedLoan.remarks && (
                <div style={{
                  background: 'rgba(255, 255, 255, 0.02)',
                  border: '1px solid var(--panel-border)',
                  padding: '1rem',
                  borderRadius: '10px',
                  marginBottom: '1.75rem'
                }}>
                  <span className="form-label" style={{ margin: 0 }}>Review Evaluation Remarks</span>
                  <p style={{ color: 'var(--color-text-main)', marginTop: '0.25rem' }}>{selectedLoan.remarks}</p>
                </div>
              )
            )}

            {/* Dialog Action Buttons */}
            <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
              <button onClick={() => setSelectedLoan(null)} className="btn btn-secondary" disabled={submittingReview}>
                Close
              </button>
              
              {selectedLoan.status === 'PENDING' && (
                <>
                  <button
                    onClick={() => handleUpdateStatus('REJECTED')}
                    className="btn btn-danger"
                    disabled={submittingReview}
                  >
                    <X size={16} /> Reject Application
                  </button>
                  <button
                    onClick={() => handleUpdateStatus('APPROVED')}
                    className="btn btn-success"
                    disabled={submittingReview}
                  >
                    <Check size={16} /> Approve Application
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
