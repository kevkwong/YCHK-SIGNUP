import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'

const CATEGORIES = [
  { value: 'all', label: 'All events' },
  { value: 'community', label: 'Community service' },
  { value: 'arts', label: 'Arts' },
  { value: 'finance', label: 'Finance' },
  { value: 'sports', label: 'Sports' },
  { value: 'social', label: 'Social' },
  { value: 'other', label: 'Other' },
]

const CAT_COLORS = {
  community: { bg: '#E1F5EE', color: '#0F6E56' },
  arts:      { bg: '#EEEDFE', color: '#3C3489' },
  finance:   { bg: '#FAEEDA', color: '#633806' },
  sports:    { bg: '#FAECE7', color: '#712B13' },
  social:    { bg: '#FBEAF0', color: '#72243E' },
  other:     { bg: '#F1EFE8', color: '#444441' },
}

function formatDate(ts) {
  if (!ts) return ''
  const d = new Date(ts)
  return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }) +
    ' · ' + d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
}

function CapacityPill({ count, limit }) {
  if (!limit) return null
  const pct = Math.round((count / limit) * 100)
  const full = count >= limit
  const almost = !full && pct >= 80
  if (full) return <span style={{ fontSize: 12, padding: '3px 10px', borderRadius: 99, background: '#FCEBEB', color: '#A32D2D', fontWeight: 500 }}>Full</span>
  if (almost) return <span style={{ fontSize: 12, padding: '3px 10px', borderRadius: 99, background: '#FEF3DC', color: '#7A4F00', fontWeight: 500 }}>{limit - count} left</span>
  return null
}

export default function EventsPage() {
  const [events, setEvents] = useState([])
  const [counts, setCounts] = useState({})
  const [filter, setFilter] = useState('all')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      setLoading(true)
      const { data } = await supabase
        .from('events')
        .select('*')
        .order('time', { ascending: true })
      if (data) {
        setEvents(data)
        const ids = data.map(e => e.id)
        if (ids.length) {
          const { data: att } = await supabase
            .from('attendees')
            .select('event_id')
            .in('event_id', ids)
          const c = {}
          ids.forEach(id => c[id] = 0)
          att?.forEach(a => { c[a.event_id] = (c[a.event_id] || 0) + 1 })
          setCounts(c)
        }
      }
      setLoading(false)
    }
    load()
  }, [])

  const filtered = filter === 'all' ? events : events.filter(e => e.category === filter)

  return (
    <div style={{ minHeight: '100vh' }}>
      <header style={{ borderBottom: '1px solid var(--accent)', background: 'var(--accent)', position: 'sticky', top: 0, zIndex: 10 }}>
        <div className="container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 20px' }}>
          <div>
            <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 400, color: '#ffffff' }}>Yale Club of Hong Kong Events</h1>
          </div>
          <Link to="/post">
            <button style={{ padding: '8px 16px', background: '#ffffff', color: 'var(--accent)', border: 'none', borderRadius: 'var(--radius)', fontSize: 14, fontWeight: 500, display: 'flex', alignItems: 'center', gap: 6 }}>
              + Post event
            </button>
          </Link>
        </div>
      </header>

      <div className="container" style={{ paddingTop: 24 }}>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 24 }}>
          {CATEGORIES.map(cat => (
            <button key={cat.value} onClick={() => setFilter(cat.value)} style={{
              padding: '6px 14px', borderRadius: 99, fontSize: 13, border: '1px solid',
              borderColor: filter === cat.value ? 'var(--accent)' : 'var(--border-dark)',
              background: filter === cat.value ? 'var(--accent-light)' : 'transparent',
              color: filter === cat.value ? 'var(--accent)' : 'var(--ink-light)',
              fontWeight: filter === cat.value ? 500 : 400,
              cursor: 'pointer', transition: 'all 0.15s'
            }}>
              {cat.label}
            </button>
          ))}
        </div>

        {loading && (
          <div style={{ textAlign: 'center', padding: '3rem 0', color: 'var(--ink-lighter)' }}>Loading events…</div>
        )}

        {!loading && filtered.length === 0 && (
          <div style={{ textAlign: 'center', padding: '3rem 0', color: 'var(--ink-lighter)' }}>
            No events yet.{' '}
            <Link to="/post" style={{ color: 'var(--accent)', textDecoration: 'underline' }}>Post the first one!</Link>
          </div>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, paddingBottom: 40 }}>
          {filtered.map(evt => {
            const cc = CAT_COLORS[evt.category] || CAT_COLORS.other
            const count = counts[evt.id] || 0
            const pct = evt.attendance_limit ? Math.min(Math.round((count / evt.attendance_limit) * 100), 100) : 0
            const barColor = pct >= 100 ? '#E24B4A' : pct >= 80 ? '#EF9F27' : '#1D9E75'
            return (
              <Link to={`/events/${evt.id}`} key={evt.id}>
                <div style={{ background: 'var(--white)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '16px 20px', transition: 'border-color 0.15s, box-shadow 0.15s' }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--border-dark)'; e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.06)' }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.boxShadow = 'none' }}>
                  <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12, marginBottom: 8 }}>
                    <div style={{ fontSize: 16, fontWeight: 500, color: 'var(--ink)' }}>{evt.name}</div>
                    <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexShrink: 0 }}>
                      <CapacityPill count={count} limit={evt.attendance_limit} />
                      <span style={{ fontSize: 12, padding: '3px 10px', borderRadius: 99, fontWeight: 500, background: cc.bg, color: cc.color }}>
                        {CATEGORIES.find(c => c.value === evt.category)?.label || evt.category}
                      </span>
                    </div>
                  </div>
                  {evt.description && (
                    <p style={{ fontSize: 13, color: 'var(--ink-light)', marginBottom: 10, lineHeight: 1.5 }}>
                      {evt.description.length > 110 ? evt.description.slice(0, 110) + '…' : evt.description}
                    </p>
                  )}
                  <div style={{ display: 'flex', gap: 16, fontSize: 13, color: 'var(--ink-lighter)', flexWrap: 'wrap', marginBottom: evt.attendance_limit ? 8 : 0 }}>
                    <span>📅 {formatDate(evt.time)}</span>
                    <span>📍 {evt.place}</span>
                    <span>👥 {evt.attendance_limit ? `${count} / ${evt.attendance_limit}` : `${count} signed up`}</span>
                  </div>
                  {evt.attendance_limit && (
                    <div style={{ height: 5, background: 'var(--border)', borderRadius: 99, overflow: 'hidden', marginTop: 4 }}>
                      <div style={{ height: '100%', width: pct + '%', background: barColor, borderRadius: 99, transition: 'width 0.3s' }} />
                    </div>
                  )}
                </div>
              </Link>
            )
          })}
        </div>
      </div>
    </div>
  )
}
