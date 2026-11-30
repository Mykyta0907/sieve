import { useEffect } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { ErrorBoundary } from '../components/ErrorBoundary'
import { SignInDialog } from '../components/widgets/sign-in-dialog'
import { Toasts } from '../components/widgets/toasts'
import { AuthCallback } from '../routes/AuthCallback'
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
    boot()
  }, [])

  return (
    <ErrorBoundary>
      <BrowserRouter>
        <Routes>
          <Route path="/auth/callback" element={<AuthCallback />} />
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
      <SignInDialog />
      <Toasts />
    </ErrorBoundary>
  )
}
