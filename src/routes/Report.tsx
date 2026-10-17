import { Link, useNavigate, useParams } from "react-router-dom";
import type { CoverageState, Job, JobStage, MatchReport, Requirement } from "../api/types";
import { Meter, ScoreHero } from "../components/charts/ScoreHero";
import { VerdictPill } from "../components/ui/domain.tsx";
import { Icon } from "../components/ui/icon.tsx";
import { Button } from "../components/ui/button.tsx";
import { EmptyState } from "../components/ui/empty-state.tsx";
import { Panel } from "../components/ui/panel.tsx";
import { Pill } from "../components/ui/pill.tsx";
import { t, tKey } from "../i18n";
import { cx } from "../lib/cx";
import { coveredCount, hostnameOf, kindCount, missingMustCount, verdictMeterTone } from "../lib/format";
import { safeHttpUrl } from "../lib/url";
import { overrideCoverage, pushToast, retryJob, setJobArchived, useAppState } from "../store/store";


const STAGES: JobStage[] = [
  "fetching",
  "extracting",
  "matching",
];

export function Report() {
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const { jobs, jobsLoaded } = useAppState();

  const job = jobs.find((j) => j.posting.id === id);

  if (!jobsLoaded) {
    return (
        <Panel flush>
          <EmptyState icon="clock" title={ t("common.loading") } body="" />
        </Panel>
    );
  }

  if (!job) {
    return (
        <>
          <BackLink />
          <Panel flush>
            <EmptyState
                icon="inbox"
                title={ t("inbox.emptyFilter.title") }
                body={ t("inbox.empty.body") }
                action={
                  <Button onClick={ () => void navigate("/") }>{ t("report.back") }</Button>
                }
            />
          </Panel>
        </>
    );
  }

  return (
      <>
        <BackLink />
        <ReportHead job={ job } />

        { job.status === "FAILED" ? (
            <FailedState job={ job } />
        ) : job.status === "DONE" && job.report ? (
            <ReportBody job={ job } report={ job.report } />
        ) : (
            <WaitingState job={ job } />
        ) }
      </>
  );
}

function BackLink() {
  return (
      <Link
          className="inline-flex items-center gap-2 w-fit text-sm text-gray-500 no-underline hover:text-gray-900 dark:text-neutral-400 dark:hover:text-neutral-100"
          to="/"
      >
        <Icon name="arrowLeft" size={ 14 } />
        { t("report.back") }
      </Link>
  );
}

function ReportHead({ job }: { job: Job }) {
  const { posting } = job;
  const href = safeHttpUrl(posting.url);
  const host = hostnameOf(posting.url);

  return (
      <header className="flex flex-col gap-2">
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight">{ posting.title }</h1>
        <div className="flex items-center gap-2 flex-wrap text-base text-gray-500 dark:text-neutral-400">
          <span>{ posting.company }</span>
          { posting.location ? (
              <>
                <span className="text-gray-300 dark:text-neutral-600">·</span>
                <span>{ posting.location }</span>
              </>
          ) : null }
          { href ? (
              <>
                <span className="text-gray-300 dark:text-neutral-600">·</span>
                <a
                    className="inline-flex items-center gap-1 text-sm text-blue-600 dark:text-blue-400"
                    href={ href }
                    target="_blank"
                    rel="noopener noreferrer"
                >
                  { host ?? t("report.openPosting") }
                  <Icon name="external" size={ 12 } />
                </a>
              </>
          ) : (
              <>
                <span className="text-gray-300 dark:text-neutral-600">·</span>
                <span>{ t("inbox.row.pasted") }</span>
              </>
          ) }
        </div>
      </header>
  );
}

/* ---------------------------------- states ---------------------------------- */

function WaitingState({ job }: { job: Job }) {
  const activeIndex = job.stage ? STAGES.indexOf(job.stage) : -1;
  const queued = job.status === "QUEUED";

  return (
      <Panel>
        <div className="flex flex-col items-center gap-5 py-10 px-6 text-center">
          <h2 className="text-lg font-semibold">
            { queued ? t("report.queued.title") : t("report.processing.title") }
          </h2>
          <p className="text-gray-500 max-w-[48ch] text-pretty dark:text-neutral-400">
            { queued
                ? t("report.queued.body")
                : t("report.processing.body", {
                  stage: job.stage ? tKey(`stage.${ job.stage }`) : "",
                }) }
          </p>
          <div className="flex gap-2 w-full max-w-[26rem]">
            { STAGES.map((stage, i) => {
              const state =
                  i < activeIndex ? "done" : i === activeIndex ? "active" : "idle";
              return (
                  <div key={ stage } className="flex-1 flex flex-col gap-2">
                <span className="h-[3px] rounded-full bg-gray-200 overflow-hidden dark:bg-neutral-800">
                  <span
                      className={ cx(
                          "block h-full w-full origin-left rounded-full bg-blue-500",
                          state === "idle" && "scale-x-0",
                          state === "done" && "scale-x-100",
                          state === "active" &&
                          "motion-safe:animate-[stage-run_1.6s_ease-out_infinite_alternate] motion-reduce:scale-x-[0.6]",
                      ) }
                  />
                </span>
                    <span
                        className={ cx(
                            "text-xs text-gray-400 dark:text-neutral-500",
                            (state === "active" || state === "done") &&
                            "text-gray-500 dark:text-neutral-400",
                        ) }
                    >
                  { tKey(`stage.${ stage }`) }
                </span>
                  </div>
              );
            }) }
          </div>
        </div>
      </Panel>
  );
}

function FailedState({ job }: { job: Job }) {
  const error = job.error;
  return (
      <Panel>
        <EmptyState
            icon="alert"
            title={ t("report.failed.title") }
            body={ `${ error ? tKey(`error.${ error.code }`) : "" } ${ error?.message ?? "" }`.trim() }
            hint={ error?.retryable ? undefined : t("error.pasteInstead") }
            action={
              error?.retryable ? (
                  <Button
                      variant="primary"
                      icon="refresh"
                      onClick={ () => void retryJob(job.posting.id) }
                  >
                    { t("report.failed.retry") }
                  </Button>
              ) : (
                  <Link
                      className="inline-flex items-center justify-center gap-2 h-9 px-4 text-sm rounded-md font-medium bg-gray-100 border border-gray-300 text-gray-900 hover:bg-gray-200 hover:border-gray-400 dark:bg-neutral-800 dark:border-neutral-700 dark:text-neutral-100 dark:hover:bg-neutral-700 dark:hover:border-neutral-600"
                      to="/"
                  >
                    { t("report.back") }
                  </Link>
              )
            }
        />
      </Panel>
  );
}

/* ----------------------------------- body ----------------------------------- */

function ReportBody({ job, report }: { job: Job; report: MatchReport }) {
  const navigate = useNavigate();
  const hard = report.blockers.filter((b) => b.hard);
  const soft = report.blockers.filter((b) => !b.hard);
  const missing = missingMustCount(report);

  const headline =
      report.verdict === "worth"
          ? t("verdict.worth.hint", { count: missing === 1 ? "1 must-have" : `${ missing } must-haves` })
          : tKey(`verdict.${ report.verdict }.hint`);

  return (
      <>
        <section className="grid grid-cols-1 lg:grid-cols-[minmax(14rem,20rem)_minmax(0,1fr)] gap-6 lg:gap-8 items-start p-6 bg-white border border-gray-200 rounded-lg dark:bg-neutral-900 dark:border-neutral-800">
          <ScoreHero
              value={ report.score }
              tone={ verdictMeterTone(report.verdict) }
              label={ t("report.score.label") }
              caption={ t("report.score.caption") }
              aside={ <VerdictPill verdict={ report.verdict } /> }
          />

          <div className="flex flex-col gap-4">
            <p className="text-lg font-semibold tracking-tight text-pretty">{ headline }</p>
            <p className="text-gray-500 max-w-[62ch] text-pretty dark:text-neutral-400">
              { report.summary }
            </p>

            { job.autoSkipped ? (
                <p className="text-gray-500 max-w-[62ch] dark:text-neutral-400">
                  <Pill tone="neutral" icon="filter">
                    { t("report.blockers.fromRule", { rule: job.autoSkipped.ruleLabel }) }
                  </Pill>
                </p>
            ) : null }

            <div className="flex flex-wrap gap-x-6 gap-y-2 pt-4 border-t border-gray-200 dark:border-neutral-800">
              { report.seniority ? (
                  <div className="flex flex-col gap-0.5">
                <span className="text-xs text-gray-400 dark:text-neutral-500">
                  { t("report.seniority") }
                </span>
                    <span className="text-sm font-medium capitalize">{ report.seniority }</span>
                  </div>
              ) : null }
              <div className="flex flex-col gap-0.5">
                <span className="text-xs text-gray-400 dark:text-neutral-500">{ t("kind.must") }</span>
                <span className="text-sm font-medium">
                { t("common.of", {
                  a: coveredCount(report, "must"),
                  b: kindCount(report, "must"),
                }) }
              </span>
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="text-xs text-gray-400 dark:text-neutral-500">{ t("kind.nice") }</span>
                <span className="text-sm font-medium">
                { t("common.of", {
                  a: coveredCount(report, "nice"),
                  b: kindCount(report, "nice"),
                }) }
              </span>
              </div>
            </div>

            <div className="flex gap-2 flex-wrap">
              <Button
                  variant="primary"
                  icon="file"
                  onClick={ () => void navigate(`/resume?job=${ job.posting.id }`) }
              >
                { t("report.checkResume") }
              </Button>
              <Button
                  icon="close"
                  onClick={ () => {
                    void setJobArchived(job.posting.id, true);
                    void navigate("/");
                    pushToast(t("inbox.row.archived"), "neutral", {
                      label: t("inbox.row.undo"),
                      run: () => void setJobArchived(job.posting.id, false),
                    });
                  } }
              >
                { t("report.dismiss") }
              </Button>
            </div>
          </div>
        </section>

        <Panel
            title={ t("report.blockers.title") }
            flush={ report.blockers.length > 0 }
            headingLevel={ 2 }
        >
          { report.blockers.length === 0 ? (
              <p className="text-sm text-gray-400 dark:text-neutral-500">
                { t("report.blockers.none.body") }
              </p>
          ) : (
              <div className="flex flex-col">
                { [
                  ...hard,
                  ...soft,
                ].map((blocker) => (
                    <div
                        key={ blocker.id }
                        className="flex items-start gap-3 py-4 px-5 border-b border-gray-200 last:border-0 dark:border-neutral-800"
                    >
                      <Icon
                          name={ blocker.hard ? "close" : "alert" }
                          size={ 18 }
                          className={ cx(
                              "flex-none mt-0.5",
                              blocker.hard
                                  ? "text-red-600 dark:text-red-400"
                                  : "text-amber-600 dark:text-amber-400",
                          ) }
                      />
                      <div className="min-w-0 flex flex-col gap-1">
                        <span className="text-sm font-medium">{ blocker.label }</span>
                        <div className="flex items-center gap-2 flex-wrap text-sm text-gray-500 dark:text-neutral-400">
                          <Pill tone={ blocker.hard ? "bad" : "warn" }>
                            { blocker.hard
                                ? t("report.blockers.hard")
                                : t("report.blockers.soft") }
                          </Pill>
                          <span>{ tKey(`blockerKind.${ blocker.kind }`) }</span>
                        </div>
                      </div>
                    </div>
                )) }
              </div>
          ) }
        </Panel>

        <Panel title={ t("report.requirements.title") } flush>
          <RequirementGroup jobId={ job.posting.id } report={ report } kind="must" />
          <RequirementGroup jobId={ job.posting.id } report={ report } kind="nice" />
        </Panel>

        <Panel title={ t("report.stack") }>
          <div className="flex flex-wrap gap-2">
            { report.stack.map((tech) => (
                <Pill key={ tech } tone="neutral" mono>
                  { tech }
                </Pill>
            )) }
          </div>
        </Panel>
      </>
  );
}

function RequirementGroup({
  jobId,
  report,
  kind,
}: {
  jobId: string
  report: MatchReport
  kind: "must" | "nice"
}) {
  const rows = report.requirements.filter((r) => r.kind === kind);
  if (rows.length === 0) return null;

  const covered = coveredCount(report, kind);
  const total = kindCount(report, kind);

  return (
      <div className="[&+&]:border-t [&+&]:border-gray-200 dark:[&+&]:border-neutral-800">
        <div className="flex items-center justify-between gap-4 py-3 px-5 bg-gray-50 text-sm font-medium text-gray-500 dark:bg-neutral-800/60 dark:text-neutral-400">
        <span>
          { kind === "must"
              ? t("report.requirements.must", { covered, total })
              : t("report.requirements.nice", { covered, total }) }
        </span>
          <span className="w-28 flex-none">
          <Meter
              value={ covered }
              max={ total }
              tone={ kind === "must" ? (covered === total ? "ok" : "warn") : "accent" }
              label={ kind === "must" ? t("kind.must") : t("kind.nice") }
          />
        </span>
        </div>
        { rows.map((req) => (
            <RequirementRow key={ req.id } jobId={ jobId } req={ req } />
        )) }
      </div>
  );
}

function RequirementRow({ jobId, req }: { jobId: string; req: Requirement }) {
  return (
      <div className="grid grid-cols-1 sm:grid-cols-[minmax(0,1fr)_auto] items-start sm:items-center gap-4 py-3 px-5 border-b border-gray-200 last:border-0 dark:border-neutral-800">
        <div className="min-w-0 flex flex-col gap-1">
        <span
            className={ cx(
                "text-sm text-pretty",
                req.coverage === "missing" ? "text-gray-500 dark:text-neutral-400" : "text-inherit",
            ) }
        >
          { req.label }
        </span>
          { req.note ? (
              <span className="text-sm text-gray-400 max-w-[68ch] text-pretty dark:text-neutral-500">
            { req.note }
          </span>
          ) : null }
          { (req.confidence !== "high" || req.edited) && (
              <div className="flex items-center gap-2 flex-wrap">
                { req.edited ? (
                    <Pill tone="accent" icon="edit">
                      { t("report.requirements.edited") }
                    </Pill>
                ) : null }
                { req.confidence === "low" && !req.edited ? (
                    <Pill tone="neutral" icon="alert" title={ t("confidence.low.hint") }>
                      { t("confidence.low") }
                    </Pill>
                ) : null }
              </div>
          ) }
        </div>

        <CoverageSelect
            value={ req.coverage }
            label={ t("report.requirements.overrideLabel", { label: req.label }) }
            onChange={ (coverage) => {
              void overrideCoverage(jobId, req.id, coverage);
            } }
        />
      </div>
  );
}

const COVERAGE_OPTIONS: CoverageState[] = [
  "have",
  "partial",
  "missing",
];

const COVERAGE_SELECT_TONE: Record<CoverageState, string> = {
  have: "bg-green-50 border-green-200 text-green-700 dark:bg-green-950 dark:border-green-900 dark:text-green-400",
  partial:
      "bg-amber-50 border-amber-200 text-amber-700 dark:bg-amber-950 dark:border-amber-900 dark:text-amber-400",
  missing: "bg-red-50 border-red-200 text-red-700 dark:bg-red-950 dark:border-red-900 dark:text-red-400",
};

function CoverageSelect({
  value,
  label,
  onChange,
}: {
  value: CoverageState
  label: string
  onChange: (next: CoverageState) => void
}) {
  return (
      <span className="relative inline-flex items-center flex-none">
      <select
          className={ cx(
              "appearance-none inline-flex items-center h-7 pl-3 pr-7 rounded-sm border text-xs font-medium cursor-pointer transition-colors duration-150 ease-out",
              COVERAGE_SELECT_TONE[value],
          ) }
          value={ value }
          aria-label={ label }
          onChange={ (e) => onChange(e.target.value as CoverageState) }
      >
        { COVERAGE_OPTIONS.map((option) => (
            <option key={ option }
                value={ option }
                className="bg-white text-gray-900 dark:bg-neutral-800 dark:text-neutral-50">
              { tKey(`coverage.${ option }.short`) }
            </option>
        )) }
      </select>
      <Icon name="chevron" size={ 12 } className="absolute right-2 pointer-events-none opacity-70" />
    </span>
  );
}
