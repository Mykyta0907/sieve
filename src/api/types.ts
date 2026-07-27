/**
 * Domain types for Sieve.
 *
 * These mirror the payloads the NestJS backend will emit. Everything in the UI
 * reads from this module, never from the mock adapter directly, so swapping the
 * transport is a one-file change.
 */

/** Lifecycle of a submitted posting, as reported by the queue. */
export type JobStatus = 'QUEUED' | 'PROCESSING' | 'DONE' | 'FAILED'

/** How far the worker has got. Drives the progress copy while PROCESSING. */
export type JobStage = 'fetching' | 'extracting' | 'matching'

export type RequirementKind = 'must' | 'nice'

/** Whether the profile covers a requirement. `partial` = adjacent experience. */
export type CoverageState = 'have' | 'partial' | 'missing'

/** How sure the extraction step was. Low-confidence rows invite correction. */
export type Confidence = 'high' | 'medium' | 'low'

export interface Requirement {
  id: string
  /** Verbatim-ish requirement, normalised: "React 18+", "GraphQL federation". */
  label: string
  kind: RequirementKind
  coverage: CoverageState
  confidence: Confidence
  /** Which profile skill satisfied it, when one did. */
  matchedSkillId?: string
  /** Why the match is partial, or what exactly the posting asked for. */
  note?: string
  /** True once the user has overridden the model's call by hand. */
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
  /** "German at C1", "5+ years with Kubernetes". */
  label: string
  /** Hard blockers disqualify outright; soft ones are worth knowing. */
  hard: boolean
  /** The rule that caught it, when it came from the user's own filters. */
  ruleId?: string
}

export type Seniority = 'intern' | 'junior' | 'mid' | 'senior' | 'lead' | 'principal'

export type WorkMode = 'onsite' | 'hybrid' | 'remote'

/** The decision the whole report resolves to. */
export type Verdict = 'strong' | 'worth' | 'skip'

export interface JobPosting {
  id: string
  source: 'url' | 'text'
  url?: string
  title: string
  company: string
  location?: string
  workMode?: WorkMode
  /** ISO timestamp. */
  submittedAt: string
}

export interface MatchReport {
  /** 0–100. Weighted by requirement kind; must-haves dominate. */
  score: number
  verdict: Verdict
  seniority: Seniority | null
  requirements: Requirement[]
  blockers: Blocker[]
  /** Tech tokens the extractor found, in the posting's own words. */
  stack: string[]
  /** One-sentence justification of the verdict. */
  summary: string
  extractedAt: string
}

export interface JobError {
  code: 'FETCH_FAILED' | 'BLOCKED' | 'EMPTY' | 'LLM_FAILED' | 'UNKNOWN'
  message: string
  /** Whether re-queueing is likely to help. */
  retryable: boolean
}

export interface Job {
  posting: JobPosting
  status: JobStatus
  stage?: JobStage
  report?: MatchReport
  error?: JobError
  /** Set when a user rule rejected the posting before it reached the LLM. */
  autoSkipped?: { ruleId: string; ruleLabel: string }
  /** User dismissed it from the inbox. */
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
  /** Years of hands-on use. */
  years: number
  category: SkillCategory
}

export type RuleAction = 'skip' | 'flag'

export interface Rule {
  id: string
  /** Human-readable statement of the filter: "Requires German". */
  label: string
  kind: BlockerKind
  action: RuleAction
  /** Case-insensitive terms that trip the rule. */
  terms: string[]
  enabled: boolean
  /** How many postings it has caught, for the profile screen. */
  hits: number
}

export interface Profile {
  displayName: string
  /** Titles the user is actually applying for; sharpens the seniority read. */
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
  /** What the check found, in one sentence. */
  detail: string
  /** Concrete fix, when there is one. */
  fix?: string
}

export interface KeywordHit {
  term: string
  /** Times the term appears in the posting. */
  inPosting: number
  /** Times it appears in the resume. */
  inResume: number
  /** Only must-have keywords are worth rewriting for. */
  critical: boolean
}

export type ResumeFormat = 'pdf' | 'docx' | 'txt' | 'pasted'

export interface Resume {
  id: string
  filename: string
  format: ResumeFormat
  /** Extracted plain text — what an ATS would actually see. */
  text: string
  updatedAt: string
}

/** Filename/format only matter for an upload; a paste is always plain text. */
export interface ResumeSource {
  filename: string
  format: ResumeFormat
}

export interface AtsReport {
  /** 0–100 parse-and-match score. Separate from the job match score. */
  score: number
  checks: AtsCheck[]
  keywords: KeywordHit[]
  /** Scoped to one posting when set; generic resume hygiene when not. */
  jobId?: string
  checkedAt: string
}

/* --------------------------------- insights --------------------------------- */

export interface DemandRow {
  skill: string
  /** Postings analysed so far that asked for it. */
  demand: number
  /** Of those, how many listed it as a must-have. */
  asMust: number
  /** Whether the profile already covers it. */
  covered: boolean
}

export interface Insights {
  /** Postings the aggregate is computed over. */
  analysed: number
  gaps: DemandRow[]
  covered: DemandRow[]
  /** Median match score across analysed postings. */
  medianScore: number
}

/* -------------------------------- transport --------------------------------- */

/** Push events the WebSocket will deliver once the Nest gateway is live. */
export type JobEvent =
  | { type: 'job.queued'; job: Job }
  | { type: 'job.stage'; jobId: string; stage: JobStage }
  | { type: 'job.done'; jobId: string; report: MatchReport }
  | { type: 'job.failed'; jobId: string; error: JobError }
  | { type: 'job.auto_skipped'; jobId: string; ruleId: string; ruleLabel: string }

export type ConnectionState = 'connecting' | 'open' | 'closed'

/** What `submitJob` returns immediately, before any work has happened. */
export interface SubmitAck {
  jobId: string
  status: Extract<JobStatus, 'QUEUED'>
}
