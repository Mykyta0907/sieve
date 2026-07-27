import { mockServer } from './mock/server'
import type {
  AtsReport,
  CoverageState,
  Insights,
  Job,
  Profile,
  Resume,
  ResumeSource,
  SubmitAck,
} from './types'

/**
 * The only surface the UI is allowed to call.
 *
 * Today it resolves to the in-memory mock. When the Nest API exists, implement
 * `HttpApi` against these same signatures and switch `api` on the env flag —
 * no component changes.
 */
export interface SieveApi {
  listJobs(): Promise<Job[]>
  getJob(id: string): Promise<Job | undefined>
  /** Returns immediately with QUEUED acks; results arrive over the transport. */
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

export const API_BASE_URL: string | undefined = import.meta.env.VITE_API_URL

/** Keeps the UI honest about latency it will really see. */
const latency = (ms = 120) => new Promise<void>((resolve) => setTimeout(resolve, ms))

const mockApi: SieveApi = {
  async listJobs() {
    await latency()
    return mockServer.listJobs()
  },
  async getJob(id) {
    await latency(60)
    return mockServer.getJob(id)
  },
  async submit(input) {
    await latency(180)
    return mockServer.submit(input)
  },
  async retry(id) {
    await latency(80)
    mockServer.retry(id)
  },
  async setArchived(id, archived) {
    await latency(50)
    mockServer.setArchived(id, archived)
  },
  async overrideCoverage(jobId, requirementId, coverage) {
    await latency(50)
    mockServer.overrideCoverage(jobId, requirementId, coverage)
  },
  async getProfile() {
    await latency(80)
    return mockServer.getProfile()
  },
  async saveProfile(profile) {
    await latency(220)
    return mockServer.saveProfile(profile)
  },
  async getResume() {
    await latency(80)
    return mockServer.getResume()
  },
  async saveResume(text, source) {
    await latency(160)
    return mockServer.saveResume(text, source)
  },
  async runAtsCheck(jobId) {
    await latency(900)
    return mockServer.runAtsCheck(jobId)
  },
  async getInsights() {
    await latency(140)
    return mockServer.getInsights()
  },
}

export const api: SieveApi = mockApi

export const usingMockApi = API_BASE_URL === undefined
