import { t } from '../i18n'
import { ApiError, NotImplementedError } from '../lib/errors'
import { API_BASE_URL, jsonBody, requestJson, requestVoid } from './http'
import type {
  AtsReport,
  CoverageState,
  Insights,
  Job,
  Profile,
  Resume,
  ResumeDraft,
  ResumeSource,
  SubmitAck,
} from './types'

export interface SieveApi {
  listJobs(): Promise<Job[]>
  getJob(id: string): Promise<Job | undefined>
  submit(input: string): Promise<SubmitAck[]>
  retry(id: string): Promise<void>
  setArchived(id: string, archived: boolean): Promise<void>
  overrideCoverage(
    jobId: string,
    requirementId: string,
    coverage: CoverageState,
  ): Promise<void>

  getProfile(): Promise<Profile>
  saveProfile(profile: Profile): Promise<Profile>

  getResume(): Promise<Resume | null>
  saveResume(text: string, source?: ResumeSource): Promise<Resume>
  runAtsCheck(jobId?: string): Promise<AtsReport>

  getInsights(): Promise<Insights>
}

/** A job is identified by `posting.id` — there is no separate job id. */
const jobPath = (id: string) => `/jobs/${encodeURIComponent(id)}`

/**
 * `SaveResumeDto.@MaxLength` on the backend. Checked here too: a long PDF
 * extracts well past this, and the raw rejection names a DTO field rather than
 * telling the reader their resume is too long.
 */
const MAX_RESUME_CHARS = 100_000

const httpApi: SieveApi = {
  listJobs() {
    return requestJson<Job[]>('/jobs')
  },

  async getJob(id) {
    try {
      return await requestJson<Job>(jobPath(id))
    } catch (err) {
      // An unknown id is a legitimate answer here, not a failure to report.
      if (err instanceof ApiError && err.status === 404) return undefined
      throw err
    }
  },

  submit(input) {
    // Acks come back before any processing; the rest arrives over the socket.
    return requestJson<SubmitAck[]>('/jobs', { method: 'POST', ...jsonBody({ input }) })
  },

  retry(id) {
    return requestVoid(`${jobPath(id)}/retry`, { method: 'POST' })
  },

  setArchived(id, archived) {
    // Archiving emits no socket event — callers patch their own state.
    return requestVoid(jobPath(id), { method: 'PATCH', ...jsonBody({ archived }) })
  },

  overrideCoverage(jobId, requirementId, coverage) {
    // The rescored report arrives as a `job.done` event, not in this response.
    return requestVoid(
      `${jobPath(jobId)}/requirements/${encodeURIComponent(requirementId)}`,
      { method: 'PATCH', ...jsonBody({ coverage }) },
    )
  },

  getProfile() {
    return requestJson<Profile>('/profile')
  },

  saveProfile(profile) {
    // A full replace: skills and rules missing from the body are deleted.
    return requestJson<Profile>('/profile', { method: 'PUT', ...jsonBody(profile) })
  },

  async getResume() {
    try {
      return await requestJson<Resume>('/resume')
    } catch (err) {
      // "Never uploaded" is the normal first-run state, not a failure. The
      // backend says so with a 404; the route wants a null.
      if (err instanceof ApiError && err.status === 404) return null
      throw err
    }
  },

  saveResume(text, source) {
    if (text.length > MAX_RESUME_CHARS) {
      return Promise.reject(
        new Error(
          t('resume.tooLong', { count: text.length, limit: MAX_RESUME_CHARS }),
        ),
      )
    }

    // The backend takes no files: the PDF is parsed here and only its text and
    // layout signals travel. Pasted text has no file, hence the placeholder.
    const draft: ResumeDraft = {
      filename: source?.filename ?? t('resume.source.pasted'),
      format: source?.format ?? 'pasted',
      text,
      layout: source?.layout,
    }
    return requestJson<Resume>('/resume', { method: 'PUT', ...jsonBody(draft) })
  },

  runAtsCheck(jobId) {
    // A bare `{}` is a valid body — without a job there is nothing to compare
    // keywords against, and the checks array comes back one entry shorter.
    return requestJson<AtsReport>('/ats', { method: 'POST', ...jsonBody({ jobId }) })
  },

  /* Declared in the contract, still absent from the backend. */
  getInsights() {
    return Promise.reject(new NotImplementedError('GET /insights'))
  },
}

export const api: SieveApi = httpApi

export { API_BASE_URL }
