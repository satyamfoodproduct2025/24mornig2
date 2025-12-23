import React from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './contexts/AuthContext'
import LoginPage from './pages/LoginPage'
import OwnerDashboard from './pages/OwnerDashboard'
import StudentDashboard from './pages/StudentDashboard'
import StudentsData from './pages/StudentsData'

// Protected Route Component
const ProtectedRoute = ({ children, allowedType }) => {
  const { user, userType } = useAuth()

  if (!user) {
    return <Navigate to="/login" replace />
  }

  if (allowedType && userType !== allowedType) {
    return <Navigate to={userType === 'owner' ? '/dashboard' : '/student-dashboard'} replace />
  }

  return children
}

// Public Route Component (redirect if logged in)
const PublicRoute = ({ children }) => {
  const { user, userType } = useAuth()

  if (user) {
    return <Navigate to={userType === 'owner' ? '/dashboard' : '/student-dashboard'} replace />
  }

  return children
}

function AppContent() {
  return (
    <Router>
      <Routes>
        {/* Public Routes */}
        <Route 
          path="/login" 
          element={
            <PublicRoute>
              <LoginPage />
            </PublicRoute>
          } 
        />

        {/* Owner Routes */}
        <Route 
          path="/dashboard" 
          element={
            <ProtectedRoute allowedType="owner">
              <OwnerDashboard />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/students" 
          element={
            <ProtectedRoute allowedType="owner">
              <StudentsData />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/wow" 
          element={
            <ProtectedRoute allowedType="owner">
              <div className="container">
                <h2>WOW - Seat Allocation</h2>
                <p>Coming soon...</p>
                <button className="back-btn" onClick={() => window.history.back()}>
                  <i className="fas fa-arrow-left"></i> Back
                </button>
              </div>
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/seat-graph" 
          element={
            <ProtectedRoute allowedType="owner">
              <div className="container">
                <h2>Seat Graph</h2>
                <p>Coming soon...</p>
                <button className="back-btn" onClick={() => window.history.back()}>
                  <i className="fas fa-arrow-left"></i> Back
                </button>
              </div>
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/pay-details" 
          element={
            <ProtectedRoute allowedType="owner">
              <div className="container">
                <h2>Payment Details</h2>
                <p>Coming soon...</p>
                <button className="back-btn" onClick={() => window.history.back()}>
                  <i className="fas fa-arrow-left"></i> Back
                </button>
              </div>
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/qr-location" 
          element={
            <ProtectedRoute allowedType="owner">
              <div className="container">
                <h2>QR & Location Settings</h2>
                <p>Coming soon...</p>
                <button className="back-btn" onClick={() => window.history.back()}>
                  <i className="fas fa-arrow-left"></i> Back
                </button>
              </div>
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/attendance" 
          element={
            <ProtectedRoute allowedType="owner">
              <div className="container">
                <h2>Attendance Log</h2>
                <p>Coming soon...</p>
                <button className="back-btn" onClick={() => window.history.back()}>
                  <i className="fas fa-arrow-left"></i> Back
                </button>
              </div>
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/make-payment" 
          element={
            <ProtectedRoute allowedType="owner">
              <div className="container">
                <h2>Make Payment</h2>
                <p>Coming soon...</p>
                <button className="back-btn" onClick={() => window.history.back()}>
                  <i className="fas fa-arrow-left"></i> Back
                </button>
              </div>
            </ProtectedRoute>
          } 
        />

        {/* Student Routes */}
        <Route 
          path="/student-dashboard" 
          element={
            <ProtectedRoute allowedType="student">
              <StudentDashboard />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/student-attendance" 
          element={
            <ProtectedRoute allowedType="student">
              <div className="container">
                <h2>Mark Attendance</h2>
                <p>Coming soon...</p>
                <button className="back-btn" onClick={() => window.history.back()}>
                  <i className="fas fa-arrow-left"></i> Back
                </button>
              </div>
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/student-payment" 
          element={
            <ProtectedRoute allowedType="student">
              <div className="container">
                <h2>Online Payment</h2>
                <p>Coming soon...</p>
                <button className="back-btn" onClick={() => window.history.back()}>
                  <i className="fas fa-arrow-left"></i> Back
                </button>
              </div>
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/student-history" 
          element={
            <ProtectedRoute allowedType="student">
              <div className="container">
                <h2>Attendance History</h2>
                <p>Coming soon...</p>
                <button className="back-btn" onClick={() => window.history.back()}>
                  <i className="fas fa-arrow-left"></i> Back
                </button>
              </div>
            </ProtectedRoute>
          } 
        />

        {/* Default Route */}
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </Router>
  )
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  )
}

export default App
