import { useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import type { Job } from "../api/types";
import { Meter } from "../components/charts/ScoreHero";
import { JobStatusPill } from "../components/ui/domain.tsx";
import { Icon } from "../components/ui/icon.tsx";
import { Button } from "../components/ui/button.tsx";
import { EmptyState } from "../components/ui/empty-state.tsx";
import { PageHead } from "../components/ui/page-head.tsx";
import { Panel } from "../components/ui/panel.tsx";
import { Pill } from "../components/ui/pill.tsx";
import { IconButton } from "../components/ui/icon-button.tsx";
import { t } from "../i18n";
import { cx } from "../lib/cx";
import { extractUrls } from "../lib/url";
import { hostnameOf, missingMustCount, relativeTime, verdictMeterTone } from "../lib/format";
import { pushToast, retryJob, selectPending, setJobArchived, submitPostings, useAppState } from "../store/store";


type FilterId = "all" | "active" | "done" | "skipped" | "failed"

const FILTERS: Array<{ id: FilterId; label: () => string }> = [
  { id: "all", label: () => t("inbox.filter.all") },
  { id: "active", label: () => t("inbox.filter.active") },
  { id: "done", label: () => t("inbox.filter.done") },
  { id: "skipped", label: () => t("inbox.filter.skipped") },
  { id: "failed", label: () => t("inbox.filter.failed") },
];

function matchesFilter(job: Job, filter: FilterId): boolean {
  switch (filter) {
    case "all":
      return true;
    case "active":
      return job.status === "QUEUED" || job.status === "PROCESSING";
    case "done":
      return job.status === "DONE" && !job.autoSkipped;
    case "skipped":
      return Boolean(job.autoSkipped);
    case "failed":
      return job.status === "FAILED";
  }
}

export function Inbox() {
  const { jobs, jobsLoaded } = useAppState();
  const [filter, setFilter] = useState<FilterId>("all");

  const visible = useMemo(() => jobs.filter((j) => !j.archived), [jobs]);
  const shown = useMemo(
      () => visible.filter((j) => matchesFilter(j, filter)),
      [
        visible,
        filter,
      ],
  );

  const pending = selectPending(visible).length;
  const done = visible.filter((j) => j.status === "DONE").length;

  return (
      <>
        <PageHead title={ t("inbox.title") } subtitle={ t("inbox.subtitle", { done, pending }) } />

        <Compose />

        <div
            className="flex gap-1 p-1 w-fit max-w-full overflow-x-auto [scrollbar-width:none] bg-white border border-gray-200 rounded-md dark:bg-neutral-900 dark:border-neutral-800"
            role="group"
            aria-label={ t("inbox.filter.all") }
        >
          { FILTERS.map((f) => {
            const count = visible.filter((j) => matchesFilter(j, f.id)).length;
            const active = filter === f.id;
            return (
                <button
                    key={ f.id }
                    type="button"
                    className={ cx(
                        "inline-flex items-center gap-2 px-3 h-[1.875rem] rounded-sm text-sm font-medium whitespace-nowrap transition-colors duration-150 ease-out text-gray-500 hover:text-gray-900 dark:text-neutral-400 dark:hover:text-neutral-100",
                        active && "bg-gray-100 text-gray-900 dark:bg-neutral-800 dark:text-neutral-100",
                    ) }
                    aria-pressed={ active }
                    onClick={ () => setFilter(f.id) }
                >
                  { f.label() }
                  <span
                      className={ cx(
                          "text-xs tabular-nums text-gray-400 dark:text-neutral-500",
                          active && "text-gray-500 dark:text-neutral-400",
                      ) }
                  >
                { count }
              </span>
                </button>
            );
          }) }
        </div>

        { !jobsLoaded ? (
            <JobListSkeleton />
        ) : visible.length === 0 ? (
            <Panel flush>
              <EmptyState
                  icon="inbox"
                  title={ t("inbox.empty.title") }
                  body={ t("inbox.empty.body") }
                  hint={ t("inbox.empty.hint") }
              />
            </Panel>
        ) : shown.length === 0 ? (
            <Panel flush>
              <EmptyState
                  icon="filter"
                  title={ t("inbox.emptyFilter.title") }
                  body={ t("inbox.emptyFilter.body", {
                    filter: FILTERS.find((f) => f.id === filter)!.label().toLowerCase(),
                  }) }
                  action={
                    <Button onClick={ () => setFilter("all") }>
                      { t("inbox.emptyFilter.action") }
                    </Button>
                  }
              />
            </Panel>
        ) : (
            <ul className="bg-white border border-gray-200 rounded-lg overflow-hidden dark:bg-neutral-900 dark:border-neutral-800">
              { shown.map((job) => (
                  <JobRow key={ job.posting.id } job={ job } />
              )) }
            </ul>
        ) }
      </>
  );
}

/* --------------------------------- compose ---------------------------------- */

function Compose() {
  const [value, setValue] = useState("");
  const [busy, setBusy] = useState(false);
  const ref = useRef<HTMLTextAreaElement>(null);

  const urls = useMemo(() => extractUrls(value), [value]);
  const trimmed = value.trim();

  const hint =
      urls.length > 0
          ? t("inbox.compose.hint.url", { count: urls.length })
          : trimmed.length > 0
              ? t("inbox.compose.hint.text")
              : t("inbox.compose.hint.empty");

  async function handleSubmit() {
    if (!trimmed || busy) return;
    setBusy(true);
    try {
      const acks = await submitPostings(trimmed);
      setValue("");
      if (ref.current) ref.current.style.height = "auto";
      pushToast(
          acks.length > 1
              ? t("inbox.batch.queued", { count: acks.length })
              : t("status.QUEUED"),
          "neutral",
      );
    }
    catch {
    }
    finally {
      setBusy(false);
    }
  }

  return (
      <form
          className="bg-white border border-gray-200 rounded-lg transition-colors duration-200 ease-out focus-within:border-gray-400 dark:bg-neutral-900 dark:border-neutral-800 dark:focus-within:border-neutral-600"
          onSubmit={ (e) => {
            e.preventDefault();
            void handleSubmit();
          } }
      >
        <label className="sr-only" htmlFor="compose-input">
          { t("inbox.compose.label") }
        </label>
        <textarea
            id="compose-input"
            ref={ ref }
            className="w-full min-h-[4.5rem] p-4 sm:px-5 bg-transparent border-0 text-base leading-snug resize-none overflow-hidden focus-visible:outline-none"
            placeholder={ t("inbox.compose.placeholder") }
            value={ value }
            rows={ 2 }
            onChange={ (e) => {
              setValue(e.target.value);
              const el = e.currentTarget;
              el.style.height = "auto";
              el.style.height = `${ Math.min(el.scrollHeight, 320) }px`;
            } }
            onKeyDown={ (e) => {
              if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
                e.preventDefault();
                void handleSubmit();
              }
            } }
        />
        <div className="flex items-center justify-between gap-4 py-3 px-4 sm:pl-5 border-t border-gray-200 dark:border-neutral-800">
          <p className="flex items-center gap-2 min-w-0 text-sm text-gray-500 dark:text-neutral-400">
            <Icon name={ urls.length > 0 ? "external" : "file" } size={ 14 } />
            <span className="overflow-hidden text-ellipsis whitespace-nowrap">{ hint }</span>
          </p>
          <div className="flex items-center gap-2 flex-none">
            { trimmed ? (
                <Button variant="ghost" size="sm" onClick={ () => setValue("") }>
                  { t("inbox.compose.clear") }
                </Button>
            ) : null }
            <span className="font-mono text-[0.6875rem] text-gray-400 border border-gray-200 rounded-sm py-0.5 px-1.5 dark:text-neutral-500 dark:border-neutral-700">
            ⌘⏎
          </span>
            <Button type="submit" variant="primary" disabled={ !trimmed } loading={ busy }>
              { busy
                  ? t("inbox.compose.submitting")
                  : urls.length > 1
                      ? t("inbox.compose.submitBatch", { count: urls.length })
                      : t("inbox.compose.submit") }
            </Button>
          </div>
        </div>
      </form>
  );
}

/* ---------------------------------- rows ------------------------------------ */

const STAGE_PROGRESS: Record<string, number> = {
  fetching: 25,
  extracting: 60,
  matching: 88,
};

function JobRow({ job }: { job: Job }) {
  const { posting, report } = job;
  const host = hostnameOf(posting.url);
  const inFlight = job.status === "QUEUED" || job.status === "PROCESSING";
  const progress = job.status === "QUEUED" ? 8 : STAGE_PROGRESS[job.stage ?? ""] ?? 0;

  const missing = report ? missingMustCount(report) : 0;

  return (
      <li
          className={ cx(
              "group relative grid grid-cols-[minmax(0,1fr)_auto] sm:items-center gap-4 py-4 px-5 border-b border-gray-200 transition-colors duration-150 ease-out last:border-0 hover:bg-gray-50 dark:border-neutral-800 dark:hover:bg-neutral-800/60",
          ) }
      >
        <div className={ cx("min-w-0 flex flex-col gap-1", job.autoSkipped && "opacity-60") }>
          <div className="flex items-baseline gap-2 flex-wrap min-w-0">
            <Link
                className="relative text-sm font-semibold tracking-tight no-underline hover:text-amber-600 dark:hover:text-amber-400 after:content-[''] after:absolute after:inset-0"
                to={ `/j/${ posting.id }` }
            >
              { posting.title }
            </Link>
            <span className="text-sm text-gray-500 dark:text-neutral-400">{ posting.company }</span>
          </div>

          <div className="flex items-center gap-2 flex-wrap text-sm text-gray-400 dark:text-neutral-500">
            { posting.location ? <span>{ posting.location }</span> : null }
            { host ? (
                <>
                  <span className="text-gray-300 dark:text-neutral-600">·</span>
                  <span className="font-mono text-[0.6875rem]">{ host }</span>
                </>
            ) : posting.source === "text" ? (
                <>
                  <span className="text-gray-300 dark:text-neutral-600">·</span>
                  <span>{ t("inbox.row.pasted") }</span>
                </>
            ) : null }
            <span className="text-gray-300 dark:text-neutral-600">·</span>
            <span>{ relativeTime(posting.submittedAt) }</span>
          </div>

          { job.autoSkipped ? (
              <p className="text-sm text-gray-500 dark:text-neutral-400">
                { t("report.blockers.fromRule", { rule: job.autoSkipped.ruleLabel }) }
              </p>
          ) : job.status === "FAILED" && job.error ? (
              <p className="text-sm text-gray-500 dark:text-neutral-400">{ job.error.message }</p>
          ) : report ? (
              <div className="flex items-center gap-2 flex-wrap text-sm text-gray-400 dark:text-neutral-500">
                { report.blockers.filter((b) => b.hard).length > 0 ? (
                    <Pill tone="bad" icon="alert">
                      { report.blockers.filter((b) => b.hard).length === 1
                          ? t("inbox.row.blocker")
                          : t("inbox.row.blockers", {
                            count: report.blockers.filter((b) => b.hard).length,
                          }) }
                    </Pill>
                ) : null }
                <span>
              { missing === 0
                  ? t("inbox.row.clean")
                  : missing === 1
                      ? t("inbox.row.missingOne")
                      : t("inbox.row.missing", { count: missing }) }
            </span>
              </div>
          ) : null }
        </div>

        <div className="relative z-10 flex items-center gap-4 flex-none">
          { report && !inFlight ? (
              <div className="flex flex-col items-end gap-1 min-w-[5.5rem]">
            <span className="text-base font-semibold tabular-nums leading-none">
              { report.score }%
            </span>
                <span className="w-[5.5rem]">
              <Meter
                  value={ report.score }
                  tone={ verdictMeterTone(report.verdict) }
                  label={ t("report.score.label") }
              />
            </span>
              </div>
          ) : null }

          <JobStatusPill job={ job } />

          <div className="flex gap-1 opacity-0 transition-opacity duration-150 ease-out group-hover:opacity-100 group-focus-within:opacity-100 [@media(hover:none)]:opacity-100">
            { job.status === "FAILED" && job.error?.retryable ? (
                <IconButton
                    icon="refresh"
                    label={ t("inbox.row.retry") }
                    onClick={ () => void retryJob(posting.id) }
                />
            ) : null }
            <IconButton
                icon="close"
                label={ t("inbox.row.archive") }
                onClick={ () => {
                  void setJobArchived(posting.id, true);
                  pushToast(t("inbox.row.archived"), "neutral", {
                    label: t("inbox.row.undo"),
                    run: () => void setJobArchived(posting.id, false),
                  });
                } }
            />
          </div>
        </div>

        { inFlight ? (
            <span
                className="absolute left-0 -bottom-px h-0.5 w-full origin-left rounded-r-full bg-blue-500 transition-transform duration-300 ease-out motion-reduce:transition-none"
                style={ { transform: `scaleX(${ progress / 100 })` } }
            />
        ) : null }
      </li>
  );
}

function JobListSkeleton() {
  return (
      <ul
          className="bg-white border border-gray-200 rounded-lg overflow-hidden dark:bg-neutral-900 dark:border-neutral-800"
          aria-busy="true"
          aria-label={ t("common.loading") }
      >
        { [
          0,
          1,
          2,
          3,
        ].map((i) => (
            <li
                key={ i }
                className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 py-4 px-5 border-b border-gray-200 last:border-0 dark:border-neutral-800"
            >
              <div className="min-w-0 flex flex-col gap-2">
                <div
                    className="h-3 rounded-sm bg-gray-200 motion-safe:animate-pulse dark:bg-neutral-800"
                    style={ { width: `${ 52 - i * 6 }%` } }
                />
                <div
                    className="h-3 rounded-sm bg-gray-200 motion-safe:animate-pulse dark:bg-neutral-800"
                    style={ { width: "28%" } }
                />
              </div>
              <div className="flex items-center gap-4">
                <div className="h-6 w-22 rounded-sm bg-gray-200 motion-safe:animate-pulse dark:bg-neutral-800" />
              </div>
            </li>
        )) }
      </ul>
  );
}
