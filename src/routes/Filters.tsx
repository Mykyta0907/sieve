import { useState } from "react";
import type { BlockerKind, Profile as ProfileT, Rule, RuleAction } from "../api/types";
import { Icon } from "../components/ui/icon.tsx";
import { Button } from "../components/ui/button.tsx";
import { EmptyState } from "../components/ui/empty-state.tsx";
import { Field } from "../components/ui/field";
import { IconButton } from "../components/ui/icon-button.tsx";
import { PageHead } from "../components/ui/page-head.tsx";
import { Panel } from "../components/ui/panel.tsx";
import { Pill } from "../components/ui/pill.tsx";
import { Select, Input } from "../components/ui/input.tsx";
import { SaveBar } from "../components/widgets/savebar.tsx";
import { t, tKey } from "../i18n";
import { cx } from "../lib/cx";
import { uniqueSlug } from "../lib/id";
import { pushToast, saveProfile, useAppState } from "../store/store";
import { SignInGate } from "../components/widgets/sign-in-gate";


const KINDS: BlockerKind[] = [
  "language",
  "experience",
  "location",
  "authorization",
  "education",
  "other",
];
const ACTIONS: RuleAction[] = [
  "skip",
  "flag",
];

export function Filters() {
  const { profile, session } = useAppState();
  const [draft, setDraft] = useState<ProfileT | null>(profile);
  const [saving, setSaving] = useState(false);

  const [syncedFrom, setSyncedFrom] = useState(profile);
  if (profile !== syncedFrom) {
    setSyncedFrom(profile);
    setDraft(profile);
  }

  if (!draft || !profile) {
    if (!session) return <SignInGate icon="filter" />;
    return (
        <Panel flush>
          <EmptyState icon="filter" title={ t("common.loading") } body="" />
        </Panel>
    );
  }

  const dirty = JSON.stringify(draft.rules) !== JSON.stringify(profile.rules);
  const update = (rules: Rule[]) => setDraft({ ...draft, rules });
  const enabledCount = draft.rules.filter((r) => r.enabled).length;

  async function handleSave() {
    if (!draft) return;
    setSaving(true);
    try {
      await saveProfile(draft);
      pushToast(t("filters.title"), "ok");
    }
    catch {
    }
    finally {
      setSaving(false);
    }
  }

  return (
      <>
        <PageHead title={ t("filters.title") } subtitle={ t("filters.subtitle") } />

        <Panel
            title={ t("filters.panel.title") }
            description={ t("filters.panel.count", {
              enabled: enabledCount,
              total: draft.rules.length,
            }) }
            flush
        >
          { draft.rules.length === 0 ? (
              <EmptyState
                  icon="filter"
                  title={ t("filters.empty.title") }
                  body={ t("filters.empty.body") }
              />
          ) : (
              draft.rules.map((rule) => (
                  <div
                      key={ rule.id }
                      className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4 py-4 px-5 border-b border-gray-200 last:border-0 dark:border-neutral-800"
                  >
                    <label className="relative inline-flex flex-none w-9 h-5">
                      <input
                          type="checkbox"
                          className="peer absolute inset-0 opacity-0 m-0 cursor-pointer"
                          checked={ rule.enabled }
                          aria-label={ t("filters.enable", { label: rule.label }) }
                          onChange={ (e) =>
                              update(
                                  draft.rules.map((r) =>
                                      r.id === rule.id ? { ...r, enabled: e.target.checked } : r,
                                  ),
                              )
                          }
                      />
                      <span className="w-full h-full rounded-full bg-gray-200 border border-gray-300 transition-colors duration-200 ease-out peer-checked:bg-amber-100 peer-checked:border-amber-300 peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-amber-500 peer-focus-visible:outline-offset-2 dark:bg-neutral-700 dark:border-neutral-600 dark:peer-checked:bg-amber-900 dark:peer-checked:border-amber-700" />
                      <span className="absolute top-[3px] left-[3px] w-3.5 h-3.5 rounded-full bg-gray-500 transition-transform duration-200 ease-out peer-checked:translate-x-4 peer-checked:bg-amber-600 dark:peer-checked:bg-amber-400" />
                    </label>

                    <div className={ cx("min-w-0 flex flex-col gap-1", !rule.enabled && "opacity-55") }>
                      <span className="text-sm font-medium">{ rule.label }</span>
                      <div className="flex items-center gap-2 flex-wrap text-sm text-gray-500 dark:text-neutral-400">
                        <Pill tone={ rule.action === "skip" ? "bad" : "warn" } icon="filter">
                          { rule.action === "skip"
                              ? t("filters.action.skip")
                              : t("filters.action.flag") }
                        </Pill>
                        <span>{ tKey(`blockerKind.${ rule.kind }`) }</span>
                        <span className="text-gray-300 dark:text-neutral-600">·</span>
                        <span>
                    { rule.hits > 0
                        ? t("filters.hits", { count: rule.hits })
                        : t("filters.hitsNone") }
                  </span>
                      </div>
                      <div className="flex gap-1 flex-wrap">
                        { rule.terms.map((term) => (
                            <Pill key={ term } tone="neutral" mono>
                              { term }
                            </Pill>
                        )) }
                      </div>
                    </div>

                    <IconButton
                        icon="trash"
                        label={ t("filters.remove", { label: rule.label }) }
                        onClick={ () => update(draft.rules.filter((r) => r.id !== rule.id)) }
                    />
                  </div>
              ))
          ) }

          <AddRule
              onAdd={ (rule) => update([
                ...draft.rules,
                rule,
              ]) }
              existingIds={ draft.rules.map((r) => r.id) }
          />
        </Panel>

        { dirty ? (
            <SaveBar
                message={ t("filters.subtitle") }
                cancelLabel={ t("common.cancel") }
                saveLabel={ t("common.save") }
                saving={ saving }
                onCancel={ () => setDraft(profile) }
                onSave={ () => void handleSave() }
            />
        ) : null }
      </>
  );
}

function AddRule({
  onAdd,
  existingIds,
}: {
  onAdd: (rule: Rule) => void
  existingIds: string[]
}) {
  const [label, setLabel] = useState("");
  const [kind, setKind] = useState<BlockerKind>("language");
  const [action, setAction] = useState<RuleAction>("skip");
  const [terms, setTerms] = useState("");

  function submit() {
    const trimmedLabel = label.trim();
    const parsedTerms = terms
    .split(",")
    .map((term) => term.trim())
    .filter(Boolean);
    if (!trimmedLabel || parsedTerms.length === 0) return;

    const id = uniqueSlug(trimmedLabel, existingIds, "rule");

    onAdd({ id, label: trimmedLabel, kind, action, terms: parsedTerms, enabled: true, hits: 0 });
    setLabel("");
    setTerms("");
  }

  return (
      <form
          className="flex flex-col gap-3 py-5 px-5 border-t border-gray-200 bg-gray-50 dark:border-neutral-800 dark:bg-neutral-800/60"
          onSubmit={ (e) => {
            e.preventDefault();
            submit();
          } }
      >
        <div className="grid grid-cols-1 sm:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,1fr)] gap-3">
          <Field label={ t("filters.add.label") }>
            { (id) => (
                <Input
                    id={ id }
                    value={ label }
                    placeholder={ t("filters.add.labelPlaceholder") }
                    onChange={ (e) => setLabel(e.target.value) }
                />
            ) }
          </Field>
          <Field label={ t("filters.add.kind") }>
            { (id) => (
                <Select id={ id } value={ kind } onChange={ (e) => setKind(e.target.value as BlockerKind) }>
                  { KINDS.map((k) => (
                      <option key={ k } value={ k }>
                        { tKey(`blockerKind.${ k }`) }
                      </option>
                  )) }
                </Select>
            ) }
          </Field>
          <Field label={ t("filters.add.action") }>
            { (id) => (
                <Select
                    id={ id }
                    value={ action }
                    onChange={ (e) => setAction(e.target.value as RuleAction) }
                >
                  { ACTIONS.map((a) => (
                      <option key={ a } value={ a }>
                        { a === "skip" ? t("filters.action.skip") : t("filters.action.flag") }
                      </option>
                  )) }
                </Select>
            ) }
          </Field>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-end">
          <Field
              label={ t("filters.add.terms") }
              hint={ t("filters.add.termsHint") }
              className="flex-1 min-w-0"
          >
            { (id) => (
                <Input
                    id={ id }
                    value={ terms }
                    placeholder={ t("filters.add.termsPlaceholder") }
                    onChange={ (e) => setTerms(e.target.value) }
                />
            ) }
          </Field>
          <Button type="submit" disabled={ !label.trim() || !terms.trim() }>
            <Icon name="plus" />
            { t("filters.add.submit") }
          </Button>
        </div>
      </form>
  );
}
