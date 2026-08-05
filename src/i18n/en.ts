/**
 * Every user-facing string lives here. Components never hold literal copy, so a
 * second locale is a new dictionary rather than a component rewrite.
 *
 * Voice (see PRODUCT.md): declarative, short, unsentimental. State the finding,
 * not an encouragement.
 */
export const en = {
  'app.name': 'Sieve',
  'app.tagline': 'Job posting triage',
  'app.skipToContent': 'Skip to main content',

  'nav.inbox': 'Inbox',
  'nav.profile': 'Profile',
  'nav.resume': 'ATS check',
  'nav.insights': 'Demand',
  'nav.section.work': 'Work',
  'nav.section.setup': 'Setup',
  'nav.theme.toLight': 'Switch to light theme',
  'nav.theme.toDark': 'Switch to dark theme',

  'conn.open': 'Live',
  'conn.connecting': 'Connecting',
  'conn.closed': 'Offline',
  'conn.openHint': 'Results arrive as the worker finishes them.',
  'conn.connectingHint': 'Reattaching to the job stream.',
  'conn.closedHint': 'Reconnecting. Submitted postings keep processing on the server.',

  'status.QUEUED': 'Queued',
  'status.PROCESSING': 'Processing',
  'status.DONE': 'Done',
  'status.FAILED': 'Failed',
  'status.SKIPPED': 'Auto-skipped',

  'stage.fetching': 'Fetching posting',
  'stage.extracting': 'Extracting requirements',
  'stage.matching': 'Matching against profile',

  'verdict.strong': 'Strong fit',
  'verdict.worth': 'Worth a look',
  'verdict.skip': 'Skip',
  'verdict.strong.hint': 'Every must-have is covered. Write the cover letter.',
  'verdict.worth.hint': 'Covered on the core, short on {count}. Your call.',
  'verdict.skip.hint': 'Too many must-haves missing to be worth the evening.',

  'coverage.have': 'Have',
  'coverage.partial': 'Partial',
  'coverage.missing': 'Missing',
  'coverage.have.short': 'Have it',
  'coverage.partial.short': 'Adjacent',
  'coverage.missing.short': 'Not covered',

  'kind.must': 'Must have',
  'kind.nice': 'Nice to have',

  'confidence.low': 'Low confidence',
  'confidence.medium': 'Medium confidence',
  'confidence.low.hint': 'The extractor was unsure. Correct it if it read the posting wrong.',

  /* ------------------------------- inbox ------------------------------- */
  'inbox.title': 'Inbox',
  'inbox.subtitle': '{done} analysed · {pending} in flight',
  'inbox.compose.label': 'Job posting URL or pasted text',
  'inbox.compose.placeholder':
    'Paste a job URL — or the whole description if the site blocks scraping',
  'inbox.compose.hint.url': 'Detected {count} URLs. They will be queued together.',
  'inbox.compose.hint.text': 'Detected pasted text. It will be analysed as one posting.',
  'inbox.compose.hint.empty': 'One URL per line for a batch, or paste the full description.',
  'inbox.compose.submit': 'Analyse',
  'inbox.compose.submitBatch': 'Analyse {count}',
  'inbox.compose.submitting': 'Queueing…',
  'inbox.compose.clear': 'Clear',

  'inbox.filter.all': 'All',
  'inbox.filter.active': 'In flight',
  'inbox.filter.done': 'Analysed',
  'inbox.filter.skipped': 'Skipped',
  'inbox.filter.failed': 'Failed',

  'inbox.empty.title': 'Nothing queued',
  'inbox.empty.body':
    'Paste a job URL above. Sieve fetches the posting, pulls out the requirements, and scores them against your profile.',
  'inbox.empty.hint': 'Multiple URLs on separate lines are queued as a batch.',
  'inbox.emptyFilter.title': 'No postings here',
  'inbox.emptyFilter.body': 'Nothing matches the {filter} filter yet.',
  'inbox.emptyFilter.action': 'Show all',

  'inbox.row.open': 'Open report for {title} at {company}',
  'inbox.row.archive': 'Dismiss',
  'inbox.row.archived': 'Dismissed',
  'inbox.row.undo': 'Undo',
  'inbox.row.retry': 'Retry',
  'inbox.row.pasted': 'Pasted text',
  'inbox.row.blockers': '{count} blockers',
  'inbox.row.blocker': '1 blocker',
  'inbox.row.missing': '{count} must-haves missing',
  'inbox.row.missingOne': '1 must-have missing',
  'inbox.row.clean': 'No missing must-haves',
  'inbox.batch.queued': '{count} postings queued',
  'inbox.batch.progress': '{done} of {total} analysed',

  /* ------------------------------- report ------------------------------- */
  'report.back': 'Back to inbox',
  'report.score.label': 'Match',
  'report.score.caption': 'Weighted by must-haves. Nice-to-haves move it a little.',
  'report.openPosting': 'Open original posting',
  'report.seniority': 'Seniority read',
  'report.stack': 'Stack named in the posting',
  'report.checkResume': 'Check my resume against this',
  'report.dismiss': 'Dismiss posting',

  'report.blockers.title': 'Blockers',
  'report.blockers.hard': 'Disqualifying',
  'report.blockers.soft': 'Worth knowing',
  'report.blockers.none': 'No blockers found',
  'report.blockers.none.body': 'Nothing in the posting rules you out on paper.',
  'report.blockers.fromRule': 'Caught by your rule “{rule}”',

  'report.requirements.title': 'Requirements',
  'report.requirements.must': 'Must have ({covered}/{total})',
  'report.requirements.nice': 'Nice to have ({covered}/{total})',
  'report.requirements.edited': 'Edited by you',
  'report.requirements.override': 'Change',
  'report.requirements.overrideLabel': 'Coverage for {label}',
  'report.requirements.matched': 'Matched to {skill}',
  'report.requirements.rescored': 'Re-scored to {score}%',

  'report.processing.title': 'Working on it',
  'report.processing.body': 'The worker is on “{stage}”. This page updates itself.',
  'report.queued.title': 'Queued',
  'report.queued.body':
    'Waiting for a free worker. You can queue more postings while this one sits.',
  'report.failed.title': 'Could not analyse this posting',
  'report.failed.retry': 'Try again',

  'error.FETCH_FAILED': 'The page did not load.',
  'error.BLOCKED': 'The site blocked the fetch.',
  'error.EMPTY': 'No job description found at that URL.',
  'error.LLM_FAILED': 'Extraction failed partway through.',
  'error.UNKNOWN': 'Something went wrong.',
  'error.pasteInstead': 'Paste the description text instead',

  /* ------------------------------- profile ------------------------------- */
  'profile.title': 'Profile',
  'profile.subtitle': 'What every posting gets measured against.',
  'profile.skills.title': 'Stack',
  'profile.skills.count': '{count} skills',
  'profile.skills.add': 'Add skill',
  'profile.skills.name': 'Skill',
  'profile.skills.level': 'Level',
  'profile.skills.years': 'Years',
  'profile.skills.remove': 'Remove {name}',
  'profile.skills.empty.title': 'No skills yet',
  'profile.skills.empty.body':
    'Sieve cannot score anything until it knows your stack. Add the technologies you would put on a CV.',

  'level.learning': 'Learning',
  'level.working': 'Working',
  'level.strong': 'Strong',
  'level.expert': 'Expert',

  'category.language': 'Languages',
  'category.frontend': 'Frontend',
  'category.backend': 'Backend',
  'category.data': 'Data',
  'category.infra': 'Infrastructure',
  'category.tooling': 'Tooling',

  /* -------------------------------- filters -------------------------------- */
  'nav.filters': 'Filters',
  'filters.title': 'Auto-filters',
  'filters.subtitle':
    'Rules run before the LLM. A skip rule keeps the posting out of the inbox; a flag rule lets it through with a warning.',
  'filters.panel.title': 'Rules',
  'filters.panel.count': '{enabled} of {total} active',
  'filters.hits': 'Caught {count}',
  'filters.hitsNone': 'No hits yet',
  'filters.enable': 'Enable rule “{label}”',
  'filters.remove': 'Remove rule “{label}”',
  'filters.action.skip': 'Skip',
  'filters.action.flag': 'Flag',
  'filters.empty.title': 'No filters',
  'filters.empty.body':
    'Add a rule for the dealbreakers you already know: a language you do not speak, a seniority you are not chasing, an onsite city you will not move to.',

  'filters.add.label': 'Rule',
  'filters.add.labelPlaceholder': 'Requires German',
  'filters.add.kind': 'Blocker type',
  'filters.add.action': 'Action',
  'filters.add.terms': 'Trigger terms',
  'filters.add.termsPlaceholder': 'german, deutsch, c1 german',
  'filters.add.termsHint': 'Comma-separated, case-insensitive.',
  'filters.add.submit': 'Add rule',

  'blockerKind.language': 'Language',
  'blockerKind.experience': 'Experience',
  'blockerKind.location': 'Location',
  'blockerKind.authorization': 'Work authorization',
  'blockerKind.education': 'Education',
  'blockerKind.other': 'Other',

  /* -------------------------------- resume -------------------------------- */
  'resume.title': 'ATS check',
  'resume.subtitle':
    'Whether your resume survives the automated screen — separate from whether you fit the job.',
  'resume.score.label': 'ATS score',
  'resume.score.caption': 'Parse hygiene and keyword coverage, not a fit judgement.',
  'resume.source.title': 'Resume',
  'resume.source.replace': 'Replace',
  'resume.source.updated': 'Updated {date}',
  'resume.against.label': 'Check against',
  'resume.against.generic': 'Generic hygiene only',
  'resume.against.hint': 'Pick an analysed posting to score keyword coverage too.',
  'resume.run': 'Run check',
  'resume.running': 'Checking…',

  'resume.checks.title': 'Checks',
  'resume.keywords.title': 'Keyword coverage',
  'resume.keywords.body':
    'Terms the posting uses that a keyword screen will look for. Critical terms come from must-have requirements.',
  'resume.keywords.term': 'Term',
  'resume.keywords.inPosting': 'In posting',
  'resume.keywords.inResume': 'In resume',
  'resume.keywords.missing': 'Missing',
  'resume.keywords.present': 'Present',
  'resume.keywords.allPresent': 'Every term the posting stresses is already in your resume.',

  'atsCheck.parseable': 'Machine-readable',
  'atsCheck.sections': 'Standard sections',
  'atsCheck.dates': 'Date formats',
  'atsCheck.contact': 'Contact block',
  'atsCheck.formatting': 'Layout',
  'atsCheck.length': 'Length',
  'atsCheck.keywords': 'Keyword coverage',
  'atsCheck.fix': 'Fix',

  'resume.empty.title': 'No resume yet',
  'resume.empty.body':
    'Paste your resume text — what an ATS reads is plain text anyway, so the paste is the honest input.',
  'resume.empty.action': 'Paste resume',
  'resume.paste.label': 'Resume text',
  'resume.paste.placeholder': 'Paste the full text of your resume',
  'resume.paste.save': 'Save resume',
  'resume.paste.cancel': 'Cancel',

  'resume.upload.action': 'Upload PDF',
  'resume.upload.running': 'Reading…',
  'resume.upload.hint': 'Or upload a PDF to fill the text in below.',
  'resume.upload.error': 'Could not read that file. Try pasting the text instead.',

  /* ------------------------------- insights ------------------------------- */
  'insights.title': 'Demand',
  'insights.subtitle': 'What the postings you analysed keep asking for.',
  'insights.analysed': 'Across {count} analysed postings',
  'insights.median': 'Median match',
  'insights.gaps.title': 'Asked for, not in your profile',
  'insights.gaps.body':
    'Ranked by how many postings named it. The darker share is how often it was a must-have.',
  'insights.gaps.none.title': 'No recurring gaps',
  'insights.gaps.none.body': 'Nothing was asked for more than once that you do not already have.',
  'insights.covered.title': 'Asked for, and you have it',
  'insights.axis.postings': 'Postings',
  'insights.legend.must': 'As a must-have',
  'insights.legend.total': 'Mentioned',
  'insights.table.toggle': 'Table view',
  'insights.table.hide': 'Chart view',
  'insights.table.skill': 'Skill',
  'insights.table.demand': 'Postings',
  'insights.table.must': 'As must-have',
  'insights.empty.title': 'Not enough data',
  'insights.empty.body':
    'Analyse a few postings first. This screen needs history before it can rank anything.',
  'insights.empty.action': 'Go to inbox',

  /* -------------------------------- common -------------------------------- */
  'common.cancel': 'Cancel',
  'common.save': 'Save',
  'common.close': 'Close',
  'common.of': '{a} of {b}',
  'common.loading': 'Loading',
  'common.retry': 'Retry',
  'common.dismiss': 'Dismiss',
  'common.errorFallback': 'Something went wrong. Try again.',
  'common.now': 'just now',
  'common.minutesAgo': '{count}m ago',
  'common.hoursAgo': '{count}h ago',
  'common.daysAgo': '{count}d ago',
} as const

export type MessageKey = keyof typeof en
export type Dictionary = Record<MessageKey, string>
