import { useSyncExternalStore } from 'react'
import { api } from '../api/client'
import {
  clearSession,
  getSession,
  getToken,
  saveSession,
  setUnauthorizedHandler,
} from '../api/session'
import { transport } from '../api/transport'
import { t } from '../i18n'
import { AuthRequiredError, errorMessage } from '../lib/errors'
import type {
  AuthSession,
  ConnectionState,
  CoverageState,
  Job,
  JobEvent,
  Profile,
  Resume,
  ResumeSource,
} from '../api/types'

export interface Toast {
  id: number
  message: string
  tone: 'neutral' | 'ok' | 'bad'
  action?: { label: string; run: () => void }
}

export interface AppState {
  session: AuthSession | null
  signInOpen: boolean
  jobs: Job[]
  jobsLoaded: boolean
  profile: Profile | null
  resume: Resume | null
  resumeLoaded: boolean
  connection: ConnectionState
  toasts: Toast[]
}

const initialSession = getSession()

// Guests have nothing to load, so their (empty) inbox counts as loaded.
let state: AppState = {
  session: initialSession,
  signInOpen: false,
  jobs: [],
  jobsLoaded: initialSession === null,
  profile: null,
  resume: null,
  resumeLoaded: false,
  connection: transport.getState(),
  toasts: [],
}

const listeners = new Set<() => void>()

function set(patch: Partial<AppState>) {
  state = { ...state, ...patch }
  for (const listener of listeners) listener()
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

const getSnapshot = () => state

export function useAppState(): AppState {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot)
}

/* --------------------------------- toasts ---------------------------------- */

let toastId = 0

export function pushToast(
  message: string,
  tone: Toast['tone'] = 'neutral',
  action?: Toast['action'],
) {
  const toast: Toast = { id: (toastId += 1), message, tone, action }
  set({ toasts: [...state.toasts, toast] })
  window.setTimeout(() => dismissToast(toast.id), action ? 7000 : 4200)
}

export function dismissToast(id: number) {
  set({ toasts: state.toasts.filter((t) => t.id !== id) })
}

/* ------------------------------- job updates -------------------------------- */

function upsertJob(job: Job) {
  const index = state.jobs.findIndex((j) => j.posting.id === job.posting.id)
  const jobs =
    index === -1
      ? [job, ...state.jobs]
      : state.jobs.map((j, i) => (i === index ? job : j))
  set({ jobs })
}

function patchJob(id: string, patch: Partial<Job>) {
  set({
    jobs: state.jobs.map((j) => (j.posting.id === id ? { ...j, ...patch } : j)),
  })
}

function applyEvent(event: JobEvent) {
  switch (event.type) {
    case 'job.queued':
      upsertJob(event.job)
      break
    case 'job.stage':
      patchJob(event.jobId, { status: 'PROCESSING', stage: event.stage })
      break
    case 'job.done':
      patchJob(event.jobId, {
        status: 'DONE',
        stage: undefined,
        report: event.report,
        error: undefined,
      })
      break
    case 'job.failed':
      patchJob(event.jobId, { status: 'FAILED', stage: undefined, error: event.error })
      break
    case 'job.auto_skipped':
      patchJob(event.jobId, {
        status: 'DONE',
        stage: undefined,
        autoSkipped: { ruleId: event.ruleId, ruleLabel: event.ruleLabel },
      })
      break
  }
}

/* ---------------------------------- boot ------------------------------------ */

let booted = false

export function boot() {
  if (booted) return
  booted = true

  transport.subscribe(applyEvent)
  transport.onStateChange((connection) => {
    set({ connection })
    // `open` means the socket is authorised; events sent before that were
    // missed, so catch up from the REST list every time.
    if (connection === 'open') void resyncJobs()
  })
  setUnauthorizedHandler((rejectedToken) => {
    // A rejection for a token we have already replaced or dropped is stale.
    if (getToken() === rejectedToken) endSession(t('auth.sessionExpired'))
  })

  if (state.session) void startWorkspace(state.session)
}

async function startWorkspace(session: AuthSession) {
  transport.start(session.accessToken)
  try {
    const [jobs, profile] = await Promise.all([api.listJobs(), api.getProfile()])
    // The user may have signed out (or in as someone else) while we waited.
    if (state.session?.accessToken !== session.accessToken) return
    set({ jobs, profile, jobsLoaded: true })
  } catch (err) {
    if (state.session?.accessToken !== session.accessToken) return
    set({ jobsLoaded: true })
    pushToast(errorMessage(err), 'bad')
  }
}

/* ---------------------------------- auth ------------------------------------ */

/*
 * Exchanges a Google ID token for our session. First sign-in doubles as
 * registration: the backend creates the account. Rethrows so the sign-in
 * dialog can show the error inline, next to the button.
 */
export async function signInWithGoogle(idToken: string) {
  const session = await api.loginWithGoogle(idToken)
  saveSession(session)
  set({ session, signInOpen: false, jobsLoaded: false })
  void startWorkspace(session)
}

export function openSignIn() {
  set({ signInOpen: true })
}

export function closeSignIn() {
  if (state.signInOpen) set({ signInOpen: false })
}

export function signOut() {
  endSession()
}

function endSession(notice?: string) {
  if (!state.session) return
  clearSession()
  transport.stop()
  set({
    session: null,
    signInOpen: false,
    jobs: [],
    jobsLoaded: true,
    profile: null,
    resume: null,
    resumeLoaded: false,
  })
  if (notice) pushToast(notice, 'neutral')
}

async function resyncJobs() {
  try {
    const jobs = await api.listJobs()
    set({ jobs })
  } catch (err) {
    if (state.session) pushToast(errorMessage(err), 'bad')
  }
}

export async function loadResume() {
  if (!state.session || state.resumeLoaded) return
  try {
    const resume = await api.getResume()
    set({ resume, resumeLoaded: true })
  } catch (err) {
    set({ resumeLoaded: true })
    pushToast(errorMessage(err), 'bad')
  }
}

/* --------------------------------- actions ---------------------------------- */

export async function submitPostings(input: string) {
  // Guests may look around freely; the account is asked for only here, when
  // there is something to analyse. The typed text stays in the composer.
  if (!state.session) {
    openSignIn()
    throw new AuthRequiredError()
  }
  try {
    const acks = await api.submit(input)
    const jobs = await api.listJobs()
    set({ jobs })
    return acks
  } catch (err) {
    pushToast(errorMessage(err), 'bad')
    throw err
  }
}

/*
 * The three below are fire-and-forget from every call site: a row button has
 * nothing to do with a failure beyond the toast already raised here. They
 * resolve rather than rethrow, so `void action()` cannot leave an unhandled
 * rejection behind. The save actions further down do rethrow — their callers
 * await them and drive a spinner off the result.
 */

export async function retryJob(id: string) {
  try {
    await api.retry(id)
    patchJob(id, { status: 'QUEUED', error: undefined })
  } catch (err) {
    pushToast(errorMessage(err), 'bad')
  }
}

export async function setJobArchived(id: string, archived: boolean) {
  try {
    await api.setArchived(id, archived)
    patchJob(id, { archived })
  } catch (err) {
    pushToast(errorMessage(err), 'bad')
  }
}

export async function overrideCoverage(
  jobId: string,
  requirementId: string,
  coverage: CoverageState,
) {
  try {
    await api.overrideCoverage(jobId, requirementId, coverage)
    // The recomputed report normally arrives as `job.done` over the socket, but
    // the socket may be down — fetch it directly so the UI never stays stale.
    const job = await api.getJob(jobId)
    if (job) upsertJob(job)
  } catch (err) {
    pushToast(errorMessage(err), 'bad')
  }
}

export async function saveProfile(profile: Profile) {
  try {
    const saved = await api.saveProfile(profile)
    const jobs = await api.listJobs()
    set({ profile: saved, jobs })
    return saved
  } catch (err) {
    pushToast(errorMessage(err), 'bad')
    throw err
  }
}

export async function saveResume(text: string, source?: ResumeSource): Promise<Resume> {
  try {
    const resume = await api.saveResume(text, source)
    set({ resume, resumeLoaded: true })
    return resume
  } catch (err) {
    pushToast(errorMessage(err), 'bad')
    throw err
  }
}

/* -------------------------------- selectors --------------------------------- */

export function selectVisibleJobs(jobs: Job[]): Job[] {
  return jobs.filter((j) => !j.archived)
}

export function selectPending(jobs: Job[]): Job[] {
  return jobs.filter((j) => j.status === 'QUEUED' || j.status === 'PROCESSING')
}

export function selectAnalysed(jobs: Job[]): Job[] {
  return jobs.filter((j) => j.status === 'DONE' && j.report && !j.archived)
}
