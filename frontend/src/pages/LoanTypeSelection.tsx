import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Home, User, ChevronRight, Shield, TrendingUp, Clock } from 'lucide-react';

const LoanTypeSelection: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="loan-type-bg">
      <div className="loan-type-container">
        {/* Header */}
        <div className="loan-type-header">
          <h1 className="loan-type-title">Apply for a Loan</h1>
          <p className="loan-type-subtitle">
            Choose the loan type that best fits your needs. We offer competitive rates and fast approvals.
          </p>
        </div>

        {/* Loan Cards */}
        <div className="loan-type-cards">
          {/* Home Loan Card */}
          <div
            className="loan-card"
            onClick={() => navigate('/apply/home-loan')}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => e.key === 'Enter' && navigate('/apply/home-loan')}
          >
            <div className="loan-card-icon loan-card-icon--home">
              <Home size={40} />
            </div>
            <div className="loan-card-badge loan-card-badge--home">Most Popular</div>
            <h2 className="loan-card-title">Home Loan</h2>
            <p className="loan-card-desc">
              Turn your dream home into reality. Flexible repayment terms up to 30 years with attractive interest rates.
            </p>
            <div className="loan-card-features">
              <div className="loan-feature"><TrendingUp size={16} /><span>Rates from 7.5% p.a.</span></div>
              <div className="loan-feature"><Clock size={16} /><span>Tenure up to 30 years</span></div>
              <div className="loan-feature"><Shield size={16} /><span>Up to ₹5 Crore</span></div>
            </div>
            <div className="loan-card-cta">
              Select Home Loan <ChevronRight size={18} />
            </div>
          </div>

          {/* Personal Loan Card */}
          <div
            className="loan-card loan-card--personal"
            onClick={() => navigate('/apply/personal-loan')}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => e.key === 'Enter' && navigate('/apply/personal-loan')}
          >
            <div className="loan-card-icon loan-card-icon--personal">
              <User size={40} />
            </div>
            <div className="loan-card-badge loan-card-badge--personal">Quick Approval</div>
            <h2 className="loan-card-title">Personal Loan</h2>
            <p className="loan-card-desc">
              Meet your personal financial goals — travel, medical, education, or any other need, with zero collateral.
            </p>
            <div className="loan-card-features">
              <div className="loan-feature"><TrendingUp size={16} /><span>Rates from 10.5% p.a.</span></div>
              <div className="loan-feature"><Clock size={16} /><span>Tenure up to 5 years</span></div>
              <div className="loan-feature"><Shield size={16} /><span>Up to ₹40 Lakh</span></div>
            </div>
            <div className="loan-card-cta">
              Select Personal Loan <ChevronRight size={18} />
            </div>
          </div>
        </div>

        {/* Trust badges */}
        <div className="loan-trust-row">
          <div className="loan-trust-item"><Shield size={18} /><span>100% Secure</span></div>
          <div className="loan-trust-item"><Clock size={18} /><span>Instant Decision</span></div>
          <div className="loan-trust-item"><TrendingUp size={18} /><span>Best Rates Guaranteed</span></div>
        </div>
      </div>

      <style>{`
        .loan-type-bg {
          min-height: 100vh;
          background: linear-gradient(135deg, #0f0c29, #302b63, #24243e);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 2rem 1rem;
          font-family: 'Inter', sans-serif;
        }
        .loan-type-container {
          max-width: 900px;
          width: 100%;
        }
        .loan-type-header {
          text-align: center;
          margin-bottom: 3rem;
        }
        .loan-type-title {
          font-size: 2.8rem;
          font-weight: 800;
          color: #fff;
          margin-bottom: 0.75rem;
          letter-spacing: -0.5px;
        }
        .loan-type-subtitle {
          font-size: 1.1rem;
          color: rgba(255,255,255,0.6);
          max-width: 500px;
          margin: 0 auto;
          line-height: 1.7;
        }
        .loan-type-cards {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 2rem;
          margin-bottom: 2.5rem;
        }
        @media (max-width: 640px) {
          .loan-type-cards { grid-template-columns: 1fr; }
          .loan-type-title { font-size: 2rem; }
        }
        .loan-card {
          background: rgba(255,255,255,0.05);
          border: 1px solid rgba(255,255,255,0.12);
          border-radius: 20px;
          padding: 2.5rem 2rem;
          cursor: pointer;
          transition: all 0.3s ease;
          position: relative;
          overflow: hidden;
          backdrop-filter: blur(10px);
        }
        .loan-card::before {
          content: '';
          position: absolute;
          top: 0; left: 0; right: 0;
          height: 3px;
          background: linear-gradient(90deg, #667eea, #764ba2);
          opacity: 0;
          transition: opacity 0.3s;
        }
        .loan-card--personal::before {
          background: linear-gradient(90deg, #f093fb, #f5576c);
        }
        .loan-card:hover {
          transform: translateY(-8px);
          border-color: rgba(255,255,255,0.3);
          background: rgba(255,255,255,0.1);
          box-shadow: 0 25px 50px rgba(0,0,0,0.4);
        }
        .loan-card:hover::before { opacity: 1; }
        .loan-card-icon {
          width: 72px; height: 72px;
          border-radius: 18px;
          display: flex; align-items: center; justify-content: center;
          margin-bottom: 1.5rem;
        }
        .loan-card-icon--home {
          background: linear-gradient(135deg, #667eea, #764ba2);
          color: white;
        }
        .loan-card-icon--personal {
          background: linear-gradient(135deg, #f093fb, #f5576c);
          color: white;
        }
        .loan-card-badge {
          display: inline-block;
          font-size: 0.72rem;
          font-weight: 700;
          letter-spacing: 0.5px;
          text-transform: uppercase;
          padding: 4px 12px;
          border-radius: 50px;
          margin-bottom: 1rem;
        }
        .loan-card-badge--home {
          background: rgba(102, 126, 234, 0.2);
          color: #a78bfa;
          border: 1px solid rgba(167, 139, 250, 0.3);
        }
        .loan-card-badge--personal {
          background: rgba(240, 147, 251, 0.2);
          color: #f9a8d4;
          border: 1px solid rgba(249, 168, 212, 0.3);
        }
        .loan-card-title {
          font-size: 1.6rem;
          font-weight: 700;
          color: #fff;
          margin-bottom: 0.75rem;
        }
        .loan-card-desc {
          font-size: 0.95rem;
          color: rgba(255,255,255,0.55);
          line-height: 1.65;
          margin-bottom: 1.5rem;
        }
        .loan-card-features {
          display: flex;
          flex-direction: column;
          gap: 0.6rem;
          margin-bottom: 2rem;
        }
        .loan-feature {
          display: flex;
          align-items: center;
          gap: 0.6rem;
          color: rgba(255,255,255,0.7);
          font-size: 0.9rem;
        }
        .loan-feature svg { color: #a78bfa; flex-shrink: 0; }
        .loan-card--personal .loan-feature svg { color: #f9a8d4; }
        .loan-card-cta {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-size: 1rem;
          font-weight: 600;
          color: #a78bfa;
          transition: gap 0.2s;
        }
        .loan-card--personal .loan-card-cta { color: #f9a8d4; }
        .loan-card:hover .loan-card-cta { gap: 0.8rem; }
        .loan-trust-row {
          display: flex;
          justify-content: center;
          gap: 2.5rem;
          flex-wrap: wrap;
        }
        .loan-trust-item {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          color: rgba(255,255,255,0.45);
          font-size: 0.88rem;
        }
        .loan-trust-item svg { color: rgba(255,255,255,0.3); }
      `}</style>
    </div>
  );
};

export default LoanTypeSelection;
