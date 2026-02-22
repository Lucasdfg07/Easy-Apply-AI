import { useState } from 'react'
import { useAuth } from './hooks/useAuth'
import './App.css'

export default function App() {
  const { isAuthenticated, user, login, logout, error } = useAuth()
  const [isLoginMode, setIsLoginMode] = useState(true)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [displayName, setDisplayName] = useState('')
  const [loading, setLoading] = useState(false)
  const [localError, setLocalError] = useState('')

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLocalError('')
    setLoading(true)
    try {
      await login(email, password)
    } catch (err) {
      setLocalError(err instanceof Error ? err.message : 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault()
    setLocalError('')
    setLoading(true)
    try {
      // Mock signup for now
      if (!email || !password || !displayName) {
        throw new Error('All fields are required')
      }
      // In real app would call backend
      setEmail('')
      setPassword('')
      setDisplayName('')
      setIsLoginMode(true)
      setLocalError('')
    } catch (err) {
      setLocalError(err instanceof Error ? err.message : 'Signup failed')
    } finally {
      setLoading(false)
    }
  }

  if (isAuthenticated && user) {
    return (
      <div className="app-container">
        <div className="dashboard-container">
          <div className="dashboard-header">
            <h1>✨ Simple Apply AI</h1>
            <div>
              <p>Welcome, {user.email}!</p>
              <button onClick={logout} className="logout-button">
                Logout
              </button>
            </div>
          </div>
          <div className="dashboard-content">
            <div className="card">
              <h2>🎯 Dashboard</h2>
              <p style={{ color: '#666', marginTop: '10px' }}>
                This is your dashboard. In the full app, you would see:
              </p>
              <ul style={{ marginTop: '10px', paddingLeft: '20px', color: '#666' }}>
                <li>Application statistics</li>
                <li>LinkedIn connection status</li>
                <li>Resume management</li>
                <li>Job preferences configuration</li>
                <li>Recent applications</li>
                <li>Auto-apply scheduler</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="app-container">
      <div className="auth-container">
        <h1>✨ Simple Apply AI</h1>
        <p className="subtitle">Automate your LinkedIn job applications with AI matching</p>

        {isLoginMode ? (
          <form onSubmit={handleLogin}>
            <div className="form-group">
              <label>Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="your@email.com"
                required
              />
            </div>
            <div className="form-group">
              <label>Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
              />
            </div>
            {(localError || error) && (
              <div className="error-message">{localError || error}</div>
            )}
            <button type="submit" className="submit-button" disabled={loading}>
              {loading ? 'Logging in...' : 'Log In'}
            </button>
            <p className="toggle-mode">
              Don't have an account?{' '}
              <button
                type="button"
                onClick={() => {
                  setIsLoginMode(false)
                  setLocalError('')
                  setEmail('')
                  setPassword('')
                }}
              >
                Sign up
              </button>
            </p>
          </form>
        ) : (
          <form onSubmit={handleSignup}>
            <div className="form-group">
              <label>Display Name</label>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="John Doe"
                required
              />
            </div>
            <div className="form-group">
              <label>Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="your@email.com"
                required
              />
            </div>
            <div className="form-group">
              <label>Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                minLength={8}
                required
              />
            </div>
            {(localError || error) && (
              <div className="error-message">{localError || error}</div>
            )}
            <button type="submit" className="submit-button" disabled={loading}>
              {loading ? 'Creating Account...' : 'Sign Up'}
            </button>
            <p className="toggle-mode">
              Already have an account?{' '}
              <button
                type="button"
                onClick={() => {
                  setIsLoginMode(true)
                  setLocalError('')
                  setEmail('')
                  setPassword('')
                  setDisplayName('')
                }}
              >
                Log in
              </button>
            </p>
          </form>
        )}
      </div>
    </div>
  )
}
