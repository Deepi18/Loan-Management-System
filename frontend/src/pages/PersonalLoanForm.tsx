import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import {
  User, Users, Banknote, FileText, ChevronRight, ChevronLeft,
  Upload, CheckCircle, AlertCircle, ArrowLeft
} from 'lucide-react';

// ─── Types ───────────────────────────────────────────────────────────────────
interface FormData {
  // Personal
  firstName: string;
  lastName: string;
  dob: string;
  gender: string;
  mobile: string;
  email: string;
  address: string;
  // Family
  fatherName: string;
  motherName: string;
  spouseName: string;
  maritalStatus: string;
  // Loan Details
  loanAmount: string;
  // Salary
  salary: string;
  expense: string;
  emi: string;
  rent: string;
  education: string;
  salarySliip: File | null;
  // Documents
  panCard: string;
  aadhaarCard: string;
  bankDetails: File | null;
  drivingLicense: File | null;
  rationCard: File | null;
}

const STEPS = [
  { id: 1, label: 'Personal Details', icon: User },
  { id: 2, label: 'Family Details',   icon: Users },
  { id: 3, label: 'Salary Details',   icon: Banknote },
  { id: 4, label: 'Documents',        icon: FileText },
];

const initForm = (): FormData => ({
  firstName: '', lastName: '', dob: '', gender: '', mobile: '', email: '', address: '',
  fatherName: '', motherName: '', spouseName: '', maritalStatus: '', loanAmount: '',
  salary: '', expense: '', emi: '', rent: '', education: '', salarySliip: null,
  panCard: '', aadhaarCard: '', bankDetails: null, drivingLicense: null, rationCard: null,
});

// ─── FileUploadField component ────────────────────────────────────────────────
const FileUploadField: React.FC<{
  label: string;
  id: string;
  file: File | null;
  onChange: (f: File | null) => void;
  optional?: boolean;
  accept?: string;
}> = ({ label, id, file, onChange, optional, accept = '.pdf,.jpg,.jpeg,.png' }) => (
  <div className="field-group">
    <label className="field-label" htmlFor={id}>
      {label} {optional && <span className="optional-tag">Optional</span>}
    </label>
    <label className="file-upload-area" htmlFor={id}>
      <Upload size={22} className="file-upload-icon" />
      {file ? (
        <span className="file-name">{file.name}</span>
      ) : (
        <span className="file-placeholder">Click to upload or drag & drop ({accept})</span>
      )}
      <input
        id={id}
        type="file"
        accept={accept}
        style={{ display: 'none' }}
        onChange={(e) => onChange(e.target.files?.[0] ?? null)}
      />
    </label>
    {file && (
      <button type="button" className="file-clear" onClick={() => onChange(null)}>
        ✕ Remove file
      </button>
    )}
  </div>
);

// ─── Input helper ─────────────────────────────────────────────────────────────
const Field: React.FC<{
  label: string;
  id: string;
  type?: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  required?: boolean;
}> = ({ label, id, type = 'text', value, onChange, placeholder, required }) => (
  <div className="field-group">
    <label className="field-label" htmlFor={id}>{label}{required && <span className="req">*</span>}</label>
    <input
      id={id}
      type={type}
      className="field-input"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      required={required}
    />
  </div>
);

// ─── Select helper ────────────────────────────────────────────────────────────
const SelectField: React.FC<{
  label: string;
  id: string;
  value: string;
  onChange: (v: string) => void;
  options: string[];
  required?: boolean;
}> = ({ label, id, value, onChange, options, required }) => (
  <div className="field-group">
    <label className="field-label" htmlFor={id}>{label}{required && <span className="req">*</span>}</label>
    <select id={id} className="field-input field-select" value={value} onChange={(e) => onChange(e.target.value)} required={required}>
      <option value="">-- Select --</option>
      {options.map((o) => <option key={o} value={o}>{o}</option>)}
    </select>
  </div>
);

// ─── Main component ───────────────────────────────────────────────────────────
const PersonalLoanForm: React.FC = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [form, setForm] = useState<FormData>(initForm());
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const set = (key: keyof FormData) => (v: string) => setForm(f => ({ ...f, [key]: v }));
  const setFile = (key: keyof FormData) => (f: File | null) => setForm(prev => ({ ...prev, [key]: f }));

  // Basic validation per step
  const validateStep = () => {
    setError('');
    if (step === 1) {
      if (!form.firstName || !form.lastName || !form.dob || !form.gender || !form.mobile || !form.email || !form.address)
        return setError('Please fill in all required Personal Details fields.'), false;
      if (!/^\d{10}$/.test(form.mobile))
        return setError('Mobile number must be 10 digits.'), false;
    }
    if (step === 2) {
      if (!form.fatherName || !form.motherName || !form.maritalStatus)
        return setError('Please fill in all required Family Details fields.'), false;
    }
    if (step === 3) {
      if (!form.loanAmount)
        return setError('Loan Amount is required.'), false;
      if (!form.salary)
        return setError('Salary is required.'), false;
    }
    if (step === 4) {
      if (!form.panCard || !form.aadhaarCard)
        return setError('PAN Card and Aadhaar Card numbers are required.'), false;
      if (!/^[A-Z]{5}[0-9]{4}[A-Z]$/.test(form.panCard.toUpperCase()))
        return setError('Invalid PAN card format (e.g. ABCDE1234F).'), false;
      if (!/^\d{12}$/.test(form.aadhaarCard))
        return setError('Aadhaar Card must be 12 digits.'), false;
    }
    return true;
  };

  const next = () => { if (validateStep()) setStep(s => s + 1); };
  const back = () => { setError(''); setStep(s => s - 1); };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateStep()) return;
    setSubmitting(true);
    try {
      const personalDetailsJson = JSON.stringify({
        firstName: form.firstName, lastName: form.lastName,
        dob: form.dob, gender: form.gender, mobile: form.mobile,
        email: form.email, address: form.address,
        fatherName: form.fatherName, motherName: form.motherName,
        spouseName: form.spouseName, maritalStatus: form.maritalStatus,
        salary: form.salary, expense: form.expense, emi: form.emi,
        rent: form.rent, education: form.education,
        panCard: form.panCard, aadhaarCard: form.aadhaarCard,
      });

      // Submit loan application to backend
      const response = await api.post('/loans/apply', {
        loanType: 'PERSONAL',
        amount: parseFloat(form.loanAmount) || 50000,
        interestRate: 10.5,
        durationMonths: 60,
        personalDetails: personalDetailsJson,
      });

      const loanId = response.data.id;

      // Helper for uploading a file
      const uploadFile = async (file: File | null, docType: string) => {
        if (!file) return;
        const formData = new FormData();
        formData.append('file', file);
        formData.append('documentType', docType);
        await api.post(`/loans/${loanId}/upload`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
      };

      // Upload all non-null documents
      await Promise.all([
        uploadFile(form.salarySliip, 'SALARY_SLIP'),
        uploadFile(form.bankDetails, 'BANK_STATEMENT'),
        uploadFile(form.drivingLicense, 'DRIVING_LICENSE'),
        uploadFile(form.rationCard, 'RATION_CARD'),
      ]);

      setSubmitted(true);
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Submission failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="plf-bg">
        <div className="plf-success-card">
          <div className="plf-success-icon"><CheckCircle size={64} /></div>
          <h2 className="plf-success-title">Application Submitted!</h2>
          <p className="plf-success-msg">
            Your Personal Loan application has been received. Our team will review it and get back to you shortly.
          </p>
          <button className="plf-btn plf-btn--primary" onClick={() => navigate('/dashboard')}>
            Go to Dashboard
          </button>
        </div>
        <Style />
      </div>
    );
  }

  return (
    <div className="plf-bg">
      <div className="plf-wrapper">
        {/* Back button */}
        <button className="plf-back" onClick={() => navigate('/apply')}>
          <ArrowLeft size={16} /> Back to Loan Types
        </button>

        {/* Title */}
        <div className="plf-header">
          <h1 className="plf-title">Personal Loan Application</h1>
          <p className="plf-subtitle">Fill in all sections carefully — it takes about 5 minutes.</p>
        </div>

        {/* Step indicators */}
        <div className="plf-stepper">
          {STEPS.map((s) => {
            const Icon = s.icon;
            const done = step > s.id;
            const active = step === s.id;
            return (
              <div key={s.id} className={`plf-step ${active ? 'active' : ''} ${done ? 'done' : ''}`}>
                <div className="plf-step-circle">
                  {done ? <CheckCircle size={18} /> : <Icon size={18} />}
                </div>
                <span className="plf-step-label">{s.label}</span>
              </div>
            );
          })}
        </div>

        {/* Form card */}
        <div className="plf-card">
          <form onSubmit={handleSubmit}>

            {/* ── Step 1: Personal Details ─────────────────────────────── */}
            {step === 1 && (
              <section>
                <h2 className="section-title"><User size={20} /> Personal Details</h2>
                <div className="grid-2">
                  <Field label="First Name" id="firstName" value={form.firstName} onChange={set('firstName')} placeholder="John" required />
                  <Field label="Last Name"  id="lastName"  value={form.lastName}  onChange={set('lastName')}  placeholder="Doe"  required />
                  <Field label="Date of Birth" id="dob" type="date" value={form.dob} onChange={set('dob')} required />
                  <SelectField label="Gender" id="gender" value={form.gender} onChange={set('gender')} options={['Male', 'Female', 'Other']} required />
                  <Field label="Mobile Number" id="mobile" type="tel" value={form.mobile} onChange={set('mobile')} placeholder="9876543210" required />
                  <Field label="Email Address" id="email" type="email" value={form.email} onChange={set('email')} placeholder="john@example.com" required />
                </div>
                <Field label="Address" id="address" value={form.address} onChange={set('address')} placeholder="Full residential address" required />
              </section>
            )}

            {/* ── Step 2: Family Details ───────────────────────────────── */}
            {step === 2 && (
              <section>
                <h2 className="section-title"><Users size={20} /> Family Details</h2>
                <div className="grid-2">
                  <Field label="Father's Name" id="fatherName" value={form.fatherName} onChange={set('fatherName')} placeholder="Father's full name" required />
                  <Field label="Mother's Name" id="motherName" value={form.motherName} onChange={set('motherName')} placeholder="Mother's full name" required />
                  <SelectField label="Marital Status" id="maritalStatus" value={form.maritalStatus} onChange={set('maritalStatus')} options={['Single', 'Married', 'Divorced', 'Widowed']} required />
                  <Field label="Spouse Name" id="spouseName" value={form.spouseName} onChange={set('spouseName')} placeholder="Spouse's full name (if married)" />
                </div>
              </section>
            )}

            {/* ── Step 3: Salary Details ───────────────────────────────── */}
            {step === 3 && (
              <section>
                <h2 className="section-title"><Banknote size={20} /> Salary & Financial Details</h2>
                <div className="grid-2">
                  <Field label="Required Loan Amount (₹)" id="loanAmount" type="number" value={form.loanAmount} onChange={set('loanAmount')} placeholder="e.g. 500000" required />
                  <Field label="Monthly Salary (₹)" id="salary" type="number" value={form.salary} onChange={set('salary')} placeholder="e.g. 50000" required />
                  <Field label="Monthly Expenses (₹)" id="expense" type="number" value={form.expense} onChange={set('expense')} placeholder="e.g. 15000" />
                  <Field label="Existing EMI (₹)" id="emi" type="number" value={form.emi} onChange={set('emi')} placeholder="e.g. 5000" />
                  <Field label="Monthly Rent (₹)" id="rent" type="number" value={form.rent} onChange={set('rent')} placeholder="e.g. 8000" />
                  <Field label="Education Loan Amount (₹)" id="education" type="number" value={form.education} onChange={set('education')} placeholder="e.g. 0" />
                </div>
                <FileUploadField
                  label="Upload Salary Slip"
                  id="salarySliip"
                  file={form.salarySliip}
                  onChange={setFile('salarySliip')}
                  accept=".pdf,.jpg,.jpeg,.png"
                />
              </section>
            )}

            {/* ── Step 4: Documents ────────────────────────────────────── */}
            {step === 4 && (
              <section>
                <h2 className="section-title"><FileText size={20} /> Other Details & Documents</h2>
                <div className="grid-2">
                  <Field label="PAN Card Number" id="panCard" value={form.panCard} onChange={(v) => set('panCard')(v.toUpperCase())} placeholder="ABCDE1234F" required />
                  <Field label="Aadhaar Card Number" id="aadhaarCard" type="text" value={form.aadhaarCard} onChange={set('aadhaarCard')} placeholder="12-digit Aadhaar number" required />
                </div>
                <div className="grid-2">
                  <FileUploadField label="Bank Details / Passbook" id="bankDetails" file={form.bankDetails} onChange={setFile('bankDetails')} />
                  <FileUploadField label="Driving License" id="drivingLicense" file={form.drivingLicense} onChange={setFile('drivingLicense')} />
                </div>
                <FileUploadField label="Ration Card" id="rationCard" file={form.rationCard} onChange={setFile('rationCard')} optional />
              </section>
            )}

            {/* Error message */}
            {error && (
              <div className="plf-error">
                <AlertCircle size={16} /> {error}
              </div>
            )}

            {/* Navigation buttons */}
            <div className="plf-nav">
              {step > 1 && (
                <button type="button" className="plf-btn plf-btn--ghost" onClick={back}>
                  <ChevronLeft size={18} /> Previous
                </button>
              )}
              {step < 4 ? (
                <button type="button" className="plf-btn plf-btn--primary" onClick={next}>
                  Next <ChevronRight size={18} />
                </button>
              ) : (
                <button type="submit" className="plf-btn plf-btn--submit" disabled={submitting}>
                  {submitting ? 'Submitting…' : <><CheckCircle size={18} /> Submit Application</>}
                </button>
              )}
            </div>
          </form>
        </div>
      </div>
      <Style />
    </div>
  );
};

// ─── Styles ───────────────────────────────────────────────────────────────────
const Style: React.FC = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');

    .plf-bg {
      min-height: 100vh;
      background: linear-gradient(135deg, #0f0c29, #302b63, #24243e);
      padding: 2rem 1rem 4rem;
      font-family: 'Inter', sans-serif;
    }
    .plf-wrapper { max-width: 780px; margin: 0 auto; }
    .plf-back {
      display: inline-flex; align-items: center; gap: 0.4rem;
      color: rgba(255,255,255,0.5);
      background: none; border: none; cursor: pointer;
      font-size: 0.9rem; margin-bottom: 1.5rem;
      transition: color 0.2s;
    }
    .plf-back:hover { color: #a78bfa; }
    .plf-header { text-align: center; margin-bottom: 2rem; }
    .plf-title {
      font-size: 2.2rem; font-weight: 800; color: #fff;
      letter-spacing: -0.5px; margin-bottom: 0.5rem;
    }
    .plf-subtitle { color: rgba(255,255,255,0.5); font-size: 1rem; }

    /* Stepper */
    .plf-stepper {
      display: flex; justify-content: space-between; align-items: center;
      margin-bottom: 2rem; position: relative;
    }
    .plf-stepper::before {
      content: '';
      position: absolute; top: 20px; left: 10%; right: 10%; height: 2px;
      background: rgba(255,255,255,0.1); z-index: 0;
    }
    .plf-step {
      display: flex; flex-direction: column; align-items: center; gap: 0.4rem;
      z-index: 1; flex: 1;
    }
    .plf-step-circle {
      width: 42px; height: 42px; border-radius: 50%;
      display: flex; align-items: center; justify-content: center;
      background: rgba(255,255,255,0.08);
      border: 2px solid rgba(255,255,255,0.2);
      color: rgba(255,255,255,0.4);
      transition: all 0.3s;
    }
    .plf-step.active .plf-step-circle {
      background: linear-gradient(135deg, #667eea, #764ba2);
      border-color: #667eea; color: #fff;
      box-shadow: 0 0 20px rgba(102,126,234,0.5);
    }
    .plf-step.done .plf-step-circle {
      background: linear-gradient(135deg, #43e97b, #38f9d7);
      border-color: #43e97b; color: #fff;
    }
    .plf-step-label {
      font-size: 0.72rem; font-weight: 600; letter-spacing: 0.3px;
      color: rgba(255,255,255,0.35); text-align: center;
      text-transform: uppercase;
    }
    .plf-step.active .plf-step-label { color: #a78bfa; }
    .plf-step.done .plf-step-label  { color: #6ee7b7; }

    /* Card */
    .plf-card {
      background: rgba(255,255,255,0.05);
      border: 1px solid rgba(255,255,255,0.1);
      border-radius: 20px; padding: 2.5rem;
      backdrop-filter: blur(12px);
    }

    /* Section title */
    .section-title {
      display: flex; align-items: center; gap: 0.6rem;
      font-size: 1.2rem; font-weight: 700; color: #a78bfa;
      margin-bottom: 1.75rem; padding-bottom: 0.75rem;
      border-bottom: 1px solid rgba(167,139,250,0.2);
    }

    /* Grid */
    .grid-2 {
      display: grid; grid-template-columns: 1fr 1fr; gap: 1.25rem;
      margin-bottom: 1.25rem;
    }
    @media (max-width: 580px) { .grid-2 { grid-template-columns: 1fr; } }

    /* Field */
    .field-group { display: flex; flex-direction: column; gap: 0.4rem; margin-bottom: 1.25rem; }
    .field-label {
      font-size: 0.85rem; font-weight: 600;
      color: rgba(255,255,255,0.7); display: flex; align-items: center; gap: 0.3rem;
    }
    .req { color: #f87171; }
    .optional-tag {
      font-size: 0.7rem; font-weight: 500;
      background: rgba(255,255,255,0.08); color: rgba(255,255,255,0.4);
      padding: 2px 8px; border-radius: 20px;
    }
    .field-input {
      background: rgba(255,255,255,0.07);
      border: 1px solid rgba(255,255,255,0.15);
      border-radius: 10px; padding: 0.7rem 1rem;
      color: #fff; font-size: 0.95rem; font-family: inherit;
      transition: border-color 0.2s, box-shadow 0.2s;
      outline: none;
    }
    .field-input:focus {
      border-color: #667eea;
      box-shadow: 0 0 0 3px rgba(102,126,234,0.15);
    }
    .field-input::placeholder { color: rgba(255,255,255,0.25); }
    .field-select option { background: #302b63; color: #fff; }

    /* File upload */
    .file-upload-area {
      display: flex; flex-direction: column; align-items: center;
      justify-content: center; gap: 0.5rem;
      border: 2px dashed rgba(255,255,255,0.2);
      border-radius: 12px; padding: 1.5rem 1rem;
      cursor: pointer; transition: all 0.2s;
      background: rgba(255,255,255,0.03);
    }
    .file-upload-area:hover {
      border-color: #667eea;
      background: rgba(102,126,234,0.06);
    }
    .file-upload-icon { color: rgba(255,255,255,0.3); }
    .file-name { color: #a78bfa; font-size: 0.9rem; font-weight: 500; word-break: break-all; text-align: center; }
    .file-placeholder { color: rgba(255,255,255,0.35); font-size: 0.85rem; text-align: center; }
    .file-clear {
      background: none; border: none;
      color: rgba(248,113,113,0.7); font-size: 0.8rem;
      cursor: pointer; text-align: left; padding: 0;
    }
    .file-clear:hover { color: #f87171; }

    /* Error */
    .plf-error {
      display: flex; align-items: center; gap: 0.5rem;
      background: rgba(248,113,113,0.1);
      border: 1px solid rgba(248,113,113,0.3);
      color: #f87171; border-radius: 10px;
      padding: 0.75rem 1rem; font-size: 0.9rem;
      margin-bottom: 1.5rem;
    }

    /* Nav buttons */
    .plf-nav {
      display: flex; justify-content: space-between; align-items: center;
      margin-top: 2rem;
    }
    .plf-btn {
      display: inline-flex; align-items: center; gap: 0.4rem;
      padding: 0.75rem 1.5rem; border-radius: 10px;
      font-size: 0.95rem; font-weight: 600; cursor: pointer;
      border: none; transition: all 0.2s; font-family: inherit;
    }
    .plf-btn--ghost {
      background: rgba(255,255,255,0.07);
      color: rgba(255,255,255,0.7);
      border: 1px solid rgba(255,255,255,0.15);
    }
    .plf-btn--ghost:hover { background: rgba(255,255,255,0.12); }
    .plf-btn--primary {
      background: linear-gradient(135deg, #667eea, #764ba2);
      color: #fff;
      box-shadow: 0 4px 15px rgba(102,126,234,0.35);
      margin-left: auto;
    }
    .plf-btn--primary:hover { transform: translateY(-1px); box-shadow: 0 8px 20px rgba(102,126,234,0.5); }
    .plf-btn--submit {
      background: linear-gradient(135deg, #43e97b, #38f9d7);
      color: #0f0c29;
      box-shadow: 0 4px 15px rgba(67,233,123,0.35);
      margin-left: auto;
    }
    .plf-btn--submit:hover { transform: translateY(-1px); box-shadow: 0 8px 20px rgba(67,233,123,0.5); }
    .plf-btn:disabled { opacity: 0.6; cursor: not-allowed; transform: none !important; }

    /* Success card */
    .plf-success-card {
      max-width: 500px; margin: 10vh auto 0;
      background: rgba(255,255,255,0.06);
      border: 1px solid rgba(255,255,255,0.12);
      border-radius: 24px; padding: 3rem 2.5rem;
      text-align: center; backdrop-filter: blur(12px);
    }
    .plf-success-icon { color: #43e97b; margin-bottom: 1.5rem; display: flex; justify-content: center; }
    .plf-success-title { font-size: 1.8rem; font-weight: 800; color: #fff; margin-bottom: 1rem; }
    .plf-success-msg { color: rgba(255,255,255,0.55); line-height: 1.7; margin-bottom: 2rem; }
  `}</style>
);

export default PersonalLoanForm;
