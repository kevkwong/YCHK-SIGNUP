import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'

const CAT_COLORS = {
  community: { bg: '#E1F5EE', color: '#0F6E56' },
  arts:      { bg: '#EEEDFE', color: '#3C3489' },
  finance:   { bg: '#FAEEDA', color: '#633806' },
  sports:    { bg: '#FAECE7', color: '#712B13' },
  social:    { bg: '#FBEAF0', color: '#72243E' },
  other:     { bg: '#F1EFE8', color: '#444441' },
}

const CAT_LABELS = {
  community: 'Community service', arts: 'Arts', finance: 'Finance',
  sports: 'Sports', social: 'Social', other: 'Other'
}

const AVATAR_COLORS = [
  { bg: '#E1F5EE', fg: '#0F6E56' }, { bg: '#EEEDFE', fg: '#3C3489' },
  { bg: '#FAEEDA', fg: '#633806' }, { bg: '#FBEAF0', fg: '#72243E' },
  { bg: '#E6F1FB', fg: '#0C447C' }, { bg: '#FAECE7', fg: '#712B13' },
]

function initials(name) {
  return name.trim().split(/\s+/).map(w => w[0]).join('').toUpperCase().slice(0, 2)
}

function avatarColor(name) {
  return AVATAR_COLORS[name.charCodeAt(0) % AVATAR_COLORS.length]
}

function formatDate(ts) {
  if (!ts) return ''
  const d = new Date(ts)
  return d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }) +
    ' at ' + d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
}

export default function EventDetailPage() {
  const { id } = useParams()
  const [event, setEvent] = useState(null)
  const [attendees, setAttendees] = useState([])
  const [loading, setLoading] = useState(true)
  const [nameInput, setNameInput] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [editName, setEditName] = useState('')
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    async function load() {
      setLoading(true)
      const { data: evt } = await supabase.from('events').select('*').eq('id', id).single()
      setEvent(evt)
      const { data: att } = await supabase.from('attendees').select('*').eq('event_id', id).order('created_at', { ascending: true })
      setAttendees(att || [])
      setLoading(false)
    }
    load()
  }, [id])

  const isFull = event?.attendance_limit && attendees.length >= event.attendance_limit

  async function handleSignup() {
    const name = nameInput.trim()
    if (!name || submitting || isFull) return
    setSubmitting(true)
    const { data } = await supabase.from('attendees').insert({ event_id: id, name }).select().single()
    if (data) setAttendees(prev => [...prev, data])
    setNameInput('')
    setSubmitting(false)
  }

  async function handleEditSave() {
    const name = editName.trim()
    if (!name) return
    const { data } = await supabase.from('attendees').update({ name }).eq('id', editingId).select().single()
    if (data) setAttendees(prev => prev.map(a => a.id === editingId ? data : a))
    setEditingId(null)
  }

  async function handleRemove() {
    await supabase.from('attendees').delete().eq('id', editingId)
    setAttendees(prev => prev.filter(a => a.id !== editingId))
    setEditingId(null)
  }

  function copyLink() {
    navigator.clipboard.writeText(window.location.href).catch(() => {})
    setCopied(true)
    setTimeout(() => setCopied(false), 1800)
  }

  if (loading) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--ink-lighter)' }}>
      Loading…
    </div>
  )

  if (!event) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 12 }}>
      <p style={{ color: 'var(--ink-light)' }}>Event not found.</p>
      <Link to="/" style={{ color: 'var(--accent)', textDecoration: 'underline', fontSize: 14 }}>Back to all events</Link>
    </div>
  )

  const cc = CAT_COLORS[event.category] || CAT_COLORS.other
  const pct = event.attendance_limit ? Math.min(Math.round((attendees.length / event.attendance_limit) * 100), 100) : 0
  const barColor = pct >= 100 ? '#E24B4A' : pct >= 80 ? '#EF9F27' : '#1D9E75'

  return (
    <div style={{ minHeight: '100vh' }}>
      <header style={{ borderBottom: '1px solid var(--border)', background: 'var(--white)', position: 'sticky', top: 0, zIndex: 10 }}>
        <div className="container" style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '14px 20px' }}>
          <Link to="/" style={{ display: 'flex', alignItems: 'center', color: 'var(--ink-light)', fontSize: 20 }}>←</Link>
          <span style={{ fontSize: 13, color: 'var(--ink-light)' }}>All events</span>
        </div>
      </header>

      <div className="container" style={{ paddingTop: 28, paddingBottom: 48 }}>
        <span style={{ fontSize: 12, padding: '3px 10px', borderRadius: 99, fontWeight: 500, background: cc.bg, color: cc.color, display: 'inline-block', marginBottom: 12 }}>
          {CAT_LABELS[event.category] || event.category}
        </span>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 32, fontWeight: 400, color: 'var(--ink)', marginBottom: 10, lineHeight: 1.2 }}>{event.name}</h1>
        {event.description && (
          <p style={{ fontSize: 15, color: 'var(--ink-light)', marginBottom: 16, lineHeight: 1.65, maxWidth: 560 }}>{event.description}</p>
        )}

        <div style={{ display: 'flex', gap: 20, fontSize: 14, color: 'var(--ink-light)', flexWrap: 'wrap', marginBottom: 20 }}>
          <span>📅 {formatDate(event.time)}</span>
          <span>📍 {event.place}</span>
        </div>

        {event.attendance_limit && (
          <div style={{ background: 'var(--white)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: '12px 16px', marginBottom: 20, maxWidth: 400 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 7, fontSize: 13 }}>
              <span style={{ color: 'var(--ink-light)' }}>Spots filled</span>
              <span style={{ fontWeight: 500, color: pct >= 100 ? '#A32D2D' : pct >= 80 ? '#7A4F00' : 'var(--ink)' }}>
                {attendees.length} / {event.attendance_limit}
                {pct >= 100 ? ' · Full' : pct >= 80 ? ` · ${event.attendance_limit - attendees.length} left` : ''}
              </span>
            </div>
            <div style={{ height: 6, background: 'var(--border)', borderRadius: 99, overflow: 'hidden' }}>
              <div style={{ height: '100%', width: pct + '%', background: barColor, borderRadius: 99, transition: 'width 0.3s' }} />
            </div>
          </div>
        )}

        <div style={{ background: 'var(--white)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: '10px 14px', display: 'flex', alignItems: 'center', gap: 10, marginBottom: 28, maxWidth: 500 }}>
          <span style={{ fontSize: 13, color: 'var(--ink-lighter)', flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {window.location.href}
          </span>
          <button onClick={copyLink} style={{ fontSize: 12, padding: '4px 12px', border: '1px solid var(--border-dark)', borderRadius: 6, background: 'transparent', color: 'var(--ink-light)', whiteSpace: 'nowrap', transition: 'all 0.15s' }}>
            {copied ? 'Copied!' : 'Copy link'}
          </button>
        </div>

        <div style={{ background: 'var(--white)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '20px 24px', maxWidth: 560 }}>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 400, marginBottom: 16 }}>
            Sign-up list <span style={{ fontFamily: 'var(--font-body)', fontSize: 14, fontWeight: 400, color: 'var(--ink-lighter)' }}>({attendees.length})</span>
          </h2>

          {isFull ? (
            <div style={{ padding: '12px 16px', background: '#FCEBEB', borderRadius: 'var(--radius)', fontSize: 14, color: '#A32D2D', marginBottom: 16, textAlign: 'center' }}>
              This event is full — no more spots available.
            </div>
          ) : (
            <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
              <input
                type="text"
                placeholder="Type your name and press Enter"
                value={nameInput}
                onChange={e => setNameInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleSignup()}
                disabled={submitting}
                style={{ flex: 1 }}
              />
              <button
                onClick={handleSignup}
                disabled={submitting || !nameInput.trim()}
                style={{ padding: '9px 18px', background: 'var(--accent)', color: '#fff', border: 'none', borderRadius: 'var(--radius)', fontSize: 14, fontWeight: 500, opacity: (!nameInput.trim() || submitting) ? 0.5 : 1, transition: 'opacity 0.15s', whiteSpace: 'nowrap' }}>
                {submitting ? '…' : 'Sign up'}
              </button>
            </div>
          )}

          {attendees.length === 0 ? (
            <p style={{ fontSize: 14, color: 'var(--ink-lighter)', textAlign: 'center', padding: '1rem 0' }}>No sign-ups yet — be the first!</p>
          ) : (
            <div>
              {attendees.map((att, i) => {
                const ac = avatarColor(att.name)
                return (
                  <div key={att.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '9px 0', borderBottom: i < attendees.length - 1 ? '1px solid var(--border)' : 'none' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div style={{ width: 34, height: 34, borderRadius: '50%', background: ac.bg, color: ac.fg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 500, flexShrink: 0 }}>
                        {initials(att.name)}
                      </div>
                      <span style={{ fontSize: 14, color: 'var(--ink)' }}>{att.name}</span>
                    </div>
                    <button onClick={() => { setEditingId(att.id); setEditName(att.name) }} style={{ background: 'transparent', border: 'none', color: 'var(--ink-lighter)', fontSize: 14, padding: '4px 8px', borderRadius: 6, cursor: 'pointer' }}>
                      Edit
                    </button>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>

      {editingId && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.35)', zIndex: 50, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
          <div style={{ background: 'var(--white)', borderRadius: 'var(--radius-lg)', padding: '24px', width: '100%', maxWidth: 380, boxShadow: '0 8px 32px rgba(0,0,0,0.12)' }}>
            <h3 style={{ fontSize: 16, fontWeight: 500, marginBottom: 14 }}>Edit your name</h3>
            <input
              type="text"
              value={editName}
              onChange={e => setEditName(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleEditSave()}
              style={{ marginBottom: 14 }}
              autoFocus
            />
            <div style={{ display: 'flex', gap: 8 }}>
              <button onClick={handleEditSave} style={{ padding: '8px 18px', background: 'var(--accent)', color: '#fff', border: 'none', borderRadius: 'var(--radius)', fontSize: 14, fontWeight: 500 }}>Save</button>
              <button onClick={() => setEditingId(null)} style={{ padding: '8px 14px', background: 'transparent', border: '1px solid var(--border-dark)', borderRadius: 'var(--radius)', fontSize: 14, color: 'var(--ink-light)' }}>Cancel</button>
              <button onClick={handleRemove} style={{ marginLeft: 'auto', padding: '8px 14px', background: 'transparent', border: '1px solid #F09595', borderRadius: 'var(--radius)', fontSize: 14, color: '#A32D2D' }}>Remove</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
