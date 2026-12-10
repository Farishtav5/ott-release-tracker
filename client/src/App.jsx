import { useEffect, useMemo, useRef, useState } from 'react'
import { applyTheme, getStoredTheme, THEME_STORAGE_KEY } from './theme.js'
import { getBrowserWatchlistId, watchlistHeaders } from './watchlist.js'

const emptyForm = { title: '', imageUrl: '', releaseDate: '', genre: '', platform: '', contentType: 'Movie' }

function formatDate(value) {
  if (!value) return 'Date TBA'
  return new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric', year: 'numeric' }).format(new Date(`${value.slice(0, 10)}T12:00:00`))
}

function ReleaseArtwork({ release, index = 0 }) {
  const [failed, setFailed] = useState(false)
  useEffect(() => setFailed(false), [release.imageUrl])
  const tone = ['artwork--plum', 'artwork--blue', 'artwork--amber', 'artwork--green'][index % 4]
  return (
    <div className={`release-artwork ${tone}`}>
      {release.imageUrl && !failed ? <img src={release.imageUrl} alt={`${release.title} artwork`} onError={() => setFailed(true)} /> : <div className="artwork-fallback" aria-label="Artwork unavailable"><span className="fallback-mark">F</span><span>FRAME ORIGINAL</span></div>}
      <span className="artwork-type">{release.contentType}</span>
    </div>
  )
}

function ReleaseCard({ release, index, isSaved, isSaving, onSave }) {
  return (
    <article className="release-card">
      <ReleaseArtwork release={release} index={index} />
      <div className="card-content">
        <div className="card-meta"><span className="platform-name">{release.platform}</span><span className="release-date">{formatDate(release.releaseDate)}</span></div>
        <h3>{release.title}</h3>
        <div className="card-footer"><span>{release.genre}</span><button className="watchlist-action" type="button" disabled={isSaved || isSaving} aria-pressed={isSaved} aria-label={isSaved ? `${release.title} is in your watchlist` : `Add ${release.title} to your watchlist`} onClick={() => onSave(release)}>{isSaved ? 'Saved ✓' : isSaving ? 'Saving…' : '+ Watchlist'}</button></div>
      </div>
    </article>
  )
}

function WatchlistCard({ release, index, onRemove, removing }) {
  return (
    <article className="watchlist-card">
      <ReleaseArtwork release={release} index={index} />
      <div className="card-content">
        <div className="card-meta"><span className="platform-name">{release.platform}</span><span className="release-date">{formatDate(release.releaseDate)}</span></div>
        <h3>{release.title}</h3>
        <div className="card-footer"><span>{release.genre}</span><button className="watchlist-remove" type="button" disabled={removing} aria-label={`Remove ${release.title} from your watchlist`} onClick={() => onRemove(release)}>{removing ? 'Removing…' : 'Remove'}</button></div>
      </div>
    </article>
  )
}

function WatchlistSection({ releases, pendingReleaseIds, onRemove }) {
  const carousel = useRef(null)
  function scroll(direction) {
    carousel.current?.scrollBy({ left: direction * Math.max(carousel.current.clientWidth * 0.8, 240), behavior: 'smooth' })
  }

  if (!releases.length) return null

  return (
    <section className="watchlist-section" aria-labelledby="watchlist-heading">
      <div className="watchlist-heading">
        <div><span className="eyebrow">SAVED FOR LATER</span><h2 id="watchlist-heading">Your watchlist <span>{String(releases.length).padStart(2, '0')}</span></h2></div>
        <div className="carousel-controls"><button className="carousel-button" type="button" aria-label="Scroll watchlist left" onClick={() => scroll(-1)}>←</button><button className="carousel-button" type="button" aria-label="Scroll watchlist right" onClick={() => scroll(1)}>→</button></div>
      </div>
      <div id="watchlist-carousel" className="watchlist-carousel" ref={carousel} tabIndex="0" role="group" aria-label="Saved releases; scroll horizontally">
        {releases.map((release, index) => <WatchlistCard key={release.id} release={release} index={index} onRemove={onRemove} removing={pendingReleaseIds.has(release.id)} />)}
      </div>
    </section>
  )
}

function ReleaseForm({ initialValue, onSave, onCancel, saving }) {
  const [form, setForm] = useState(initialValue || emptyForm)
  useEffect(() => setForm(initialValue || emptyForm), [initialValue])
  function update(field, value) { setForm(current => ({ ...current, [field]: value })) }
  function submit(event) { event.preventDefault(); onSave(form) }

  return (
    <form className="release-form" onSubmit={submit}>
      <div className="form-heading"><div><span className="eyebrow">CATALOG ENTRY</span><h2>{initialValue ? 'Edit release' : 'Add a release'}</h2></div>{initialValue && <button type="button" className="text-button" onClick={onCancel}>Cancel edit</button>}</div>
      <label className="field field--wide"><span>Title</span><input value={form.title} onChange={event => update('title', event.target.value)} placeholder="e.g. The Last Horizon" maxLength="180" required /></label>
      <label className="field field--wide"><span>Artwork image URL</span><input type="url" value={form.imageUrl} onChange={event => update('imageUrl', event.target.value)} placeholder="https://…" required /></label>
      <div className="form-row">
        <label className="field"><span>Release date</span><input type="date" value={form.releaseDate} onChange={event => update('releaseDate', event.target.value)} required /></label>
        <label className="field"><span>Content type</span><select value={form.contentType} onChange={event => update('contentType', event.target.value)}><option>Movie</option><option>Series</option><option>Album</option></select></label>
      </div>
      <div className="form-row">
        <label className="field"><span>Genre</span><input value={form.genre} onChange={event => update('genre', event.target.value)} placeholder="e.g. Sci-fi" maxLength="100" required /></label>
        <label className="field"><span>Platform</span><input value={form.platform} onChange={event => update('platform', event.target.value)} placeholder="e.g. Netflix" maxLength="100" required /></label>
      </div>
      <div className="form-actions">{initialValue && <button type="button" className="button button--quiet" onClick={onCancel}>Cancel</button>}<button type="submit" className="button button--lime" disabled={saving}>{saving ? 'Saving…' : initialValue ? 'Save changes' : 'Add to calendar'}</button></div>
    </form>
  )
}

function AdminView({ catalog, onSave, onDelete, saving, notice, error }) {
  const [editing, setEditing] = useState(null)
  async function save(value) {
    const saved = await onSave(value, editing?.id)
    if (saved) setEditing(null)
  }
  return (
    <section className="admin-layout">
      <div className="admin-intro"><span className="eyebrow">CATALOG CONTROL</span><h1>Make the next<br /><span>premiere yours.</span></h1><p>Add the releases you’re looking forward to. Your updates appear in the public calendar right away.</p><div className="admin-note"><span className="note-dot" /> Admin tools are open for this first release.</div></div>
      <div className="admin-workspace">
        <ReleaseForm key={editing?.id || 'new-release'} initialValue={editing} onSave={save} onCancel={() => setEditing(null)} saving={saving} />
        {notice && <div className="notice notice--success">{notice}</div>}{error && <div className="notice notice--error">{error}</div>}
        <div className="catalog-list-heading"><div><span className="eyebrow">YOUR DATASET</span><h2>All releases <span className="count-pill">{catalog.length}</span></h2></div></div>
        {catalog.length === 0 ? <div className="catalog-empty">Your catalog is ready for its first release.</div> : <div className="catalog-list">{catalog.map(release => <div className="catalog-row" key={release.id}><div className="catalog-thumb"><img key={release.imageUrl} src={release.imageUrl} alt="" onError={event => { event.currentTarget.style.display = 'none' }} /><span>{release.title.slice(0, 1).toUpperCase()}</span></div><div className="catalog-row-main"><strong>{release.title}</strong><span>{release.platform} · {formatDate(release.releaseDate)}</span></div><button className="icon-button" type="button" aria-label={`Edit ${release.title}`} onClick={() => setEditing(release)}>✎</button><button className="icon-button icon-button--delete" type="button" aria-label={`Delete ${release.title}`} onClick={() => onDelete(release)}>×</button></div>)}</div>}
      </div>
    </section>
  )
}

export default function App() {
  const [theme, setTheme] = useState(getStoredTheme)
  const [view, setView] = useState('browse')
  const [releases, setReleases] = useState([])
  const [catalog, setCatalog] = useState([])
  const [watchlistId] = useState(getBrowserWatchlistId)
  const [watchlist, setWatchlist] = useState([])
  const [pendingReleaseIds, setPendingReleaseIds] = useState(() => new Set())
  const [filters, setFilters] = useState({ title: '', platform: '', genre: '', date: '' })
  const [loading, setLoading] = useState(true)
  const [catalogLoading, setCatalogLoading] = useState(true)
  const [watchlistLoading, setWatchlistLoading] = useState(true)
  const [watchlistError, setWatchlistError] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [refresh, setRefresh] = useState(0)

  useEffect(() => {
    applyTheme(theme)
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme)
    } catch {
      // Keep the selected theme for this session when storage is unavailable.
    }
  }, [theme])

  useEffect(() => {
    const params = new URLSearchParams()
    Object.entries(filters).forEach(([key, value]) => value && params.set(key, value))
    const controller = new AbortController()
    setLoading(true); setError('')
    fetch(`/api/releases?${params}`, { signal: controller.signal })
      .then(async response => { if (!response.ok) throw new Error('Could not load releases. Check that the API and database are running.'); return response.json() })
      .then(setReleases)
      .catch(caught => { if (caught.name !== 'AbortError') setError(caught.message) })
      .finally(() => { if (!controller.signal.aborted) setLoading(false) })
    return () => controller.abort()
  }, [filters, refresh])

  useEffect(() => {
    const controller = new AbortController()
    setCatalogLoading(true)
    fetch('/api/admin/releases', { signal: controller.signal })
      .then(async response => { if (!response.ok) throw new Error('Could not load the catalog.'); return response.json() })
      .then(setCatalog)
      .catch(caught => { if (caught.name !== 'AbortError') setError(caught.message) })
      .finally(() => { if (!controller.signal.aborted) setCatalogLoading(false) })
    return () => controller.abort()
  }, [refresh])

  useEffect(() => {
    const controller = new AbortController()
    setWatchlistLoading(true)
    setWatchlistError('')
    fetch('/api/watchlist', { headers: watchlistHeaders(), signal: controller.signal })
      .then(async response => { if (!response.ok) throw new Error('Could not load your watchlist.'); return response.json() })
      .then(setWatchlist)
      .catch(caught => { if (caught.name !== 'AbortError') setWatchlistError(caught.message) })
      .finally(() => { if (!controller.signal.aborted) setWatchlistLoading(false) })
    return () => controller.abort()
  }, [watchlistId, refresh])

  const platforms = useMemo(() => [...new Set(catalog.map(release => release.platform))].sort(), [catalog])
  const genres = useMemo(() => [...new Set(catalog.map(release => release.genre))].sort(), [catalog])
  const savedReleaseIds = useMemo(() => new Set(watchlist.map(release => release.id)), [watchlist])
  const nextRelease = releases[0]
  function updateFilter(field, value) { setFilters(current => ({ ...current, [field]: value })) }

  async function saveRelease(value, id) {
    setSaving(true); setError(''); setNotice('')
    try {
      const response = await fetch(id ? `/api/admin/releases/${id}` : '/api/admin/releases', { method: id ? 'PUT' : 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(value) })
      const result = await response.json()
      if (!response.ok) throw new Error(result.error || 'Could not save the release.')
      setNotice(id ? 'Release updated.' : 'Release added to your calendar.')
      setRefresh(current => current + 1)
      return true
    } catch (caught) { setError(caught.message); return false }
    finally { setSaving(false) }
  }

  async function deleteRelease(release) {
    if (!window.confirm(`Remove “${release.title}” from the catalog?`)) return
    setError(''); setNotice('')
    try {
      const response = await fetch(`/api/admin/releases/${release.id}`, { method: 'DELETE' })
      if (!response.ok) { const result = await response.json(); throw new Error(result.error || 'Could not remove the release.') }
      setNotice('Release removed from your calendar.')
      setRefresh(current => current + 1)
    } catch (caught) { setError(caught.message) }
  }

  async function addToWatchlist(release) {
    if (savedReleaseIds.has(release.id) || pendingReleaseIds.has(release.id)) return
    setPendingReleaseIds(current => new Set(current).add(release.id))
    setWatchlistError('')
    try {
      const response = await fetch(`/api/watchlist/${release.id}`, { method: 'POST', headers: watchlistHeaders() })
      const result = await response.json()
      if (!response.ok) throw new Error(result.error || 'Could not save this release to your watchlist.')
      setWatchlist(current => current.some(item => item.id === result.id) ? current : [...current, result])
    } catch (caught) {
      setWatchlistError(caught.message)
    } finally {
      setPendingReleaseIds(current => { const next = new Set(current); next.delete(release.id); return next })
    }
  }

  async function removeFromWatchlist(release) {
    if (pendingReleaseIds.has(release.id)) return
    setPendingReleaseIds(current => new Set(current).add(release.id))
    setWatchlistError('')
    try {
      const response = await fetch(`/api/watchlist/${release.id}`, { method: 'DELETE', headers: watchlistHeaders() })
      if (!response.ok) {
        const result = await response.json()
        throw new Error(result.error || 'Could not remove this release from your watchlist.')
      }
      setWatchlist(current => current.filter(item => item.id !== release.id))
    } catch (caught) {
      setWatchlistError(caught.message)
    } finally {
      setPendingReleaseIds(current => { const next = new Set(current); next.delete(release.id); return next })
    }
  }

  return (
    <div className="app-shell">
      <header className="site-header">
        <a className="brand" href="#top" onClick={() => setView('browse')} aria-label="Frame home"><span className="brand-mark">F</span><span>frame<span className="brand-period">.</span></span></a>
        <nav className="header-nav" aria-label="Main navigation"><button className={view === 'browse' ? 'nav-link nav-link--active' : 'nav-link'} onClick={() => setView('browse')}>Discover</button><button className={view === 'admin' ? 'nav-link nav-link--active' : 'nav-link'} onClick={() => setView('admin')}>Manage titles <span className="admin-indicator" /></button></nav>
        <div className="header-tools">
          <button
            className="theme-toggle"
            type="button"
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
            onClick={() => setTheme(current => current === 'dark' ? 'light' : 'dark')}
          >
            <span className="theme-toggle-icon" aria-hidden="true">{theme === 'dark' ? '☼' : '☾'}</span>
            <span>{theme === 'dark' ? 'Light' : 'Dark'}</span>
          </button>
          <div className="header-date"><span className="live-dot" /> RELEASE TRACKER <span className="header-year">{new Date().getFullYear()}</span></div>
        </div>
      </header>

      <main id="top">
        {view === 'admin' ? <AdminView catalog={catalog} onSave={saveRelease} onDelete={deleteRelease} saving={saving} notice={notice} error={error || (catalogLoading ? 'Loading catalog…' : '')} /> : <>
          <section className="hero-section">
            <div className="hero-copy"><span className="eyebrow"><span className="live-dot" /> YOUR CULTURE, ON THE CALENDAR</span><h1>Know what’s<br />coming <em>next.</em></h1><p>Every premiere, drop and new season. All in one place, so you’re always in the know.</p><button className="hero-link" onClick={() => document.getElementById('releases')?.scrollIntoView({ behavior: 'smooth' })}>Explore upcoming <span>↓</span></button></div>
            <div className="hero-feature"><div className="feature-orbit feature-orbit--one" /><div className="feature-orbit feature-orbit--two" /><span className="feature-kicker">UP NEXT ON YOUR RADAR</span>
              {nextRelease ? <><div className="feature-date"><span>{new Date(`${nextRelease.releaseDate.slice(0, 10)}T12:00:00`).getDate()}</span><small>{new Intl.DateTimeFormat('en', { month: 'short' }).format(new Date(`${nextRelease.releaseDate.slice(0, 10)}T12:00:00`)).toUpperCase()}</small></div><div className="feature-info"><strong>{nextRelease.title}</strong><span>{nextRelease.platform} · {nextRelease.contentType}</span></div><span className="feature-sparkle">✳</span></> : <div className="feature-empty"><span className="feature-sparkle">✳</span><strong>Your next favorite<br />is on the way.</strong><span>Add releases to start your calendar.</span></div>}
              <span className="feature-index">01 / THE NEXT DROP</span>
            </div>
          </section>

          <WatchlistSection releases={watchlist} pendingReleaseIds={pendingReleaseIds} onRemove={removeFromWatchlist} />

          <section className="release-section" id="releases">
            <div className="section-heading"><div><span className="eyebrow">THE LINEUP</span><h2>Coming to a screen <span>near you.</span></h2></div><span className="release-count"><b>{loading ? '—' : String(releases.length).padStart(2, '0')}</b> RELEASES AHEAD</span></div>
            <div className="filter-bar" aria-label="Filter releases">
              <label className="search-field"><span className="search-icon" aria-hidden="true">⌕</span><input type="search" value={filters.title} onChange={event => updateFilter('title', event.target.value)} placeholder="Find a title…" aria-label="Search by title" /></label>
              <label className="filter-select"><span className="filter-label">PLATFORM</span><select value={filters.platform} onChange={event => updateFilter('platform', event.target.value)} aria-label="Filter by platform"><option value="">All platforms</option>{platforms.map(platform => <option key={platform}>{platform}</option>)}</select></label>
              <label className="filter-select"><span className="filter-label">GENRE</span><select value={filters.genre} onChange={event => updateFilter('genre', event.target.value)} aria-label="Filter by genre"><option value="">All genres</option>{genres.map(genre => <option key={genre}>{genre}</option>)}</select></label>
              <label className="filter-select filter-date"><span className="filter-label">RELEASE DATE</span><input type="date" value={filters.date} onChange={event => updateFilter('date', event.target.value)} aria-label="Filter by release date" /></label>
              {(filters.title || filters.platform || filters.genre || filters.date) && <button className="clear-filters" onClick={() => setFilters({ title: '', platform: '', genre: '', date: '' })}>Clear</button>}
            </div>
            {error && <div className="notice notice--error page-notice">{error}</div>}{watchlistError && <div className="notice notice--error page-notice">{watchlistError}</div>}
            {loading ? <div className="loading-state"><span className="loading-spinner" /> Finding what’s next…</div> : releases.length ? <div className="release-grid">{releases.map((release, index) => <ReleaseCard key={release.id} release={release} index={index} isSaved={savedReleaseIds.has(release.id)} isSaving={pendingReleaseIds.has(release.id)} onSave={addToWatchlist} />)}</div> : <div className="empty-state"><div className="empty-glyph">✳</div><span className="eyebrow">A LITTLE QUIET… FOR NOW</span><h3>{filters.title || filters.platform || filters.genre || filters.date ? 'No matches this time.' : 'Your calendar is a blank canvas.'}</h3><p>{filters.title || filters.platform || filters.genre || filters.date ? 'Try another title, platform or date.' : 'Add your first release and let the countdown begin.'}</p>{filters.title || filters.platform || filters.genre || filters.date ? <button className="button button--quiet" onClick={() => setFilters({ title: '', platform: '', genre: '', date: '' })}>Clear filters</button> : <button className="button button--lime" onClick={() => setView('admin')}>Add a release <span>↗</span></button>}</div>}
          </section>
        </>}
      </main>

      <footer className="site-footer"><a className="brand brand--small" href="#top" onClick={() => setView('browse')}><span className="brand-mark">F</span><span>frame<span className="brand-period">.</span></span></a><span>THE GOOD STUFF, RIGHT ON TIME.</span><span>MADE FOR WHAT’S NEXT <b>✳</b></span></footer>
    </div>
  )
}
