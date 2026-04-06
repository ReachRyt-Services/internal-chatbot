import { useState } from 'react'
import { supabase } from '../supabaseClient'

export default function LoginPage() {
  const [email, setEmail]       = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading]   = useState(false)
  const [error, setError]       = useState('')

  const allowedEmails = import.meta.env.VITE_ALLOWED_EMAILS
    ? import.meta.env.VITE_ALLOWED_EMAILS.split(',').map(e => e.trim().toLowerCase())
    : []

  async function handleLogin(e) {
    e.preventDefault()
    setError('')
    const emailLower = email.trim().toLowerCase()

    if (allowedEmails.length > 0 && !allowedEmails.includes(emailLower)) {
      setError('Access denied. Your email is not authorized for this tool.')
      return
    }

    setLoading(true)
    const { error: authError } = await supabase.auth.signInWithPassword({
      email: emailLower,
      password,
    })
    if (authError) setError(authError.message)
    setLoading(false)
  }

  return (
    <div className="login-page">
      <div className="login-card">
        {/* Logo */}
        <div className="login-logo">
          <img
            src="/logo.png"
            alt="CollegeSera"
            className="login-logo-img"
            onError={e => {
              e.currentTarget.style.display = 'none'
              e.currentTarget.nextElementSibling.style.display = 'flex'
            }}
          />
          <div className="login-logo-fallback" style={{ display: 'none' }}>CS</div>
        </div>

        <p className="login-divider">Sign in to your account</p>

        <form onSubmit={handleLogin}>
          <div className="form-group">
            <label className="form-label" htmlFor="email">Email Address</label>
            <input
              id="email"
              type="email"
              className="form-input"
              placeholder="you@example.com"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
              autoFocus
            />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              className="form-input"
              placeholder="••••••••"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
            />
          </div>

          {error && <div className="error-msg">⚠ {error}</div>}

          <button type="submit" className="btn-primary" disabled={loading} id="login-btn">
            {loading
              ? <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                  <span className="spinner" /> Signing in…
                </span>
              : 'Sign In →'
            }
          </button>
        </form>

        <p className="login-footer">🔒 Restricted access — authorized telecallers only</p>
      </div>
    </div>
  )
}
