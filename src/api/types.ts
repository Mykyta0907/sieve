
export type JobStatus = 'QUEUED' | 'PROCESSING' | 'DONE' | 'FAILED'

export type JobStage = 'fetching' | 'extracting' | 'matching'

export type RequirementKind = 'must' | 'nice'

export type CoverageState = 'have' | 'partial' | 'missing'

export type Confidence = 'high' | 'medium' | 'low'

export interface Requirement {
  id: string
  label: string
  kind: RequirementKind
  coverage: CoverageState
  confidence: Confidence
  matchedSkillId?: string
  note?: string
  edited?: boolean
}

export type BlockerKind =
  | 'language'
  | 'experience'
  | 'location'
  | 'authorization'
  | 'education'
  | 'other'

export interface Blocker {
  id: string
  kind: BlockerKind
  label: string
  hard: boolean
  ruleId?: string
}

export type Seniority = 'intern' | 'junior' | 'mid' | 'senior' | 'lead' | 'principal'

export type WorkMode = 'onsite' | 'hybrid' | 'remote'

export type Verdict = 'strong' | 'worth' | 'skip'

export interface JobPosting {
  id: string
  source: 'url' | 'text'
  url?: string
  title: string
  company: string
  location?: string
  workMode?: WorkMode
  submittedAt: string
}

export interface MatchReport {
  score: number
  verdict: Verdict
  seniority: Seniority | null
  requirements: Requirement[]
  blockers: Blocker[]
  stack: string[]
  summary: string
  extractedAt: string
}

export interface JobError {
  code: 'FETCH_FAILED' | 'BLOCKED' | 'EMPTY' | 'LLM_FAILED' | 'UNKNOWN'
  message: string
  retryable: boolean
}

export interface Job {
  posting: JobPosting
  status: JobStatus
  stage?: JobStage
  report?: MatchReport
  error?: JobError
  autoSkipped?: { ruleId: string; ruleLabel: string }
  archived?: boolean
}

/* ---------------------------------- profile --------------------------------- */

export type SkillLevel = 'learning' | 'working' | 'strong' | 'expert'

export type SkillCategory =
  | 'language'
  | 'frontend'
  | 'backend'
  | 'data'
  | 'infra'
  | 'tooling'

export interface Skill {
  id: string
  name: string
  level: SkillLevel
  years: number
  category: SkillCategory
}

export type RuleAction = 'skip' | 'flag'

export interface Rule {
  id: string
  label: string
  kind: BlockerKind
  action: RuleAction
  terms: string[]
  enabled: boolean
  hits: number
}

export interface Profile {
  displayName: string
  targetTitles: string[]
  skills: Skill[]
  rules: Rule[]
}

/* ------------------------------------ ats ----------------------------------- */

export type AtsCheckState = 'pass' | 'warn' | 'fail'

export type AtsCheckId =
  | 'parseable'
  | 'sections'
  | 'dates'
  | 'contact'
  | 'formatting'
  | 'length'
  | 'keywords'

export interface AtsCheck {
  id: AtsCheckId
  state: AtsCheckState
  detail: string
  fix?: string
}

export interface KeywordHit {
  term: string
  inPosting: number
  inResume: number
  critical: boolean
}

export type ResumeFormat = 'pdf' | 'docx' | 'txt' | 'pasted'

/**
 * What the file itself showed while its text was being extracted. Plain text
 * loses the layout, and two ATS checks turn on exactly what is lost: whether a
 * PDF had a text layer at all (a scan has none) and whether it was two-column.
 * Every field is optional — pasted text has no layout to report.
 */
export interface ResumeLayout {
  hasTextLayer?: boolean
  columns?: number
  pageCount?: number
}

export interface Resume {
  id: string
  filename: string
  format: ResumeFormat
  text: string
  layout?: ResumeLayout
  updatedAt: string
}

/** Everything `PUT /resume` needs; the text is parsed client-side. */
export interface ResumeDraft {
  filename: string
  format: ResumeFormat
  text: string
  layout?: ResumeLayout
}

/** The half of a draft that only a real file can supply. */
export type ResumeSource = Omit<ResumeDraft, 'text'>

export interface AtsReport {
  score: number
  checks: AtsCheck[]
  keywords: KeywordHit[]
  jobId?: string
  checkedAt: string
}

/* --------------------------------- insights --------------------------------- */

export interface DemandRow {
  skill: string
  demand: number
  asMust: number
  covered: boolean
}

export interface Insights {
  analysed: number
  gaps: DemandRow[]
  covered: DemandRow[]
  medianScore: number
}

/* -------------------------------- transport --------------------------------- */

export type JobEvent =
  | { type: 'job.queued'; job: Job }
  | { type: 'job.stage'; jobId: string; stage: JobStage }
  | { type: 'job.done'; jobId: string; report: MatchReport }
  | { type: 'job.failed'; jobId: string; error: JobError }
  | { type: 'job.auto_skipped'; jobId: string; ruleId: string; ruleLabel: string }

export type ConnectionState = 'connecting' | 'open' | 'closed'

export interface SubmitAck {
  jobId: string
  status: Extract<JobStatus, 'QUEUED'>
}
