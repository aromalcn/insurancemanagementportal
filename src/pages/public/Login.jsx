import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { supabase } from '../../lib/supabaseClient'
import { Eye, EyeOff } from 'lucide-react'
import './Auth.css'

const Login = () => {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const { data, error } = await login(email, password)
      if (error) throw error
      
      // We don't manually navigate here to avoid race conditions with AuthContext.
      // Instead, we wait for AuthContext to detect the new session and fetch the role.
      // However, to trigger the 'ProtectedRoute' logic for the home path/dashboard, 
      // we can navigate to '/' and let it sort it out.
      navigate('/')

    } catch (err) {
      setError('Failed to login: ' + err.message)
      setLoading(false)
    }
  }

  return (
    <div className="auth-container">
      {/* Left Side */}
      <div className="auth-visual">
        <div className="auth-brand-content">
          <h1>Insurance Portal</h1>
          <p>
            Manage your policies, file claims, and track status all in one place. 
            Secure, fast, and reliable insurance management.
          </p>
        </div>
      </div>

      {/* Right Side */}
      <div className="auth-form-container">
        <div className="auth-form-wrapper">
          <h2 className="auth-title">Welcome Back</h2>
          <p className="auth-subtitle">Please enter your details to sign in.</p>

          {error && <div className="error-message">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="email" className="form-label">Email Address</label>
              <input
                type="email"
                id="email"
                className="form-input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@company.com"
                required
              />
            </div>
            <div className="form-group">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <label htmlFor="password" className="form-label">Password</label>
                <a href="#" className="auth-link" style={{ fontSize: '0.875rem' }}>Forgot password?</a>
              </div>
              <div className="password-wrapper">
                <input
                  type={showPassword ? "text" : "password"}
                  id="password"
                  className="form-input"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>
            
            <button type="submit" className="auth-button" disabled={loading}>
              {loading ? 'Signing in...' : 'Sign in'}
            </button>
          </form>

          <p className="auth-footer">
            Don't have an account? <Link to="/register" className="auth-link">Create an account</Link>
          </p>
        </div>
      </div>
    </div>
  )
}

export default Login
