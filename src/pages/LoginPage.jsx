import React, { useState } from 'react'
import { useAuth } from '../contexts/AuthContext'

const LoginPage = () => {
  const [loginType, setLoginType] = useState('owner')
  const [mobile, setMobile] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const { loginOwner, loginStudent } = useAuth()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      let result
      if (loginType === 'owner') {
        result = await loginOwner(mobile, password)
      } else {
        result = await loginStudent(mobile, password)
      }

      if (!result.success) {
        setError(result.error || 'Login failed')
      }
    } catch (err) {
      setError('An error occurred during login')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-container container">
      <div style={{ textAlign: 'center', marginBottom: '35px' }}>
        <h2 style={{ 
          margin: 0, 
          fontSize: '1.6rem', 
          color: 'var(--text-color)', 
          letterSpacing: '1px', 
          opacity: 0.8 
        }}>
          Library Work
        </h2>
        <h1 style={{ 
          margin: '5px 0 0 0', 
          fontSize: '3rem', 
          letterSpacing: '4px',
          background: 'linear-gradient(45deg, var(--login-border), var(--login-glow))',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          textShadow: '0 0 10px rgba(0, 188, 212, 0.5)'
        }}>
          Automate
        </h1>
      </div>

      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        marginBottom: '30px',
        borderRadius: '10px',
        padding: '5px',
        background: 'var(--input-bg)'
      }}>
        <button
          type="button"
          onClick={() => setLoginType('owner')}
          style={{
            flexGrow: 1,
            padding: '12px',
            border: 'none',
            borderRadius: '8px',
            background: loginType === 'owner' 
              ? 'linear-gradient(45deg, var(--login-border), var(--login-glow))' 
              : 'transparent',
            color: 'var(--text-color)',
            fontSize: '1rem',
            fontWeight: 700,
            cursor: 'pointer',
            transition: 'all 0.3s ease',
            boxShadow: loginType === 'owner' 
              ? '0 4px 15px rgba(76, 175, 80, 0.4)' 
              : 'none'
          }}
        >
          Owner Login
        </button>
        <button
          type="button"
          onClick={() => setLoginType('student')}
          style={{
            flexGrow: 1,
            padding: '12px',
            border: 'none',
            borderRadius: '8px',
            background: loginType === 'student' 
              ? 'linear-gradient(45deg, var(--login-border), var(--login-glow))' 
              : 'transparent',
            color: 'var(--text-color)',
            fontSize: '1rem',
            fontWeight: 700,
            cursor: 'pointer',
            transition: 'all 0.3s ease',
            boxShadow: loginType === 'student' 
              ? '0 4px 15px rgba(76, 175, 80, 0.4)' 
              : 'none'
          }}
        >
          Student Login
        </button>
      </div>

      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: '25px', position: 'relative' }}>
          <i className="fas fa-mobile-alt" style={{ 
            position: 'absolute', 
            left: '15px', 
            top: '50%', 
            transform: 'translateY(-50%)', 
            color: 'var(--glow-color)', 
            fontSize: '1.1rem' 
          }}></i>
          <input
            type="text"
            placeholder="Mobile Number"
            value={mobile}
            onChange={(e) => setMobile(e.target.value)}
            required
            style={{ paddingLeft: '45px' }}
          />
        </div>

        <div style={{ marginBottom: '25px', position: 'relative' }}>
          <i className="fas fa-lock" style={{ 
            position: 'absolute', 
            left: '15px', 
            top: '50%', 
            transform: 'translateY(-50%)', 
            color: 'var(--glow-color)', 
            fontSize: '1.1rem' 
          }}></i>
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            style={{ paddingLeft: '45px' }}
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          style={{
            width: '100%',
            padding: '15px',
            border: 'none',
            borderRadius: '10px',
            background: 'linear-gradient(45deg, var(--login-border), var(--login-glow))',
            color: 'var(--text-color)',
            fontSize: '1.2rem',
            fontWeight: 700,
            cursor: loading ? 'not-allowed' : 'pointer',
            transition: 'all 0.3s ease',
            boxShadow: '0 5px 20px rgba(0, 188, 212, 0.4)',
            opacity: loading ? 0.7 : 1
          }}
        >
          {loading ? 'LOGGING IN...' : `${loginType.toUpperCase()} LOGIN`}
        </button>

        {error && (
          <p className="error-message">{error}</p>
        )}
      </form>
    </div>
  )
}

export default LoginPage
