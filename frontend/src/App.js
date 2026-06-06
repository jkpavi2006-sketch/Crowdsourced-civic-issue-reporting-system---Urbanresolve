import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import LoginPage from './components/Login';
import SignUpPage from './components/SignUp';
import UserDashboard from './components/UserDashboard';
import AdminDashboard from './components/AdminDashboard';
import ReportIssue from './components/ReportIssue';
import IssueDetails from './components/IssueDetails';
import PrivateRoute from './components/PrivateRoute';
import { AuthProvider } from './context/AuthContext';

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="min-h-screen">
          <Toaster position="top-right" />
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<SignUpPage />} />
            <Route path="/" element={<Navigate to="/login" />} />
            
            {/* User Routes */}
            <Route path="/dashboard" element={
              <PrivateRoute role="user">
                <UserDashboard />
              </PrivateRoute>
            } />
            <Route path="/report-issue" element={
              <PrivateRoute role="user">
                <ReportIssue />
              </PrivateRoute>
            } />
            <Route path="/issue/:id" element={
              <PrivateRoute>
                <IssueDetails />
              </PrivateRoute>
            } />
            
            {/* Admin Routes */}
            <Route path="/admin" element={
              <PrivateRoute role="admin">
                <AdminDashboard />
              </PrivateRoute>
            } />
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;