import { useEffect } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { ErrorBoundary } from '../components/ErrorBoundary'
import { Filters } from '../routes/Filters'
import { Inbox } from '../routes/Inbox'
import { Insights } from '../routes/Insights'
import { Profile } from '../routes/Profile'
import { Report } from '../routes/Report'
import { Resume } from '../routes/Resume'
import { boot } from '../store/store'
import { AppShell } from './AppShell'

export function App() {
  useEffect(() => {
    void boot()
  }, [])

  return (
    <ErrorBoundary>
    <BrowserRouter>
      <Routes>
        <Route element={<AppShell />}>
          <Route path="/" element={<Inbox />} />
          <Route path="/j/:id" element={<Report />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/filters" element={<Filters />} />
          <Route path="/resume" element={<Resume />} />
          <Route path="/insights" element={<Insights />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
    </ErrorBoundary>
  )
}
