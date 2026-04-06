import feeData    from '../data/fee_data.json'
import cutoffData from '../data/cutoff_data.json'
import { useState, useMemo, useEffect } from 'react'

// ── helpers ──────────────────────────────────────────────────────────────
function normStr(s) {
  return (s || '').toLowerCase().replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim()
}

function matches(collegeName, query) {
  const words = normStr(query).split(' ').filter(Boolean)
  const target = normStr(collegeName)
  return words.every(w => target.includes(w))
}

// Colour scale for cutoff marks (max 200)
function markClass(val) {
  if (val === null || val === undefined) return 'na'
  if (val >= 175) return 'high'
  if (val >= 150) return 'medium'
  return 'low'
}

// ── Fee Tab ───────────────────────────────────────────────────────────────
function FeeTab({ college }) {
  const rows = feeData.filter(r => r.college === college)

  if (!rows.length) {
    return (
      <div className="no-results">
        <div className="icon">₹</div>
        <h3>No fee data found</h3>
        <p>Fee structure not available for this college.</p>
      </div>
    )
  }

  return (
    <div className="table-wrapper">
      <table className="data-table">
        <thead>
          <tr>
            <th>#</th>
            <th>Course / Programme</th>
            <th>GQ Fee (Annual)</th>
            <th>MQ Fee (Annual)</th>
            <th>Notes</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>
              <td className="row-num">{i + 1}</td>
              <td style={{ fontWeight: 600, color: 'var(--blue-accent)' }}>{r.course}</td>
              <td><span className="fee-chip">{r.gq_fee}</span></td>
              <td style={{ color: r.mq_fee === '—' ? 'var(--text-dim)' : 'var(--text)', fontWeight: r.mq_fee !== '—' ? 600 : 400 }}>
                {r.mq_fee}
              </td>
              <td style={{ color: 'var(--text-muted)', fontSize: '0.78rem' }}>{r.notes || '—'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

// ── Cutoff Tab ────────────────────────────────────────────────────────────
function CutoffTab({ college }) {
  const rows = cutoffData.filter(r => r.college === college)

  if (!rows.length) {
    return (
      <div className="no-results">
        <div className="icon">📊</div>
        <h3>No cutoff data found</h3>
        <p>TNEA 2024 cutoff not available for this college.</p>
      </div>
    )
  }

  const categories = ['OC', 'BC', 'BCM', 'MBC', 'MBCDNC', 'MBCV', 'SC', 'SCA', 'ST']

  return (
    <>
      <div className="cutoff-header">
        <div className="cutoff-info">📅 TNEA 2024 Cutoff Data</div>
        <div className="cutoff-info">Max marks: <strong>200</strong></div>
        <div className="cutoff-info">
          <span style={{ color: 'var(--accent-green)' }}>●</span> ≥175 High &nbsp;
          <span style={{ color: 'var(--accent-yellow)' }}>●</span> ≥150 Medium &nbsp;
          <span style={{ color: 'var(--accent-red)' }}>●</span> &lt;150 Low
        </div>
      </div>

      <div className="table-wrapper">
        <table className="data-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Code</th>
              <th>Branch / Programme</th>
              {categories.map(c => <th key={c}>{c}</th>)}
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={i}>
                <td className="row-num">{i + 1}</td>
                <td style={{ color: 'var(--primary)', fontWeight: 700, fontSize: '0.78rem' }}>{r.branch_code}</td>
                <td style={{ fontWeight: 600, color: 'var(--blue-accent)', fontSize: '0.82rem' }}>{r.branch}</td>
                {categories.map(c => {
                  const val = r[c]
                  return (
                    <td key={c} style={{ textAlign: 'center' }}>
                      <span className={`cutoff-mark ${markClass(val)}`}>
                        {val !== null && val !== undefined ? val : '—'}
                      </span>
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  )
}

// ── Security Components ──────────────────────────────────────────────────
function Watermark({ email }) {
  if (!email) return null
  // Create a grid of repeating email addresses
  return (
    <div className="watermark-overlay">
      {Array.from({ length: 48 }).map((_, i) => (
        <div key={i} className="watermark-text">{email}</div>
      ))}
    </div>
  )
}

// ── Main Search + Results ─────────────────────────────────────────────────
export default function SearchPage({ user, onLogout }) {
  const [query, setQuery]                 = useState('')
  const [submitted, setSubmitted]         = useState('')
  const [selectedCollege, setSelectedCollege] = useState(null)
  const [activeTab, setActiveTab]         = useState('fees')
  const [isBlurred, setIsBlurred]         = useState(false)

  // Focus tracking to prevent background screenshots
  useEffect(() => {
    const handleBlur = () => setIsBlurred(true)
    const handleFocus = () => setIsBlurred(false)
    window.addEventListener('blur', handleBlur)
    window.addEventListener('focus', handleFocus)
    return () => {
      window.removeEventListener('blur', handleBlur)
      window.removeEventListener('focus', handleFocus)
    }
  }, [])

  // All unique college names from both datasets
  const allColleges = useMemo(() => {
    const s = new Set()
    feeData.forEach(r => s.add(r.college))
    cutoffData.forEach(r => s.add(r.college))
    return Array.from(s)
  }, [])

  // Search fires ONLY on Enter / button click
  const matchedColleges = useMemo(() => {
    if (!submitted.trim()) return []
    return allColleges.filter(c => matches(c, submitted))
  }, [submitted, allColleges])

  function handleSearch() {
    if (!query.trim()) return
    setSubmitted(query.trim())
    setSelectedCollege(null)
    setActiveTab('fees')
  }

  function handleKeyDown(e) {
    if (e.key === 'Enter') handleSearch()
  }

  function selectCollege(c) {
    setSelectedCollege(c)
    setActiveTab('fees')
  }

  const feeCount    = selectedCollege ? feeData.filter(r => r.college === selectedCollege).length : 0
  const cutoffCount = selectedCollege ? cutoffData.filter(r => r.college === selectedCollege).length : 0

  return (
    <div className={`app-shell ${isBlurred ? 'is-blurred' : ''}`}>
      <Watermark email={user?.email} />

      {/* ── Header ── */}
      <header className="header">
        <div className="header-brand">
          <img
            src="/logo.png"
            alt="CollegeSera"
            className="header-logo-img"
            onError={e => {
              e.currentTarget.style.display = 'none'
              e.currentTarget.nextElementSibling.style.display = 'flex'
            }}
          />
          <div className="header-logo-fallback" style={{ display: 'none' }}>CS</div>
          <div className="header-text">
            <div className="header-title">
              <span>College</span><span style={{ color: 'var(--primary)' }}>Sera</span>
            </div>
            <div className="header-subtitle">Fee &amp; Cutoff Lookup Tool</div>
          </div>
        </div>
        <div className="header-user">
          <span className="user-badge">👤 {user?.email}</span>
          <button className="btn-logout" onClick={onLogout} id="logout-btn">Logout</button>
        </div>
      </header>

      {/* ── Main ── */}
      <main className="main-content">

        {/* Search */}
        <section className="search-section">
          <div className="search-hero">
            <h2>Find a <span>College</span></h2>
            <p>Search by college name — fees &amp; TNEA 2024 cutoffs instantly</p>
          </div>

          <label className="search-label" htmlFor="college-search">College Name</label>
          <div className="search-box">
            <input
              id="college-search"
              type="text"
              className="search-input"
              placeholder="e.g. Arjun, Anna, Karpagam…"
              value={query}
              onChange={e => setQuery(e.target.value)}
              onKeyDown={handleKeyDown}
              autoComplete="off"
              spellCheck="false"
            />
            <button
              className="search-btn"
              onClick={handleSearch}
              disabled={!query.trim()}
              id="search-btn"
            >
              🔍 Search
            </button>
          </div>
          <p className="search-hint">
            Press <kbd>Enter</kbd> or click Search — results appear only after you submit
          </p>
        </section>

        {/* ── Results ── */}
        {submitted && (
          <section className="results-section">

            {matchedColleges.length === 0 ? (
              <div className="no-results">
                <div className="icon">🔍</div>
                <h3>No colleges found for "{submitted}"</h3>
                <p>Try a different keyword or check the spelling.</p>
              </div>
            ) : (
              <>
                {/* College pills */}
                <div className="college-selector">
                  <div className="selector-label">
                    🏫 Found Colleges
                    <span style={{ fontWeight: 400, color: 'var(--text-dim)', textTransform: 'none', letterSpacing: 0 }}>
                      ({matchedColleges.length})
                    </span>
                  </div>
                  <div className="college-pills">
                    {matchedColleges.map((c, i) => (
                      <button
                        key={i}
                        className={`college-pill ${selectedCollege === c ? 'active' : ''}`}
                        onClick={() => selectCollege(c)}
                      >
                        {c}
                      </button>
                    ))}
                  </div>
                  {!selectedCollege && (
                    <div className="results-count">Click a college to view fee &amp; cutoff details</div>
                  )}
                </div>

                {/* College detail card */}
                {selectedCollege && (
                  <div className="college-card">
                    <div className="college-card-header">
                      <div className="college-icon">🏫</div>
                      <div>
                        <div className="college-name">{selectedCollege}</div>
                        <div className="college-meta">
                          {feeCount > 0
                            ? `${feeCount} course${feeCount !== 1 ? 's' : ''} with fee data`
                            : 'No fee data'}
                          &nbsp;·&nbsp;
                          {cutoffCount > 0
                            ? `${cutoffCount} branch${cutoffCount !== 1 ? 'es' : ''} with TNEA cutoff`
                            : 'No cutoff data'}
                        </div>
                      </div>
                    </div>

                    {/* Tabs */}
                    <div className="tabs">
                      <button
                        className={`tab-btn ${activeTab === 'fees' ? 'active' : ''}`}
                        onClick={() => setActiveTab('fees')}
                        id="tab-fees"
                      >
                        ₹ Fee Structure
                        {feeCount > 0 && <span className="tab-badge">{feeCount}</span>}
                      </button>
                      <button
                        className={`tab-btn ${activeTab === 'cutoff' ? 'active' : ''}`}
                        onClick={() => setActiveTab('cutoff')}
                        id="tab-cutoff"
                      >
                        📊 Cutoff Marks
                        {cutoffCount > 0 && <span className="tab-badge">{cutoffCount}</span>}
                      </button>
                    </div>

                    <div className="tab-content">
                      {activeTab === 'fees'
                        ? <FeeTab   college={selectedCollege} />
                        : <CutoffTab college={selectedCollege} />
                      }
                    </div>
                  </div>
                )}
              </>
            )}

          </section>
        )}

        {/* Welcome state before any search */}
        {!submitted && (
          <div className="state-center">
            <div className="state-icon">🎓</div>
            <div className="state-title">Ready to search</div>
            <div className="state-subtitle">
              Type any part of a college name above and press <strong>Enter</strong> to see fee structure and TNEA cutoff marks — one course per row, no combined entries.
            </div>
          </div>
        )}

      </main>
    </div>
  )
}
