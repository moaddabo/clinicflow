import { Route, Routes } from 'react-router-dom'
import Landing from './pages/Landing'
import CheckIn from './pages/CheckIn'
import Track from './pages/Track'
import Dashboard from './pages/Dashboard'
import Display from './pages/Display'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/check-in" element={<CheckIn />} />
      <Route path="/track/:id" element={<Track />} />
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/display" element={<Display />} />
      <Route path="*" element={<Landing />} />
    </Routes>
  )
}
