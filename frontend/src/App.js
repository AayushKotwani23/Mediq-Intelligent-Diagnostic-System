import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import SymptomIdentification from './pages/SymptomIdentification';
import HealthUpdates from './pages/HealthUpdates';
import LifeTips from './pages/LifeTips';
import Auth from './pages/Auth';
import { Toaster } from './components/ui/sonner';
import './App.css';

const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();
  
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-cyan-50 via-blue-50 to-teal-50">
        <div className="text-center">
          <div className="inline-block h-12 w-12 animate-spin rounded-full border-4 border-solid border-teal-600 border-r-transparent"></div>
          <p className="mt-4 text-teal-700 font-medium">Loading...</p>
        </div>
      </div>
    );
  }
  
  return isAuthenticated ? children : <Navigate to="/auth" replace />;
};

const AppContent = () => {
  const { isAuthenticated } = useAuth();
  
  return (
    <div className="App">
      {isAuthenticated && <Sidebar />}
      <div className={isAuthenticated ? 'main-content' : ''}>
        <Routes>
          <Route path="/auth" element={<Auth />} />
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/symptom-check"
            element={
              <ProtectedRoute>
                <SymptomIdentification />
              </ProtectedRoute>
            }
          />
          <Route
            path="/health-updates"
            element={
              <ProtectedRoute>
                <HealthUpdates />
              </ProtectedRoute>
            }
          />
          <Route
            path="/life-tips"
            element={
              <ProtectedRoute>
                <LifeTips />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
      <Toaster position="top-right" richColors />
    </div>
  );
};

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppContent />
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;