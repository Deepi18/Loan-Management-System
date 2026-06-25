import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../services/api';
import { Calculator, Send, ArrowLeft, AlertCircle } from 'lucide-react';

const INTEREST_RATES: { [key: string]: number } = {
  PERSONAL: 8.99,
  HOME: 4.25,
  CAR: 5.75,
  EDUCATION: 6.20
};

export const ApplyLoan: React.FC = () => {
  const [loanType, setLoanType] = useState('PERSONAL');
  const [amount, setAmount] = useState<number>(10000);
  const [durationMonths, setDurationMonths] = useState<number>(24);
  const [interestRate, setInterestRate] = useState<number>(8.99);

  const [monthlyPayment, setMonthlyPayment] = useState<number>(0);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  // Sync interest rate with selected loan category
  useEffect(() => {
    setInterestRate(INTEREST_RATES[loanType] || 8.00);
  }, [loanType]);

  // Recalculate EMI whenever amount, duration, or rate changes
  useEffect(() => {
    if (amount > 0 && durationMonths > 0 && interestRate > 0) {
      const p = amount;
      const r = (interestRate / 12) / 100;
      const n = durationMonths;
      
      // Amortization formula: EMI = [P * r * (1 + r)^n] / [(1 + r)^n - 1]
      const emi = (p * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
      
      if (isFinite(emi)) {
        setMonthlyPayment(emi);
      } else {
        setMonthlyPayment(0);
      }
    } else {
      setMonthlyPayment(0);
    }
  }, [amount, durationMonths, interestRate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!loanType || amount <= 0 || durationMonths <= 0 || interestRate <= 0) {
      setError('Please provide valid application inputs');
      return;
    }

    setError('');
    setSubmitting(true);

    try {
      await api.post('/loans/apply', {
        loanType,
        amount,
        interestRate,
        durationMonths
      });
      navigate('/dashboard');
    } catch (err: any) {
      console.error(err);
      if (err.response && err.response.data && err.response.data.message) {
        setError(err.response.data.message);
      } else {
        setError('Failed to submit loan application. Please try again later.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container">
      <div style={{ marginBottom: '2rem', textAlign: 'left' }}>
        <Link to="/dashboard" style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '0.35rem',
          color: 'var(--color-text-muted)',
          textDecoration: 'none',
          fontSize: '0.9rem',
          fontWeight: 600,
          marginBottom: '1rem'
        }}>
          <ArrowLeft size={16} /> Back to Dashboard
        </Link>
        <h1>Apply for a Loan</h1>
        <p>Enter your details and instantly estimate monthly amortized payments</p>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
        gap: '2rem',
        alignItems: 'start'
      }}>
        {/* Input Form Panel */}
        <div className="glass-panel">
          <h3 style={{ marginBottom: '1.5rem', textAlign: 'left' }}>Application Details</h3>
          
          {error && (
            <div style={{
              background: 'var(--color-rejected-bg)',
              border: '1px solid rgba(239, 68, 68, 0.2)',
              borderRadius: '8px',
              padding: '0.75rem 1rem',
              color: '#fca5a5',
              fontSize: '0.875rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              marginBottom: '1.5rem',
              textAlign: 'left'
            }}>
              <AlertCircle size={18} />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Loan Purpose / Category</label>
              <select className="form-control" value={loanType} onChange={(e) => setLoanType(e.target.value)}>
                <option value="PERSONAL">Personal Loan (8.99% APR)</option>
                <option value="HOME">Home Loan (4.25% APR)</option>
                <option value="CAR">Car Loan (5.75% APR)</option>
                <option value="EDUCATION">Education Loan (6.20% APR)</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Loan Amount (₹)</label>
              <input
                type="number"
                className="form-control"
                min="1000"
                max="5000000"
                step="500"
                value={amount}
                onChange={(e) => setAmount(Number(e.target.value))}
                disabled={submitting}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Loan Duration (Months)</label>
              <input
                type="range"
                min="6"
                max="120"
                step="6"
                value={durationMonths}
                onChange={(e) => setDurationMonths(Number(e.target.value))}
                style={{ width: '100%', accentColor: 'var(--color-primary)', height: '8px', borderRadius: '4px', cursor: 'pointer' }}
                disabled={submitting}
              />
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: 'var(--color-text-muted)', marginTop: '0.35rem' }}>
                <span>6 Months</span>
                <span style={{ color: 'var(--color-primary)', fontWeight: 700 }}>{durationMonths} Months ({Math.round(durationMonths/12 * 10)/10} Years)</span>
                <span>120 Months</span>
              </div>
            </div>

            <div className="form-group" style={{ marginBottom: '2rem' }}>
              <label className="form-label">Interest Rate (% P.A.)</label>
              <input
                type="number"
                className="form-control"
                value={interestRate}
                onChange={(e) => setInterestRate(Number(e.target.value))}
                disabled={true} /* Locked to standardized bank interest tables */
                style={{ background: 'rgba(255, 255, 255, 0.02)', color: 'var(--color-text-muted)' }}
              />
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '0.85rem' }} disabled={submitting}>
              <Send size={18} />
              {submitting ? 'Submitting request...' : 'Submit Application'}
            </button>
          </form>
        </div>

        {/* Calculation Preview Panel */}
        <div className="glass-panel" style={{
          background: 'linear-gradient(135deg, rgba(139, 92, 246, 0.08) 0%, rgba(255, 255, 255, 0.02) 100%)',
          borderColor: 'rgba(139, 92, 246, 0.2)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem' }}>
            <Calculator size={22} style={{ color: 'var(--color-primary)' }} />
            <h3 style={{ margin: 0 }}>Payment Estimator</h3>
          </div>
          <p style={{ fontSize: '0.9rem', marginBottom: '2rem' }}>This estimate is based on the amortized repayment system over the selected term.</p>

          <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
            <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--color-text-muted)', textTransform: 'uppercase' }}>Estimated Monthly Payment</span>
            <div style={{
              fontSize: '2.5rem',
              fontWeight: 800,
              color: '#ffffff',
              textShadow: '0 0 15px rgba(139, 92, 246, 0.3)',
              marginTop: '0.5rem'
            }}>
              ₹{monthlyPayment.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', borderTop: '1px solid var(--panel-border)', paddingTop: '1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
              <span style={{ color: 'var(--color-text-muted)' }}>Principal Amount</span>
              <span style={{ fontWeight: 600 }}>₹{amount.toLocaleString()}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
              <span style={{ color: 'var(--color-text-muted)' }}>Interest Rate</span>
              <span style={{ fontWeight: 600 }}>{interestRate}% P.A.</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
              <span style={{ color: 'var(--color-text-muted)' }}>Loan Term</span>
              <span style={{ fontWeight: 600 }}>{durationMonths} Months</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', borderTop: '1px dashed var(--panel-border)', paddingTop: '0.75rem', marginTop: '0.25rem' }}>
              <span style={{ color: 'var(--color-text-muted)' }}>Total Repayable</span>
              <span style={{ fontWeight: 800, color: 'var(--color-primary-hover)' }}>
                ₹{(monthlyPayment * durationMonths).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
              <span style={{ color: 'var(--color-text-muted)' }}>Total Interest Cost</span>
              <span style={{ fontWeight: 600, color: 'var(--color-pending)' }}>
                ₹{((monthlyPayment * durationMonths) - amount).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ApplyLoan;
