import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { supabase } from '../lib/supabase'

const StudentDashboard = () => {
  const navigate = useNavigate()
  const { user, logout } = useAuth()
  const [seatInfo, setSeatInfo] = useState({ seat: 'N/A', shifts: 0 })

  useEffect(() => {
    fetchSeatInfo()
  }, [])

  const fetchSeatInfo = async () => {
    try {
      const { data, error } = await supabase
        .from('seat_bookings')
        .select('seat_number, shift_number')
        .eq('mobile_number', user.mobile_number)

      if (!error && data && data.length > 0) {
        const uniqueSeats = [...new Set(data.map(b => b.seat_number))]
        setSeatInfo({
          seat: uniqueSeats[0] || 'N/A',
          shifts: data.length
        })
      }
    } catch (error) {
      console.error('Error fetching seat info:', error)
    }
  }

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <div className="container">
      <div style={{
        background: 'linear-gradient(135deg, rgba(255,255,255,0.05), rgba(255,255,255,0.02))',
        border: '1px solid rgba(255,255,255,0.1)',
        borderLeft: '4px solid var(--glow-color)',
        borderRadius: '15px',
        padding: '20px',
        textAlign: 'center',
        marginBottom: '30px',
        boxShadow: '0 10px 30px rgba(0,0,0,0.3)'
      }}>
        <div style={{ 
          color: '#aaa', 
          fontSize: '0.9rem', 
          letterSpacing: '1px', 
          textTransform: 'uppercase', 
          marginBottom: '5px' 
        }}>
          Welcome Back
        </div>
        <div style={{
          fontSize: '2rem',
          fontWeight: 900,
          background: 'linear-gradient(to right, #ffffff, #e0e0e0)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          marginBottom: '15px'
        }}>
          {user?.full_name || 'Student'}
        </div>
        <div style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '8px',
          background: 'rgba(0, 188, 212, 0.15)',
          color: '#00bcd4',
          padding: '8px 16px',
          borderRadius: '50px',
          fontSize: '0.9rem',
          fontWeight: 700,
          border: '1px solid rgba(0, 188, 212, 0.3)'
        }}>
          <i className="fas fa-chair"></i>
          <span>Seat: {seatInfo.seat} | Shifts: {seatInfo.shifts}</span>
        </div>
      </div>

      <div className="button-grid" style={{ gridTemplateColumns: '1fr', gap: '20px' }}>
        <button 
          className="dashboard-btn"
          onClick={() => navigate('/student-attendance')}
          style={{ background: 'linear-gradient(135deg, #17a2b8, #00bcd4)' }}
        >
          <i className="fas fa-camera"></i>
          Mark Attendance
        </button>

        <button 
          className="dashboard-btn"
          onClick={() => navigate('/student-payment')}
          style={{ background: 'linear-gradient(135deg, #4caf50, #28a745)' }}
        >
          <i className="fas fa-wallet"></i>
          Online Payment
        </button>

        <button 
          className="dashboard-btn"
          onClick={() => navigate('/student-history')}
          style={{ background: 'linear-gradient(135deg, #ff9800, #ffc107)' }}
        >
          <i className="fas fa-history"></i>
          Attendance History
        </button>
      </div>

      <button className="logout-btn" onClick={handleLogout}>
        LOGOUT
      </button>
    </div>
  )
}

export default StudentDashboard
