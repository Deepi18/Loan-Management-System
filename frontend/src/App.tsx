import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import PrivateRoute from './components/PrivateRoute';
import Navbar from './components/Navbar';
import Login from './pages/Login';
import Register from './pages/Register';
import CustomerDashboard from './pages/CustomerDashboard';
import ApplyLoan from './pages/ApplyLoan';
import AdminDashboard from './pages/AdminDashboard';
import LoanTypeSelection from './pages/LoanTypeSelection';
import PersonalLoanForm from './pages/PersonalLoanForm';

const AppContent: React.FC = () => {
  const { user, isAuthenticated } = useAuth();

  return (
    <>
      <Navbar />
      <Routes>
        {/* Public Routes */}
        <Route path="/login" element={
          !isAuthenticated ? <Login /> : <Navigate to={user?.role === 'ADMIN' ? '/admin' : '/dashboard'} replace />
        } />
        <Route path="/register" element={
          !isAuthenticated ? <Register /> : <Navigate to={user?.role === 'ADMIN' ? '/admin' : '/dashboard'} replace />
        } />

        {/* Customer Protected Routes */}
        <Route element={<PrivateRoute allowedRoles={['CUSTOMER']} />}>
          <Route path="/dashboard" element={<CustomerDashboard />} />
          {/* Step 1: Pick loan type */}
          <Route path="/apply" element={<LoanTypeSelection />} />
          {/* Step 2a: Personal Loan full form */}
          <Route path="/apply/personal-loan" element={<PersonalLoanForm />} />
          {/* Step 2b: Home Loan — reuse existing ApplyLoan form */}
          <Route path="/apply/home-loan" element={<ApplyLoan />} />
        </Route>

        {/* Admin Protected Routes */}
        <Route element={<PrivateRoute allowedRoles={['ADMIN']} />}>
          <Route path="/admin" element={<AdminDashboard />} />
        </Route>

        {/* Fallback */}
        <Route path="*" element={
          isAuthenticated ? (
            <Navigate to={user?.role === 'ADMIN' ? '/admin' : '/dashboard'} replace />
          ) : (
            <Navigate to="/login" replace />
          )
        } />
      </Routes>
    </>
  );
};

const App: React.FC = () => {
  return (
    <AuthProvider>
      <Router>
        <AppContent />
      </Router>
    </AuthProvider>
  );
};

export default App;
