import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { api } from "../api/client";
import type { AtsCheck, AtsReport, ResumeSource } from "../api/types";
import { ScoreHero } from "../components/charts/ScoreHero";
import { Icon, type IconName } from "../components/ui/icon.tsx";
import { Button } from "../components/ui/button.tsx";
import { EmptyState } from "../components/ui/empty-state.tsx";
import { Field } from "../components/ui/field";
import { PageHead } from "../components/ui/page-head.tsx";
import { Panel } from "../components/ui/panel.tsx";
import { Pill } from "../components/ui/pill.tsx";
import { Select, Textarea } from "../components/ui/input.tsx";
import { t, tKey } from "../i18n";
import { cx } from "../lib/cx";
import { errorMessage } from "../lib/errors";
import { formatDate } from "../lib/format";
import { extractPdf, PdfExtractionError } from "../lib/pdf";
import { loadResume, pushToast, saveResume, selectAnalysed, useAppState } from "../store/store";
import { SignInGate } from "../components/widgets/sign-in-gate";


const CHECK_ICON: Record<AtsCheck["state"], IconName> = {
  pass: "check",
  warn: "alert",
  fail: "close",
};

const CHECK_ICON_TONE: Record<AtsCheck["state"], string> = {
  pass: "text-green-600 dark:text-green-400",
  warn: "text-amber-600 dark:text-amber-400",
  fail: "text-red-600 dark:text-red-400",
};

export function Resume() {
  const { resume, resumeLoaded, jobs, session } = useAppState();
  const [params, setParams] = useSearchParams();
  const [report, setReport] = useState<AtsReport | null>(null);
  const [running, setRunning] = useState(false);
  const [editing, setEditing] = useState(false);

  const analysed = selectAnalysed(jobs);
  const jobId = params.get("job") ?? "";

  useEffect(() => {
    void loadResume();
  }, [session]);

  const [scopedTo, setScopedTo] = useState(jobId);
  if (jobId !== scopedTo) {
    setScopedTo(jobId);
    setReport(null);
  }

  async function run() {
    setRunning(true);
    try {
      setReport(await api.runAtsCheck(jobId || undefined));
    }
    catch (err) {
      pushToast(errorMessage(err), "bad");
    }
    finally {
      setRunning(false);
    }
  }

  if (!session) return <SignInGate icon="file" />;

  if (!resumeLoaded) {
    return (
        <Panel flush>
          <EmptyState icon="file" title={ t("common.loading") } body="" />
        </Panel>
    );
  }

  return (
      <>
        <PageHead title={ t("resume.title") } subtitle={ t("resume.subtitle") } />

        { editing || !resume ? (
            <Panel title={ resume ? t("resume.source.replace") : t("resume.empty.title") }>
              <PasteForm
                  initial={ resume?.text ?? "" }
                  onCancel={ resume ? () => setEditing(false) : undefined }
                  onSave={ async (text, source) => {
                    try {
                      await saveResume(text, source);
                    }
                    catch {
                      return;
                    }
                    setEditing(false);
                    setReport(null);
                  } }
              />
            </Panel>
        ) : (
            <>
              <section className="grid grid-cols-1 lg:grid-cols-[minmax(14rem,20rem)_minmax(0,1fr)] gap-6 lg:gap-8 items-start p-6 bg-white border border-gray-200 rounded-lg dark:bg-neutral-900 dark:border-neutral-800">
                { report ? (
                    <ScoreHero
                        value={ report.score }
                        tone={ report.score >= 80 ? "ok" : report.score >= 55 ? "warn" : "bad" }
                        label={ t("resume.score.label") }
                        caption={ t("resume.score.caption") }
                    />
                ) : (
                    <div className="flex flex-col gap-3">
                      <p className="text-sm text-gray-500 dark:text-neutral-400">
                        { t("resume.score.label") }
                      </p>
                      <p className="text-xs text-gray-400 max-w-[46ch] dark:text-neutral-500">
                        { t("resume.score.caption") }
                      </p>
                    </div>
                ) }

                <div className="flex flex-col gap-4">
                  <div className="flex gap-3 items-end flex-wrap">
                    <Field
                        label={ t("resume.against.label") }
                        hint={ t("resume.against.hint") }
                        className="flex-1 min-w-[16rem]"
                    >
                      { (id) => (
                          <Select
                              id={ id }
                              value={ jobId }
                              onChange={ (e) => {
                                const next = e.target.value;
                                setParams(next ? { job: next } : {}, { replace: true });
                              } }
                          >
                            <option value="">{ t("resume.against.generic") }</option>
                            { analysed.map((job) => (
                                <option key={ job.posting.id } value={ job.posting.id }>
                                  { job.posting.title } — { job.posting.company }
                                </option>
                            )) }
                          </Select>
                      ) }
                    </Field>
                    <Button variant="primary" loading={ running } onClick={ () => void run() }>
                      { running ? t("resume.running") : t("resume.run") }
                    </Button>
                  </div>

                  <div className="flex items-center gap-3 pt-4 border-t border-gray-200 dark:border-neutral-800">
                    <Icon name="file" size={ 20 } className="flex-none text-gray-400 dark:text-neutral-500" />
                    <div className="min-w-0 flex flex-col">
                  <span className="text-sm font-medium overflow-hidden text-ellipsis whitespace-nowrap">
                    { resume.filename }
                  </span>
                      <span className="text-sm text-gray-400 dark:text-neutral-500">
                    { t("resume.source.updated", { date: formatDate(resume.updatedAt) }) }
                  </span>
                    </div>
                    <Button size="sm" className="ml-auto" onClick={ () => setEditing(true) }>
                      { t("resume.source.replace") }
                    </Button>
                  </div>
                </div>
              </section>

              { report ? (
                  <>
                    <Panel title={ t("resume.checks.title") } flush>
                      { report.checks.map((check) => (
                          <div
                              key={ check.id }
                              className="grid grid-cols-[auto_minmax(0,1fr)] gap-3 py-4 px-5 border-b border-gray-200 last:border-0 dark:border-neutral-800"
                          >
                            <Icon
                                name={ CHECK_ICON[check.state] }
                                size={ 18 }
                                className={ cx("flex-none mt-0.5", CHECK_ICON_TONE[check.state]) }
                            />
                            <div className="min-w-0 flex flex-col gap-1">
                              <span className="text-sm font-medium">{ tKey(`atsCheck.${ check.id }`) }</span>
                              <span className="text-sm text-gray-500 max-w-[70ch] text-pretty dark:text-neutral-400">
                        { check.detail }
                      </span>
                              { check.fix ? (
                                  <p className="flex gap-2 items-baseline text-sm bg-gray-50 border border-gray-200 rounded-md py-2 px-3 mt-1 max-w-[70ch] dark:bg-neutral-800 dark:border-neutral-700">
                          <span className="flex-none text-xs uppercase tracking-wide text-gray-400 dark:text-neutral-500">
                            { t("atsCheck.fix") }
                          </span>
                                    <span>{ check.fix }</span>
                                  </p>
                              ) : null }
                            </div>
                          </div>
                      )) }
                    </Panel>

                    { report.keywords.length > 0 ? (
                        <Panel
                            title={ t("resume.keywords.title") }
                            description={ t("resume.keywords.body") }
                            flush
                        >
                          <div className="overflow-x-auto">
                            <table className="w-full text-sm border-collapse">
                              <thead>
                              <tr>
                                <th
                                    scope="col"
                                    className="py-2 px-3 text-left text-xs font-medium text-gray-500 border-b border-gray-200 dark:text-neutral-400 dark:border-neutral-800"
                                >
                                  { t("resume.keywords.term") }
                                </th>
                                <th
                                    scope="col"
                                    className="py-2 px-3 text-right text-xs font-medium tabular-nums text-gray-500 border-b border-gray-200 dark:text-neutral-400 dark:border-neutral-800"
                                >
                                  { t("resume.keywords.inPosting") }
                                </th>
                                <th
                                    scope="col"
                                    className="py-2 px-3 text-right text-xs font-medium tabular-nums text-gray-500 border-b border-gray-200 dark:text-neutral-400 dark:border-neutral-800"
                                >
                                  { t("resume.keywords.inResume") }
                                </th>
                              </tr>
                              </thead>
                              <tbody>
                              { report.keywords.map((kw) => (
                                  <tr key={ kw.term }>
                                    <th
                                        scope="row"
                                        className="py-2 px-3 text-left font-normal border-b border-gray-200 last:border-0 dark:border-neutral-800"
                                    >
                              <span className="flex items-center gap-2 font-mono text-sm">
                                { kw.term }
                                { kw.critical ? (
                                    <Pill tone="neutral">{ t("kind.must") }</Pill>
                                ) : null }
                              </span>
                                    </th>
                                    <td className="py-2 px-3 text-right tabular-nums border-b border-gray-200 last:border-0 dark:border-neutral-800">
                                      { kw.inPosting }
                                    </td>
                                    <td className="py-2 px-3 text-right tabular-nums border-b border-gray-200 last:border-0 dark:border-neutral-800">
                                      { kw.inResume > 0 ? (
                                          <Pill tone="ok" icon="check">
                                            { kw.inResume }
                                          </Pill>
                                      ) : (
                                          <Pill tone={ kw.critical ? "bad" : "neutral" } icon="close">
                                            { t("resume.keywords.missing") }
                                          </Pill>
                                      ) }
                                    </td>
                                  </tr>
                              )) }
                              </tbody>
                            </table>
                          </div>
                        </Panel>
                    ) : null }
                  </>
              ) : (
                  <Panel flush>
                    <EmptyState
                        icon="file"
                        title={ t("resume.run") }
                        body={ t("resume.subtitle") }
                        hint={ jobId ? undefined : t("resume.against.hint") }
                        action={
                          <Button variant="primary" loading={ running } onClick={ () => void run() }>
                            { t("resume.run") }
                          </Button>
                        }
                    />
                  </Panel>
              ) }
            </>
        ) }
      </>
  );
}

function PasteForm({
  initial,
  onSave,
  onCancel,
}: {
  initial: string
  onSave: (text: string, source?: ResumeSource) => Promise<void>
  onCancel?: () => void
}) {
  const [text, setText] = useState(initial);
  const [source, setSource] = useState<ResumeSource | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);

  async function handleFile(file: File | undefined) {
    if (!file) return;
    setUploadError(null);
    setUploading(true);
    try {
      const { text: extracted, layout } = await extractPdf(file);
      setText(extracted);
      setSource({ filename: file.name, format: "pdf", layout });
    }
    catch (err) {
      setUploadError(
          err instanceof PdfExtractionError ? err.message : t("resume.upload.error"),
      );
    }
    finally {
      setUploading(false);
    }
  }

  return (
      <form
          className="flex flex-col gap-3"
          onSubmit={ (e) => {
            e.preventDefault();
            if (!text.trim()) return;
            setSaving(true);
            void onSave(text.trim(), source ?? undefined).finally(() => setSaving(false));
          } }
      >
        <Field label={ t("resume.paste.label") } hint={ t("resume.empty.body") }>
          { (id) => (
              <Textarea
                  id={ id }
                  rows={ 14 }
                  value={ text }
                  placeholder={ t("resume.paste.placeholder") }
                  onChange={ (e) => {
                    setText(e.target.value);
                    setSource(null);
                  } }
              />
          ) }
        </Field>

        <div className="flex items-center gap-3">
          <input
              ref={ fileInput }
              type="file"
              accept="application/pdf,.pdf"
              className="sr-only"
              onChange={ (e) => {
                void handleFile(e.target.files?.[0]);
                e.target.value = "";
              } }
          />
          <Button
              type="button"
              size="sm"
              icon="file"
              loading={ uploading }
              onClick={ () => fileInput.current?.click() }
          >
            { uploading ? t("resume.upload.running") : t("resume.upload.action") }
          </Button>
          { source ? (
              <Pill tone="ok" icon="check">
                { source.filename }
              </Pill>
          ) : (
              <span className="text-sm text-gray-400 dark:text-neutral-500">
            { t("resume.upload.hint") }
          </span>
          ) }
        </div>
        { uploadError ? (
            <p className="text-sm text-red-600 -mt-1 dark:text-red-400">{ uploadError }</p>
        ) : null }

        <div className="flex gap-2 justify-end">
          { onCancel ? (
              <Button variant="ghost" onClick={ onCancel }>
                { t("resume.paste.cancel") }
              </Button>
          ) : null }
          <Button type="submit" variant="primary" loading={ saving } disabled={ !text.trim() }>
            { t("resume.paste.save") }
          </Button>
        </div>
      </form>
  );
}
