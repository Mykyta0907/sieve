import type {
  AtsCheck,
  AtsReport,
  Blocker,
  CoverageState,
  Job,
  JobPosting,
  KeywordHit,
  MatchReport,
  Profile,
  Requirement,
  Resume,
  Seniority,
  Skill,
  Verdict,
} from '../types'

/**
 * Seed data for the mock backend.
 *
 * Coverage is *computed* from the profile rather than hardcoded, so editing the
 * stack on /profile genuinely re-scores every report — the same thing the real
 * worker will do.
 */

const skill = (
  id: string,
  name: string,
  level: Skill['level'],
  years: number,
  category: Skill['category'],
): Skill => ({ id, name, level, years, category })

export const seedProfile: Profile = {
  displayName: 'Mykyta',
  targetTitles: ['Full-stack Engineer', 'Frontend Engineer', 'Node Backend Engineer'],
  skills: [
    skill('ts', 'TypeScript', 'expert', 5, 'language'),
    skill('js', 'JavaScript', 'expert', 6, 'language'),
    skill('react', 'React', 'expert', 5, 'frontend'),
    skill('next', 'Next.js', 'strong', 3, 'frontend'),
    skill('tailwind', 'Tailwind CSS', 'strong', 3, 'frontend'),
    skill('node', 'Node.js', 'strong', 4, 'backend'),
    skill('fastify', 'Fastify', 'strong', 2, 'backend'),
    skill('nest', 'NestJS', 'learning', 0, 'backend'),
    skill('rest', 'REST API design', 'strong', 5, 'backend'),
    skill('postgres', 'PostgreSQL', 'strong', 4, 'data'),
    skill('redis', 'Redis', 'working', 2, 'data'),
    skill('prisma', 'Prisma', 'strong', 3, 'data'),
    skill('docker', 'Docker', 'working', 3, 'infra'),
    skill('ci', 'GitHub Actions', 'working', 3, 'infra'),
    skill('jest', 'Jest / Vitest', 'working', 4, 'tooling'),
    skill('git', 'Git', 'expert', 6, 'tooling'),
  ],
  rules: [
    {
      id: 'r-de',
      label: 'Requires German',
      kind: 'language',
      action: 'skip',
      terms: ['german', 'deutsch', 'c1 german', 'b2 german'],
      enabled: true,
      hits: 3,
    },
    {
      id: 'r-onsite',
      label: 'Onsite outside Ukraine',
      kind: 'location',
      action: 'skip',
      terms: ['on-site only', 'relocation required', 'onsite in'],
      enabled: true,
      hits: 1,
    },
    {
      id: 'r-lead',
      label: '7+ years demanded',
      kind: 'experience',
      action: 'flag',
      terms: ['7+ years', '8+ years', '10+ years'],
      enabled: true,
      hits: 2,
    },
    {
      id: 'r-clearance',
      label: 'EU work authorization required',
      kind: 'authorization',
      action: 'flag',
      terms: ['eu work permit', 'right to work in the eu', 'valid eu visa'],
      enabled: false,
      hits: 0,
    },
  ],
}

/** A requirement before coverage is resolved against a profile. */
interface RequirementSeed {
  label: string
  kind: Requirement['kind']
  /** Profile skill ids that would satisfy it. Empty = nothing in the profile can. */
  needs: string[]
  confidence?: Requirement['confidence']
  note?: string
}

interface PostingSeed {
  title: string
  company: string
  location: string
  workMode: JobPosting['workMode']
  url: string
  seniority: Seniority
  stack: string[]
  summary: string
  requirements: RequirementSeed[]
  blockers: Blocker[]
}

const req = (
  label: string,
  kind: Requirement['kind'],
  needs: string[],
  extra: Partial<RequirementSeed> = {},
): RequirementSeed => ({ label, kind, needs, ...extra })

export const postingSeeds: PostingSeed[] = [
  {
    title: 'Senior Full-stack Engineer',
    company: 'Loopwork',
    location: 'Remote · EU timezones',
    workMode: 'remote',
    url: 'https://loopwork.io/careers/senior-fullstack-engineer',
    seniority: 'senior',
    stack: ['TypeScript', 'React', 'Node.js', 'PostgreSQL', 'Redis', 'AWS'],
    summary:
      'Core stack lines up almost exactly; AWS is the only must-have you cannot claim.',
    requirements: [
      req('5+ years with TypeScript in production', 'must', ['ts']),
      req('React with hooks and modern data fetching', 'must', ['react']),
      req('Node.js services at scale', 'must', ['node']),
      req('PostgreSQL schema design and query tuning', 'must', ['postgres']),
      req('AWS (ECS, S3, CloudWatch)', 'must', [], {
        note: 'Named three specific services, so this is not a nice-to-have in disguise.',
      }),
      req('Redis for caching and rate limiting', 'nice', ['redis']),
      req('Prisma or a comparable ORM', 'nice', ['prisma']),
      req('Experience mentoring juniors', 'nice', [], { confidence: 'low' }),
    ],
    blockers: [],
  },
  {
    title: 'Frontend Engineer (React)',
    company: 'Northgate Health',
    location: 'Berlin · Hybrid',
    workMode: 'hybrid',
    url: 'https://northgate.health/jobs/frontend-engineer-react',
    seniority: 'mid',
    stack: ['React', 'TypeScript', 'Next.js', 'Tailwind CSS', 'GraphQL'],
    summary: 'Technically a clean match, but German at C1 rules it out on paper.',
    requirements: [
      req('React and TypeScript', 'must', ['react', 'ts']),
      req('Next.js App Router', 'must', ['next']),
      req('GraphQL clients (Apollo or urql)', 'must', []),
      req('Tailwind CSS', 'nice', ['tailwind']),
      req('Accessibility to WCAG 2.1 AA', 'nice', [], { confidence: 'medium' }),
      req('Design-system maintenance', 'nice', [], { confidence: 'low' }),
    ],
    blockers: [
      { id: 'b-de', kind: 'language', label: 'German at C1', hard: true, ruleId: 'r-de' },
      {
        id: 'b-hybrid',
        kind: 'location',
        label: 'Three days a week in the Berlin office',
        hard: true,
      },
    ],
  },
  {
    title: 'Node.js Backend Engineer',
    company: 'Tessel',
    location: 'Remote · Worldwide',
    workMode: 'remote',
    url: 'https://tessel.dev/careers/node-backend',
    seniority: 'mid',
    stack: ['Node.js', 'NestJS', 'PostgreSQL', 'Redis', 'BullMQ', 'Docker'],
    summary: 'Queue-and-worker work you have actually done; NestJS is the one soft spot.',
    requirements: [
      req('Node.js with TypeScript', 'must', ['node', 'ts']),
      req('NestJS in production', 'must', ['nest'], {
        note: 'You are mid-learning here — a partial claim, not a full one.',
      }),
      req('Queue-driven background jobs (BullMQ or similar)', 'must', ['redis'], {
        note: 'Redis experience covers the substrate but not BullMQ specifically.',
      }),
      req('PostgreSQL', 'must', ['postgres']),
      req('Docker and containerised deploys', 'nice', ['docker']),
      req('Prisma', 'nice', ['prisma']),
      req('WebSocket gateways', 'nice', ['node']),
    ],
    blockers: [],
  },
  {
    title: 'Platform Engineer',
    company: 'Braid Systems',
    location: 'Remote · US hours',
    workMode: 'remote',
    url: 'https://braid.systems/jobs/platform-engineer',
    seniority: 'senior',
    stack: ['Go', 'Kubernetes', 'Terraform', 'AWS', 'Kafka'],
    summary: 'A different job wearing a familiar word. Four of five must-haves are missing.',
    requirements: [
      req('Go in production', 'must', []),
      req('Kubernetes operations', 'must', []),
      req('Terraform / infrastructure as code', 'must', []),
      req('Kafka or comparable streaming', 'must', []),
      req('CI pipelines', 'must', ['ci']),
      req('Observability tooling (Grafana, Prometheus)', 'nice', []),
    ],
    blockers: [
      {
        id: 'b-hours',
        kind: 'location',
        label: 'Overlap with US Pacific hours until 8pm',
        hard: false,
      },
    ],
  },
  {
    title: 'Product Engineer',
    company: 'Fernpost',
    location: 'Remote · Europe',
    workMode: 'remote',
    url: 'https://fernpost.com/careers/product-engineer',
    seniority: 'mid',
    stack: ['Next.js', 'TypeScript', 'PostgreSQL', 'Prisma', 'Vercel'],
    summary: 'The closest thing to your exact stack in this batch.',
    requirements: [
      req('Next.js and React', 'must', ['next', 'react']),
      req('TypeScript end to end', 'must', ['ts']),
      req('PostgreSQL with Prisma', 'must', ['postgres', 'prisma']),
      req('Shipping features solo, from spec to deploy', 'must', ['node']),
      req('Tailwind CSS', 'nice', ['tailwind']),
      req('Vitest or Jest', 'nice', ['jest']),
      req('Some design sense', 'nice', [], { confidence: 'low' }),
    ],
    blockers: [],
  },
  {
    title: 'Staff Software Engineer',
    company: 'Halden Group',
    location: 'Remote · EU',
    workMode: 'remote',
    url: 'https://halden.group/careers/staff-engineer',
    seniority: 'principal',
    stack: ['TypeScript', 'React', 'Node.js', 'Kubernetes', 'AWS'],
    summary: 'Stack fits, seniority band does not — they want eight years and an architect.',
    requirements: [
      req('8+ years of professional engineering', 'must', []),
      req('TypeScript across frontend and backend', 'must', ['ts']),
      req('React at scale', 'must', ['react']),
      req('Owning architecture for a product area', 'must', [], { confidence: 'medium' }),
      req('AWS and Kubernetes', 'must', ['docker'], {
        note: 'Docker is adjacent to the container half, nothing covers the AWS half.',
      }),
      req('Hiring and interviewing', 'nice', []),
    ],
    blockers: [
      {
        id: 'b-years',
        kind: 'experience',
        label: '8+ years demanded',
        hard: false,
        ruleId: 'r-lead',
      },
    ],
  },
  {
    title: 'Full-stack Developer (Vue)',
    company: 'Kestrel Labs',
    location: 'Remote · CET',
    workMode: 'remote',
    url: 'https://kestrel-labs.eu/jobs/fullstack-vue',
    seniority: 'mid',
    stack: ['Vue 3', 'Nuxt', 'Node.js', 'MongoDB'],
    summary: 'Backend half is yours; the frontend half is a framework you have never shipped.',
    requirements: [
      req('Vue 3 Composition API', 'must', []),
      req('Nuxt', 'must', []),
      req('Node.js APIs', 'must', ['node']),
      req('MongoDB', 'must', [], { confidence: 'medium' }),
      req('TypeScript', 'nice', ['ts']),
      req('Docker', 'nice', ['docker']),
    ],
    blockers: [],
  },
  {
    title: 'Senior Frontend Engineer',
    company: 'Arclight',
    location: 'Remote · Global',
    workMode: 'remote',
    url: 'https://arclight.app/careers/senior-frontend',
    seniority: 'senior',
    stack: ['React', 'TypeScript', 'GraphQL', 'Vite', 'Playwright'],
    summary: 'Strong on the core; GraphQL is the single must-have gap.',
    requirements: [
      req('React with TypeScript, 4+ years', 'must', ['react', 'ts']),
      req('GraphQL schema and client work', 'must', []),
      req('Testing with Playwright or Cypress', 'must', ['jest'], {
        note: 'Unit testing covers part of it; no end-to-end suite on record.',
      }),
      req('Performance profiling in the browser', 'nice', ['react'], {
        confidence: 'medium',
      }),
      req('Design-system contribution', 'nice', ['tailwind']),
      req('Vite build tooling', 'nice', ['jest'], { confidence: 'low' }),
    ],
    blockers: [],
  },
]

/* --------------------------------- scoring --------------------------------- */

const WEIGHT: Record<Requirement['kind'], number> = { must: 3, nice: 1 }
const COVERAGE_VALUE: Record<CoverageState, number> = { have: 1, partial: 0.5, missing: 0 }

function resolveCoverage(
  seed: RequirementSeed,
  profile: Profile,
): { coverage: CoverageState; matchedSkillId?: string } {
  if (seed.needs.length === 0) return { coverage: 'missing' }

  const matches = seed.needs.map((id) => profile.skills.find((s) => s.id === id))
  const found = matches.filter((s): s is Skill => Boolean(s))

  if (found.length === 0) return { coverage: 'missing' }

  const weakest = found.reduce((acc, s) =>
    LEVEL_RANK[s.level] < LEVEL_RANK[acc.level] ? s : acc,
  )

  // A partially-satisfied compound requirement, or a skill still being learned,
  // is honest `partial` rather than a claim the user cannot defend.
  const complete = found.length === seed.needs.length
  if (!complete || weakest.level === 'learning') {
    return { coverage: 'partial', matchedSkillId: weakest.id }
  }
  if (weakest.level === 'working' && seed.kind === 'must') {
    return { coverage: 'partial', matchedSkillId: weakest.id }
  }
  return { coverage: 'have', matchedSkillId: weakest.id }
}

const LEVEL_RANK: Record<Skill['level'], number> = {
  learning: 0,
  working: 1,
  strong: 2,
  expert: 3,
}

export function scoreRequirements(requirements: Requirement[]): number {
  const total = requirements.reduce((sum, r) => sum + WEIGHT[r.kind], 0)
  if (total === 0) return 0
  const earned = requirements.reduce(
    (sum, r) => sum + WEIGHT[r.kind] * COVERAGE_VALUE[r.coverage],
    0,
  )
  return Math.round((earned / total) * 100)
}

export function decideVerdict(
  score: number,
  requirements: Requirement[],
  blockers: Blocker[],
): Verdict {
  if (blockers.some((b) => b.hard)) return 'skip'
  const missingMust = requirements.filter(
    (r) => r.kind === 'must' && r.coverage === 'missing',
  ).length
  if (missingMust === 0 && score >= 78) return 'strong'
  if (missingMust <= 1 && score >= 55) return 'worth'
  return 'skip'
}

/** Rebuild a report against the current profile. Used on seed and on profile edits. */
export function buildReport(seed: PostingSeed, profile: Profile): MatchReport {
  const requirements: Requirement[] = seed.requirements.map((r, i) => {
    const { coverage, matchedSkillId } = resolveCoverage(r, profile)
    return {
      id: `${slug(seed.company)}-r${i}`,
      label: r.label,
      kind: r.kind,
      coverage,
      confidence: r.confidence ?? 'high',
      matchedSkillId,
      note: r.note,
    }
  })

  const score = scoreRequirements(requirements)
  return {
    score,
    verdict: decideVerdict(score, requirements, seed.blockers),
    seniority: seed.seniority,
    requirements,
    blockers: seed.blockers,
    stack: seed.stack,
    summary: seed.summary,
    extractedAt: new Date().toISOString(),
  }
}

export function slug(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

/* ----------------------------------- jobs ----------------------------------- */

const minutesAgo = (n: number) => new Date(Date.now() - n * 60_000).toISOString()

/** The inbox as it looks on a returning visit: mostly settled, one still in flight. */
export function buildSeedJobs(profile: Profile): Job[] {
  const pick = (i: number) => postingSeeds[i]

  const analysed = (i: number, ageMinutes: number): Job => {
    const seed = pick(i)
    return {
      posting: {
        id: slug(seed.company),
        source: 'url',
        url: seed.url,
        title: seed.title,
        company: seed.company,
        location: seed.location,
        workMode: seed.workMode,
        submittedAt: minutesAgo(ageMinutes),
      },
      status: 'DONE',
      report: buildReport(seed, profile),
    }
  }

  const northgate = analysed(1, 96)

  return [
    analysed(4, 12),
    analysed(0, 34),
    analysed(2, 51),
    {
      ...northgate,
      status: 'DONE',
      autoSkipped: { ruleId: 'r-de', ruleLabel: seedProfile.rules[0].label },
    },
    analysed(7, 140),
    analysed(3, 190),
    {
      posting: {
        id: 'orbital-tech',
        source: 'url',
        url: 'https://orbital.tech/careers/senior-engineer',
        title: 'Senior Engineer',
        company: 'Orbital',
        location: 'Unknown',
        submittedAt: minutesAgo(220),
      },
      status: 'FAILED',
      error: {
        code: 'BLOCKED',
        message: 'The site returned 403 to the fetcher.',
        retryable: false,
      },
    },
    analysed(5, 320),
  ]
}

/* ---------------------------------- resume ---------------------------------- */

export const seedResume: Resume = {
  id: 'resume-1',
  filename: 'mykyta-berezniak-cv.pdf',
  format: 'pdf',
  updatedAt: new Date(Date.now() - 6 * 864e5).toISOString(),
  text: [
    'MYKYTA BEREZNIAK — Full-stack Engineer',
    'nikita060942@gmail.com · github.com/mykyta · Kyiv, Ukraine (remote)',
    '',
    'EXPERIENCE',
    'Full-stack Engineer, Freelance — 2022 to present',
    'Built and shipped React and Next.js products with Node.js APIs on PostgreSQL.',
    'Designed a Fastify service layer with Prisma, Redis caching and queue-backed jobs.',
    '',
    'Frontend Developer, Studio — 2020 to 2022',
    'Owned the component library and the migration from JavaScript to TypeScript.',
    '',
    'SKILLS',
    'TypeScript, JavaScript, React, Next.js, Node.js, Fastify, PostgreSQL, Prisma,',
    'Redis, Docker, Tailwind CSS, Vitest, Git, GitHub Actions',
    '',
    'EDUCATION',
    'BSc Computer Science',
  ].join('\n'),
}

const check = (
  id: AtsCheck['id'],
  state: AtsCheck['state'],
  detail: string,
  fix?: string,
): AtsCheck => ({ id, state, detail, fix })

export const seedAtsChecks: AtsCheck[] = [
  check('parseable', 'pass', 'Single-column text extracted cleanly, no tables or text boxes.'),
  check('sections', 'pass', 'Experience, Skills and Education all use standard headings.'),
  check(
    'dates',
    'warn',
    'Ranges read “2022 to present” instead of a numeric format.',
    'Use MM/YYYY – MM/YYYY so date parsers can read the range.',
  ),
  check('contact', 'pass', 'Email and location sit in the body text, not a header.'),
  check(
    'formatting',
    'warn',
    'The contact line uses “·” separators, which some parsers merge into one field.',
    'Split email, profile and location onto separate lines.',
  ),
  check('length', 'pass', 'One page of extracted text, within the usual screen window.'),
]

/** Keyword coverage is derived per posting; this is the generic fallback set. */
export function buildKeywordHits(report: MatchReport, resume: Resume): KeywordHit[] {
  const haystack = resume.text.toLowerCase()
  const terms = new Map<string, { critical: boolean; inPosting: number }>()

  for (const tech of report.stack) {
    terms.set(tech, { critical: false, inPosting: 2 })
  }
  for (const r of report.requirements) {
    for (const tech of report.stack) {
      if (r.label.toLowerCase().includes(tech.toLowerCase())) {
        const entry = terms.get(tech)
        if (entry) {
          entry.inPosting += 1
          if (r.kind === 'must') entry.critical = true
        }
      }
    }
  }

  return [...terms.entries()]
    .map(([term, meta]) => ({
      term,
      inPosting: meta.inPosting,
      inResume: countOccurrences(haystack, term.toLowerCase()),
      critical: meta.critical,
    }))
    .sort((a, b) => {
      if (a.critical !== b.critical) return a.critical ? -1 : 1
      if ((a.inResume === 0) !== (b.inResume === 0)) return a.inResume === 0 ? -1 : 1
      return b.inPosting - a.inPosting
    })
}

function countOccurrences(haystack: string, needle: string): number {
  if (!needle) return 0
  let count = 0
  let index = haystack.indexOf(needle)
  while (index !== -1) {
    count += 1
    index = haystack.indexOf(needle, index + needle.length)
  }
  return count
}

export function buildAtsReport(
  resume: Resume,
  report: MatchReport | undefined,
  jobId?: string,
): AtsReport {
  const keywords = report ? buildKeywordHits(report, resume) : []
  const checks = [...seedAtsChecks]

  if (keywords.length > 0) {
    const missingCritical = keywords.filter((k) => k.critical && k.inResume === 0)
    const missingAny = keywords.filter((k) => k.inResume === 0)
    checks.push(
      check(
        'keywords',
        missingCritical.length > 0 ? 'fail' : missingAny.length > 0 ? 'warn' : 'pass',
        missingAny.length === 0
          ? 'Every term the posting stresses appears in your resume.'
          : `${missingAny.length} of ${keywords.length} terms are absent, ${missingCritical.length} of them from must-have requirements.`,
        missingCritical.length > 0
          ? `Work ${missingCritical
              .slice(0, 3)
              .map((k) => k.term)
              .join(', ')} into the experience section, not just a skills list.`
          : undefined,
      ),
    )
  }

  const weights: Record<AtsCheck['state'], number> = { pass: 1, warn: 0.5, fail: 0 }
  const score = Math.round(
    (checks.reduce((sum, c) => sum + weights[c.state], 0) / checks.length) * 100,
  )

  return { score, checks, keywords, jobId, checkedAt: new Date().toISOString() }
}
