import type {
  AtsReport,
  Blocker,
  CoverageState,
  Insights,
  Job,
  JobError,
  JobEvent,
  JobStage,
  Profile,
  Resume,
  ResumeSource,
  SubmitAck,
} from '../types'
import {
  buildAtsReport,
  buildReport,
  buildSeedJobs,
  decideVerdict,
  postingSeeds,
  scoreRequirements,
  seedProfile,
  seedResume,
  slug,
} from './data'

/**
 * In-memory stand-in for the NestJS backend.
 *
 * It behaves like the real thing on purpose: submissions are acknowledged as
 * QUEUED before any work happens, the worker moves through stages on a timer,
 * and every state change leaves through the same event channel the WebSocket
 * gateway will use. The UI cannot tell the difference, which is the point.
 */

type Listener = (event: JobEvent) => void

const STAGE_SEQUENCE: JobStage[] = ['fetching', 'extracting', 'matching']

/** Roughly what a queued LLM round trip costs, so loading states get exercised. */
const TIMING = {
  queueWait: () => 700 + Math.random() * 1400,
  stage: () => 900 + Math.random() * 1500,
}

class MockServer {
  private jobs = new Map<string, Job>()
  /** Which posting seed backs each job, so reports can be rebuilt on profile edits. */
  private seedIndex = new Map<string, number>()
  private listeners = new Set<Listener>()
  private profile: Profile = structuredClone(seedProfile)
  private resume: Resume | null = structuredClone(seedResume)
  private nextSeed = 0
  private counter = 0

  constructor() {
    const seeded = buildSeedJobs(this.profile)
    const order = [4, 0, 2, 1, 7, 3, -1, 5]
    seeded.forEach((job, i) => {
      this.jobs.set(job.posting.id, job)
      if (order[i] >= 0) this.seedIndex.set(job.posting.id, order[i])
    })
    this.nextSeed = 6
  }

  subscribe(listener: Listener): () => void {
    this.listeners.add(listener)
    return () => this.listeners.delete(listener)
  }

  private emit(event: JobEvent) {
    for (const listener of this.listeners) listener(event)
  }

  listJobs(): Job[] {
    return [...this.jobs.values()].sort(
      (a, b) =>
        new Date(b.posting.submittedAt).getTime() -
        new Date(a.posting.submittedAt).getTime(),
    )
  }

  getJob(id: string): Job | undefined {
    return this.jobs.get(id)
  }

  /**
   * Accepts one pasted blob. Multiple URLs on separate lines become a batch;
   * anything else is treated as a single pasted description.
   */
  submit(input: string): SubmitAck[] {
    const urls = extractUrls(input)
    const payloads: Array<{ url?: string; text?: string }> =
      urls.length > 0 ? urls.map((url) => ({ url })) : [{ text: input.trim() }]

    return payloads.map((payload) => {
      const seed = this.pickSeed(payload.url)
      const id = this.mintId(seed.company)

      const job: Job = {
        posting: {
          id,
          source: payload.url ? 'url' : 'text',
          url: payload.url,
          title: seed.title,
          company: seed.company,
          location: seed.location,
          workMode: seed.workMode,
          submittedAt: new Date().toISOString(),
        },
        status: 'QUEUED',
      }

      this.jobs.set(id, job)
      this.seedIndex.set(id, postingSeeds.indexOf(seed))
      this.emit({ type: 'job.queued', job })
      this.runWorker(id, payload.url)

      return { jobId: id, status: 'QUEUED' }
    })
  }

  private pickSeed(url?: string) {
    if (url) {
      const known = postingSeeds.find((s) => url.includes(slug(s.company)))
      if (known) return known
    }
    const seed = postingSeeds[this.nextSeed % postingSeeds.length]
    this.nextSeed += 1
    return seed
  }

  private mintId(company: string): string {
    this.counter += 1
    return `${slug(company)}-${this.counter}`
  }

  /** Walks a job through the stages the real worker will report. */
  private runWorker(id: string, url?: string) {
    const seedIdx = this.seedIndex.get(id)
    if (seedIdx === undefined) return
    const seed = postingSeeds[seedIdx]

    window.setTimeout(() => {
      if (!this.jobs.has(id)) return

      // Rules run before the LLM — that is the whole point of a cheap pre-filter.
      const skipRule = this.matchSkipRule(seed.blockers)
      if (skipRule) {
        this.patch(id, {
          status: 'DONE',
          report: buildReport(seed, this.profile),
          autoSkipped: { ruleId: skipRule.id, ruleLabel: skipRule.label },
        })
        this.emit({
          type: 'job.auto_skipped',
          jobId: id,
          ruleId: skipRule.id,
          ruleLabel: skipRule.label,
        })
        return
      }

      if (url && /orbital|blocked/i.test(url)) {
        const error: JobError = {
          code: 'BLOCKED',
          message: 'The site returned 403 to the fetcher.',
          retryable: false,
        }
        this.patch(id, { status: 'FAILED', error })
        this.emit({ type: 'job.failed', jobId: id, error })
        return
      }

      this.advance(id, 0, seed)
    }, TIMING.queueWait())
  }

  private advance(id: string, stageIdx: number, seed: (typeof postingSeeds)[number]) {
    if (!this.jobs.has(id)) return

    if (stageIdx >= STAGE_SEQUENCE.length) {
      const report = buildReport(seed, this.profile)
      this.patch(id, { status: 'DONE', stage: undefined, report })
      this.emit({ type: 'job.done', jobId: id, report })
      return
    }

    const stage = STAGE_SEQUENCE[stageIdx]
    this.patch(id, { status: 'PROCESSING', stage })
    this.emit({ type: 'job.stage', jobId: id, stage })

    window.setTimeout(() => this.advance(id, stageIdx + 1, seed), TIMING.stage())
  }

  private matchSkipRule(blockers: Blocker[]) {
    return this.profile.rules.find(
      (rule) =>
        rule.enabled &&
        rule.action === 'skip' &&
        blockers.some((b) => b.ruleId === rule.id),
    )
  }

  private patch(id: string, patch: Partial<Job>) {
    const job = this.jobs.get(id)
    if (job) this.jobs.set(id, { ...job, ...patch })
  }

  retry(id: string) {
    const job = this.jobs.get(id)
    if (!job) return
    this.patch(id, { status: 'QUEUED', error: undefined, stage: undefined })
    const updated = this.jobs.get(id)!
    this.emit({ type: 'job.queued', job: updated })

    // A retry uses a seed that resolves, so the happy path stays reachable in the mock.
    const seedIdx = this.seedIndex.get(id) ?? this.nextSeed % postingSeeds.length
    this.seedIndex.set(id, seedIdx)
    window.setTimeout(() => this.advance(id, 0, postingSeeds[seedIdx]), TIMING.queueWait())
  }

  setArchived(id: string, archived: boolean) {
    this.patch(id, { archived })
  }

  /** Manual correction of one requirement, with an immediate re-score. */
  overrideCoverage(jobId: string, requirementId: string, coverage: CoverageState) {
    const job = this.jobs.get(jobId)
    if (!job?.report) return

    const requirements = job.report.requirements.map((r) =>
      r.id === requirementId ? { ...r, coverage, edited: true, confidence: 'high' as const } : r,
    )
    const score = scoreRequirements(requirements)
    const report = {
      ...job.report,
      requirements,
      score,
      verdict: decideVerdict(score, requirements, job.report.blockers),
    }
    this.patch(jobId, { report })
    this.emit({ type: 'job.done', jobId, report })
  }

  getProfile(): Profile {
    return structuredClone(this.profile)
  }

  /** Editing the stack re-scores every analysed posting, exactly as the worker would. */
  saveProfile(profile: Profile): Profile {
    this.profile = structuredClone(profile)

    for (const [id, job] of this.jobs) {
      if (job.status !== 'DONE') continue
      const seedIdx = this.seedIndex.get(id)
      if (seedIdx === undefined) continue
      const report = buildReport(postingSeeds[seedIdx], this.profile)
      this.patch(id, { report })
      this.emit({ type: 'job.done', jobId: id, report })
    }

    return this.getProfile()
  }

  getResume(): Resume | null {
    return this.resume ? structuredClone(this.resume) : null
  }

  saveResume(text: string, source?: ResumeSource): Resume {
    this.resume = {
      id: this.resume?.id ?? 'resume-1',
      filename: source?.filename ?? this.resume?.filename ?? 'pasted-resume.txt',
      format: source?.format ?? 'pasted',
      text,
      updatedAt: new Date().toISOString(),
    }
    return structuredClone(this.resume)
  }

  runAtsCheck(jobId?: string): AtsReport {
    if (!this.resume) throw new Error('No resume on file')
    const report = jobId ? this.jobs.get(jobId)?.report : undefined
    return buildAtsReport(this.resume, report, jobId)
  }

  /** Aggregate across analysed postings — the only screen that reads history. */
  getInsights(): Insights {
    const analysed = [...this.jobs.values()].filter((j) => j.status === 'DONE' && j.report)

    const rows = new Map<string, { demand: number; asMust: number; covered: boolean }>()
    for (const job of analysed) {
      for (const r of job.report!.requirements) {
        const key = normaliseSkill(r.label)
        if (!key) continue
        const entry = rows.get(key) ?? { demand: 0, asMust: 0, covered: false }
        entry.demand += 1
        if (r.kind === 'must') entry.asMust += 1
        if (r.coverage !== 'missing') entry.covered = true
        rows.set(key, entry)
      }
    }

    const all = [...rows.entries()]
      .map(([skill, v]) => ({ skill, ...v }))
      .sort((a, b) => b.demand - a.demand || b.asMust - a.asMust)

    const scores = analysed.map((j) => j.report!.score).sort((a, b) => a - b)
    const medianScore = scores.length
      ? scores.length % 2
        ? scores[(scores.length - 1) / 2]
        : Math.round((scores[scores.length / 2 - 1] + scores[scores.length / 2]) / 2)
      : 0

    return {
      analysed: analysed.length,
      gaps: all.filter((r) => !r.covered).slice(0, 8),
      covered: all.filter((r) => r.covered).slice(0, 8),
      medianScore,
    }
  }
}

/**
 * Requirement labels are prose; the aggregate needs a stable key. The real
 * backend will return normalised skill tags, so this collapses to a field read.
 */
const SKILL_PATTERNS: Array<[RegExp, string]> = [
  [/\bgraphql\b/i, 'GraphQL'],
  [/\bkubernetes\b|\bk8s\b/i, 'Kubernetes'],
  [/\baws\b/i, 'AWS'],
  [/\bterraform\b/i, 'Terraform'],
  [/\bkafka\b/i, 'Kafka'],
  [/\bgo\b(?!ogle)/i, 'Go'],
  [/\bvue\b/i, 'Vue'],
  [/\bnuxt\b/i, 'Nuxt'],
  [/\bmongodb\b/i, 'MongoDB'],
  [/\bnestjs\b/i, 'NestJS'],
  [/\bplaywright\b|\bcypress\b/i, 'E2E testing'],
  [/\bbullmq\b|queue-driven/i, 'Job queues'],
  [/\breact\b/i, 'React'],
  [/\bnext\.js\b/i, 'Next.js'],
  [/\btypescript\b/i, 'TypeScript'],
  [/\bnode\.js\b/i, 'Node.js'],
  [/\bpostgres/i, 'PostgreSQL'],
  [/\bprisma\b/i, 'Prisma'],
  [/\bredis\b/i, 'Redis'],
  [/\bdocker\b/i, 'Docker'],
  [/\btailwind\b/i, 'Tailwind CSS'],
  [/\bobservability\b|grafana|prometheus/i, 'Observability'],
  [/mentoring|hiring|interviewing/i, 'Mentoring'],
  [/accessibility|wcag/i, 'Accessibility'],
]

function normaliseSkill(label: string): string | null {
  for (const [pattern, name] of SKILL_PATTERNS) {
    if (pattern.test(label)) return name
  }
  return null
}

function extractUrls(input: string): string[] {
  return input
    .split(/\s+/)
    .map((token) => token.trim())
    .filter((token) => /^https?:\/\/\S+$/i.test(token))
}

export const mockServer = new MockServer()
export { extractUrls }
