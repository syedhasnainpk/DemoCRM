import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { AppLayout } from './components/layout/AppLayout'
import { Home } from './pages/Home'
import { Tasks } from './pages/Tasks'
import { Dashboard } from './pages/Dashboard'
import { TimeTracking } from './pages/TimeTracking'
import { Automations } from './pages/Automations'
import { Settings } from './pages/Settings'
import { Docs } from './pages/Docs'
import { Goals } from './pages/Goals'
import { Notifications } from './pages/Notifications'
import { CustomFields } from './pages/CustomFields'
import { Templates } from './pages/Templates'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/tasks" element={<Tasks />} />
          <Route path="/dashboards" element={<Dashboard />} />
          <Route path="/time-tracking" element={<TimeTracking />} />
          <Route path="/automations" element={<Automations />} />
          <Route path="/goals" element={<Goals />} />
          <Route path="/docs" element={<Docs />} />
          <Route path="/notifications" element={<Notifications />} />
          <Route path="/custom-fields" element={<CustomFields />} />
          <Route path="/templates" element={<Templates />} />
          <Route path="/settings" element={<Settings />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
