import { Routes, Route } from 'react-router-dom'
import EventsPage from './pages/EventsPage.jsx'
import EventDetailPage from './pages/EventDetailPage.jsx'
import PostEventPage from './pages/PostEventPage.jsx'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<EventsPage />} />
      <Route path="/events/:id" element={<EventDetailPage />} />
      <Route path="/post" element={<PostEventPage />} />
    </Routes>
  )
}
