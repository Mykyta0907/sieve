import { useState } from 'react'
import type { Profile as ProfileT, Skill, SkillCategory, SkillLevel } from '../api/types'
import { Icon } from '../components/Icon'
import {
  Button,
  EmptyState,
  Field,
  IconButton,
  Input,
  PageHead,
  Panel,
  SaveBar,
  Select,
} from '../components/ui'
import { t, tKey } from '../i18n'
import { pushToast, saveProfile, useAppState } from '../store/store'

const CATEGORIES: SkillCategory[] = [
  'language',
  'frontend',
  'backend',
  'data',
  'infra',
  'tooling',
]
const LEVELS: SkillLevel[] = ['learning', 'working', 'strong', 'expert']

export function Profile() {
  const { profile } = useAppState()
  const [draft, setDraft] = useState<ProfileT | null>(profile)
  const [saving, setSaving] = useState(false)

  // Adopt the server copy whenever it changes identity (first load, or a save).
  // Adjusting state during render is the supported pattern here; an effect would
  // render the stale draft once first.
  const [syncedFrom, setSyncedFrom] = useState(profile)
  if (profile !== syncedFrom) {
    setSyncedFrom(profile)
    setDraft(profile)
  }

  if (!draft || !profile) {
    return (
      <Panel flush>
        <EmptyState icon="user" title={t('common.loading')} body="" />
      </Panel>
    )
  }

  const dirty = JSON.stringify(draft) !== JSON.stringify(profile)

  const update = (patch: Partial<ProfileT>) => setDraft({ ...draft, ...patch })

  async function handleSave() {
    if (!draft) return
    setSaving(true)
    try {
      await saveProfile(draft)
      pushToast(t('profile.title'), 'ok')
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      <PageHead title={t('profile.title')} subtitle={t('profile.subtitle')} />

      <Panel
        title={t('profile.skills.title')}
        description={t('profile.skills.count', { count: draft.skills.length })}
        flush
      >
        {draft.skills.length === 0 ? (
          <EmptyState
            icon="user"
            title={t('profile.skills.empty.title')}
            body={t('profile.skills.empty.body')}
          />
        ) : (
          CATEGORIES.map((category) => {
            const rows = draft.skills.filter((s) => s.category === category)
            if (rows.length === 0) return null
            return (
              <div key={category} className="border-t border-gray-200 first:border-t-0 dark:border-neutral-800">
                <h3 className="py-3 px-5 bg-gray-50 text-sm font-medium text-gray-500 dark:bg-neutral-800/60 dark:text-neutral-400">
                  {tKey(`category.${category}`)}
                </h3>
                {rows.map((skillRow) => (
                  <SkillRow
                    key={skillRow.id}
                    skill={skillRow}
                    onChange={(next) =>
                      update({
                        skills: draft.skills.map((s) => (s.id === next.id ? next : s)),
                      })
                    }
                    onRemove={() =>
                      update({ skills: draft.skills.filter((s) => s.id !== skillRow.id) })
                    }
                  />
                ))}
              </div>
            )
          })
        )}
        <AddSkill
          onAdd={(skill) => update({ skills: [...draft.skills, skill] })}
          existingIds={draft.skills.map((s) => s.id)}
        />
      </Panel>

      {dirty ? (
        <SaveBar
          message={t('profile.subtitle')}
          cancelLabel={t('common.cancel')}
          saveLabel={t('common.save')}
          saving={saving}
          onCancel={() => setDraft(profile)}
          onSave={() => void handleSave()}
        />
      ) : null}
    </>
  )
}

function SkillRow({
  skill,
  onChange,
  onRemove,
}: {
  skill: Skill
  onChange: (next: Skill) => void
  onRemove: () => void
}) {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_auto] sm:grid-cols-[minmax(0,1fr)_8.5rem_5.5rem_2rem] items-center gap-3 py-2 pr-3 pl-5 border-b border-gray-200 last:border-0 dark:border-neutral-800">
      <span className="text-sm font-medium">{skill.name}</span>
      <Select
        className="col-span-2 sm:col-span-1"
        value={skill.level}
        aria-label={`${t('profile.skills.level')} — ${skill.name}`}
        onChange={(e) => onChange({ ...skill, level: e.target.value as SkillLevel })}
      >
        {LEVELS.map((level) => (
          <option key={level} value={level}>
            {tKey(`level.${level}`)}
          </option>
        ))}
      </Select>
      <Input
        className="tabular-nums col-span-2 sm:col-span-1"
        type="number"
        min={0}
        max={40}
        value={skill.years}
        aria-label={`${t('profile.skills.years')} — ${skill.name}`}
        onChange={(e) => onChange({ ...skill, years: Number(e.target.value) || 0 })}
      />
      <IconButton
        icon="trash"
        label={t('profile.skills.remove', { name: skill.name })}
        onClick={onRemove}
      />
    </div>
  )
}

function AddSkill({
  onAdd,
  existingIds,
}: {
  onAdd: (skill: Skill) => void
  existingIds: string[]
}) {
  const [name, setName] = useState('')
  const [level, setLevel] = useState<SkillLevel>('working')
  const [category, setCategory] = useState<SkillCategory>('frontend')
  const [years, setYears] = useState(1)

  function submit() {
    const trimmed = name.trim()
    if (!trimmed) return
    let id = trimmed.toLowerCase().replace(/[^a-z0-9]+/g, '-')
    while (existingIds.includes(id)) id = `${id}-1`
    onAdd({ id, name: trimmed, level, years, category })
    setName('')
    setYears(1)
  }

  return (
    <form
      className="grid grid-cols-1 sm:grid-cols-[minmax(0,1fr)_8.5rem_5.5rem_auto] items-end gap-3 py-4 px-5 border-t border-gray-200 bg-gray-50 dark:border-neutral-800 dark:bg-neutral-800/60"
      onSubmit={(e) => {
        e.preventDefault()
        submit()
      }}
    >
      <Field label={t('profile.skills.name')}>
        {(id) => (
          <Input
            id={id}
            value={name}
            placeholder="GraphQL"
            onChange={(e) => setName(e.target.value)}
          />
        )}
      </Field>
      <Field label={t('profile.skills.level')}>
        {(id) => (
          <Select
            id={id}
            value={level}
            onChange={(e) => setLevel(e.target.value as SkillLevel)}
          >
            {LEVELS.map((l) => (
              <option key={l} value={l}>
                {tKey(`level.${l}`)}
              </option>
            ))}
          </Select>
        )}
      </Field>
      <Field label={t('profile.skills.years')}>
        {(id) => (
          <Input
            id={id}
            type="number"
            min={0}
            max={40}
            value={years}
            onChange={(e) => setYears(Number(e.target.value) || 0)}
          />
        )}
      </Field>
      <div className="flex gap-2 items-end">
        <Field label={t('category.frontend')} hideLabel>
          {(id) => (
            <Select
              id={id}
              value={category}
              aria-label={t('category.frontend')}
              onChange={(e) => setCategory(e.target.value as SkillCategory)}
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {tKey(`category.${c}`)}
                </option>
              ))}
            </Select>
          )}
        </Field>
        <Button type="submit" disabled={!name.trim()}>
          <Icon name="plus" />
          {t('profile.skills.add')}
        </Button>
      </div>
    </form>
  )
}
