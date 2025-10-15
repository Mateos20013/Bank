import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from '@/contexts/AuthContext';
import { BankProvider } from '@/contexts/BankContext';
import { Toaster } from '@/components/ui/toaster';
import Layout from '@/components/Layout';
import LoginPage from '@/pages/LoginPage';
import RegisterPage from '@/pages/RegisterPage';
import DashboardPage from '@/pages/DashboardPage';
import TransferPage from '@/pages/TransferPage';
import TransactionsSentPage from '@/pages/TransactionsSentPage';
import TransactionsReceivedPage from '@/pages/TransactionsReceivedPage';
import PrintHistoryPage from '@/pages/PrintHistoryPage';
import ComingSoonPage from '@/pages/ComingSoonPage';

// Protected Route Component
const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? <>{children}</> : <Navigate to="/login" replace />;
};

// App Routes Component
const AppRoutes: React.FC = () => {
  const { isAuthenticated } = useAuth();

  return (
    <Routes>
      {/* Public Routes */}
      <Route 
        path="/login" 
        element={!isAuthenticated ? <LoginPage /> : <Navigate to="/dashboard" replace />} 
      />
      <Route 
        path="/register" 
        element={!isAuthenticated ? <RegisterPage /> : <Navigate to="/dashboard" replace />} 
      />
      
      {/* Protected Routes */}
      <Route path="/" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<DashboardPage />} />
        <Route path="transfer" element={<TransferPage />} />
        <Route path="transactions/sent" element={<TransactionsSentPage />} />
        <Route path="transactions/received" element={<TransactionsReceivedPage />} />
        <Route path="print-history" element={<PrintHistoryPage />} />
        <Route path="coming-soon" element={<ComingSoonPage />} />
      </Route>
      
      {/* Fallback Route */}
      <Route path="*" element={<Navigate to={isAuthenticated ? "/dashboard" : "/login"} replace />} />
    </Routes>
  );
};

function App() {
  return (
    <AuthProvider>
      <BankProvider>
        <Router>
          <div className="min-h-screen bg-slate-50">
            <AppRoutes />
            <Toaster />
          </div>
        </Router>
      </BankProvider>
    </AuthProvider>
  );
}

export default App;