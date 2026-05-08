import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'

const CATEGORIES = [
  { value: 'community', label: 'Community service' },
  { value: 'arts', label: 'Arts' },
  { value: 'finance', label: 'Finance' },
  { value: 'sports', label: 'Sports' },
  { value: 'social', label: 'Social' },
  { value: 'other', label: 'Other' },
]

export default function PostEventPage() {
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', description: '', time: '', place: '', category: 'community', attendance_limit: '' })
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  function set(field, value) {
    setForm(f => ({ ...f, [field]: value }))
  }

  async function handleSubmit() {
    if (!form.name.trim() || !form.time || !form.place.trim()) {
      setError('Please fill in event name, date & time, and location.')
      return
    }
    setError('')
    setSubmitting(true)
    const payload = {
      name: form.name.trim(),
      description: form.description.trim(),
      time: new Date(form.time).toISOString(),
      place: form.place.trim(),
      category: form.category,
      attendance_limit: form.attendance_limit ? parseInt(form.attendance_limit) : null,
    }
    const { data, error: err } = await supabase.from('events').insert(payload).select().single()
    setSubmitting(false)
    if (err) { setError('Something went wrong. Please try again.'); return }
    navigate(`/events/${data.id}`)
  }

  const fieldStyle = { width: '100%' }
  const labelStyle = { fontSize: 13, color: 'var(--ink-light)', display: 'block', marginBottom: 5 }

  return (
    <div style={{ minHeight: '100vh' }}>
      <header style={{ borderBottom: '1px solid var(--accent)', background: 'var(--accent)', position: 'sticky', top: 0, zIndex: 10 }}>
        <div className="container" style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '14px 20px' }}>
          <Link to="/" style={{ display: 'flex', alignItems: 'center', color: '#ffffff', fontSize: 20 }}>←</Link>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 400, color: '#ffffff' }}>Post a new event</h1>
        </div>
      </header>

      <div className="container" style={{ paddingTop: 28, paddingBottom: 48 }}>
        <div style={{ maxWidth: 520, display: 'flex', flexDirection: 'column', gap: 16 }}>

          <div>
            <label style={labelStyle}>Event name *</label>
            <input style={fieldStyle} type="text" placeholder="e.g. Annual Alumni Golf Day" value={form.name} onChange={e => set('name', e.target.value)} />
          </div>

          <div>
            <label style={labelStyle}>Description</label>
            <textarea style={{ ...fieldStyle, padding: '9px 13px', border: '1px solid var(--border-dark)', borderRadius: 'var(--radius)', resize: 'vertical', minHeight: 90 }} placeholder="What's this event about?" value={form.description} onChange={e => set('description', e.target.value)} />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            <div>
              <label style={labelStyle}>Date & time *</label>
              <input style={fieldStyle} type="datetime-local" value={form.time} onChange={e => set('time', e.target.value)} />
            </div>
            <div>
              <label style={labelStyle}>Location *</label>
              <input style={fieldStyle} type="text" placeholder="e.g. Detroit Golf Club" value={form.place} onChange={e => set('place', e.target.value)} />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            <div>
              <label style={labelStyle}>Category</label>
              <select style={fieldStyle} value={form.category} onChange={e => set('category', e.target.value)}>
                {CATEGORIES.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
              </select>
            </div>
            <div>
              <label style={labelStyle}>Attendance limit <span style={{ color: 'var(--ink-lighter)' }}>(optional)</span></label>
              <input style={fieldStyle} type="number" min="1" placeholder="No limit" value={form.attendance_limit} onChange={e => set('attendance_limit', e.target.value)} />
            </div>
          </div>

          {error && <p style={{ fontSize: 13, color: 'var(--danger)', background: 'var(--danger-light)', padding: '10px 14px', borderRadius: 'var(--radius)' }}>{error}</p>}

          <div style={{ display: 'flex', gap: 10, marginTop: 4 }}>
            <button onClick={handleSubmit} disabled={submitting} style={{ padding: '10px 24px', background: 'var(--accent)', color: '#fff', border: 'none', borderRadius: 'var(--radius)', fontSize: 14, fontWeight: 500, opacity: submitting ? 0.6 : 1 }}>
              {submitting ? 'Creating…' : 'Create event'}
            </button>
            <Link to="/">
              <button style={{ padding: '10px 18px', background: 'transparent', border: '1px solid var(--border-dark)', borderRadius: 'var(--radius)', fontSize: 14, color: 'var(--ink-light)' }}>
                Cancel
              </button>
            </Link>
          </div>

        </div>
      </div>
    </div>
  )
}
