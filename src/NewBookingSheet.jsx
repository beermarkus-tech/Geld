import { useMemo, useState } from 'react'

import Listbox from './Listbox'
import TagEditor from './TagEditor'
import TagPill from './TagPill'
import { RETIRED_SUBCATS } from './lib/categoryOrder'
import { signedForSides } from './lib/sign'
import { qualifiedTagName } from './lib/tagStyle'

// Phone only (Dec 2026, Markus): "+ Neue Buchung" opens this full-screen form instead of adding an
// empty grid row — every field of a booking on one screen, no sideways swiping. The tablet keeps the
// grid row. Saving writes one booking (no split; splitting stays in the grid). Buttons on top, as in
// every popup of this app (nothing can cover them).
//
// Props: accounts, categories, tags, recentTagValues, onCreateTag (TagEditor's), initial
// ({ date, fromAccountId, displayLabel, detail, categoryId, tagIds } — from the active filters),
// onSave(fields) and onClose().

// "12,50", "-12,50", "1.234,56", "1234.56", "12 €" → cents; null when it is no number.
export function parseAmount(s) {
  let t = String(s ?? '').trim().replace(/[€\s]/g, '')
  if (t === '' || t === '-' || t === '+') return null
  if (t.includes(',')) t = t.replace(/\./g, '').replace(',', '.')
  else if (/^-?\d{1,3}(\.\d{3})+$/.test(t)) t = t.replace(/\./g, '')
  const f = Number(t)
  return Number.isFinite(f) ? Math.round(f * 100) : null
}

const fieldClass =
  'mt-0.5 w-full rounded border border-[var(--color-border)] bg-[var(--color-bg)] px-2 py-1.5 text-base text-[var(--color-text)]'
const labelClass = 'block text-xs font-medium text-[var(--color-text-muted)]'

export default function NewBookingSheet({ accounts, categories, tags, recentTagValues, onCreateTag, initial, onSave, onClose }) {
  const initialGroup = initial.categoryId ? (categories.find((c) => c.id === initial.categoryId)?.parentCategoryId ?? '') : ''
  const [date, setDate] = useState(initial.date)
  const [fromId, setFromId] = useState(initial.fromAccountId ?? '')
  const [toId, setToId] = useState('')
  const [label, setLabel] = useState(initial.displayLabel ?? '')
  const [amountText, setAmountText] = useState('')
  const [groupId, setGroupId] = useState(initialGroup)
  const [categoryId, setCategoryId] = useState(initial.categoryId ?? '')
  const [detail, setDetail] = useState(initial.detail ?? '')
  const [tagIds, setTagIds] = useState(initial.tagIds ?? [])
  const [tagsOpen, setTagsOpen] = useState(false)
  const [tried, setTried] = useState(false)

  // Same account lists as the grid's Konto editor (KontoEditor.jsx).
  const accountList = (keep) => [
    { id: '', name: '– keins –' },
    ...accounts
      .filter(keep)
      .map((a) => ({ id: a.id, name: a.name ?? a.id }))
      .sort((a, b) => a.name.localeCompare(b.name)),
  ]
  const fromOptions = useMemo(() => accountList((a) => a.tracked !== false), [accounts]) // eslint-disable-line react-hooks/exhaustive-deps
  const toOptions = useMemo(() => accountList((a) => a.tracked !== false && a.group !== 'system'), [accounts]) // eslint-disable-line react-hooks/exhaustive-deps

  // Same category lists as the grid's category editor (CategoryEditor.jsx): without a Kategorie the
  // Unterkategorie list offers every Unterkategorie, and picking one fills in its Kategorie.
  const groupOptions = useMemo(
    () => [{ id: '', name: '– keine –' }, ...categories.filter((c) => c.parentCategoryId === null).map((g) => ({ id: g.id, name: g.name }))],
    [categories],
  )
  const subcatOptions = useMemo(() => {
    const leaves = categories.filter((c) => c.parentCategoryId && !RETIRED_SUBCATS.includes(c.name))
    if (groupId) return [{ id: '', name: '– keine –' }, ...leaves.filter((c) => c.parentCategoryId === groupId).map((c) => ({ id: c.id, name: c.name }))]
    const groupName = Object.fromEntries(categories.map((c) => [c.id, c.name]))
    return [
      { id: '', name: '– keine –' },
      ...leaves.map((c) => ({ id: c.id, name: `${c.name} (${groupName[c.parentCategoryId] ?? ''})` })).sort((a, b) => a.name.localeCompare(b.name, 'de')),
    ]
  }, [categories, groupId])

  const tagById = useMemo(() => Object.fromEntries(tags.map((t) => [t.id, t])), [tags])

  const cents = parseAmount(amountText)
  const noAccount = !fromId && !toId
  const sameAccount = fromId && fromId === toId
  const badAmount = cents === null
  const badDate = !/^\d{4}-\d{2}-\d{2}$/.test(date ?? '')
  const canSave = !noAccount && !sameAccount && !badAmount && !badDate
  const signed = cents === null ? null : signedForSides(cents, fromId || null, toId || null)
  const signHint = noAccount || cents === null ? null : fromId && toId ? 'Umbuchung' : fromId ? 'Ausgabe (−)' : 'Einnahme (+)'

  function save() {
    setTried(true)
    if (!canSave) return
    onSave({
      date,
      fromAccountId: fromId || null,
      toAccountId: toId || null,
      amountCents: signed,
      displayLabel: label.trim(),
      detail: detail.trim(),
      categoryId: categoryId || null,
      tagIds,
    })
  }

  function pickGroup(id) {
    setGroupId(id)
    if (categoryId && categories.find((c) => c.id === categoryId)?.parentCategoryId !== id) setCategoryId('')
  }
  function pickSubcat(id) {
    setCategoryId(id)
    const parent = categories.find((c) => c.id === id)?.parentCategoryId
    if (parent) setGroupId(parent)
  }

  const err = (show, text) => tried && show && <p className="mt-0.5 text-xs text-[var(--color-alert)]">{text}</p>

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-[var(--color-bg)] text-[var(--color-text)]" role="dialog" aria-label="Neue Buchung">
      <div className="flex shrink-0 items-center gap-2 border-b border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2">
        <button type="button" onClick={onClose} className="rounded px-2 py-1.5 text-sm text-[var(--color-text-muted)]">
          Abbrechen
        </button>
        <h2 className="flex-1 text-center text-base font-semibold">Neue Buchung</h2>
        <button
          type="button"
          onClick={save}
          className={'rounded-md px-3 py-1.5 text-sm font-medium text-white ' + (canSave ? 'bg-[var(--color-computed)]' : 'bg-[var(--color-computed)] opacity-50')}
        >
          Speichern
        </button>
      </div>

      <div className="min-h-0 flex-1 space-y-3 overflow-y-auto px-3 py-3 pb-24">
        <label className="block">
          <span className={labelClass}>Datum</span>
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className={fieldClass} />
          {err(badDate, 'Bitte ein Datum wählen.')}
        </label>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <span className={labelClass}>Von Konto (Abfluss)</span>
            <Listbox value={fromId} onChange={setFromId} options={fromOptions} placeholder="– keins –" searchable />
          </div>
          <div>
            <span className={labelClass}>Nach Konto (Zufluss)</span>
            <Listbox value={toId} onChange={setToId} options={toOptions} placeholder="– keins –" searchable />
          </div>
        </div>
        {err(noAccount, 'Bitte mindestens ein Konto wählen.')}
        {sameAccount && <p className="text-xs text-[var(--color-alert)]">Von und Nach sind dasselbe Konto.</p>}

        <label className="block">
          <span className={labelClass}>Empfänger</span>
          <input type="text" value={label} onChange={(e) => setLabel(e.target.value)} className={fieldClass} autoComplete="off" />
        </label>

        <label className="block">
          <span className={labelClass}>Betrag (€)</span>
          <input
            type="text"
            inputMode="decimal"
            value={amountText}
            onChange={(e) => setAmountText(e.target.value)}
            placeholder="0,00"
            className={fieldClass + ' text-right tabular-figure'}
            autoComplete="off"
          />
          {err(badAmount, 'Bitte einen Betrag eingeben, z. B. 12,50.')}
          {signHint && <p className="mt-0.5 text-xs text-[var(--color-text-muted)]">Wird gebucht als {signHint}</p>}
        </label>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <span className={labelClass}>Kategorie</span>
            <Listbox value={groupId} onChange={pickGroup} options={groupOptions} placeholder="– keine –" searchable />
          </div>
          <div>
            <span className={labelClass}>Unterkategorie</span>
            <Listbox value={categoryId} onChange={pickSubcat} options={subcatOptions} placeholder="– keine –" searchable />
          </div>
        </div>

        <label className="block">
          <span className={labelClass}>Details</span>
          <input type="text" value={detail} onChange={(e) => setDetail(e.target.value)} className={fieldClass} autoComplete="off" />
        </label>

        <div>
          <span className={labelClass}>Tags</span>
          {tagsOpen ? (
            <div className="mt-0.5">
              <TagEditor
                data={{ lines: [{ tags: tagIds }] }}
                tags={tags}
                recentTagValues={recentTagValues}
                initialTagIds={tagIds}
                onApply={(_data, ids) => setTagIds(ids)}
                onCreateTag={onCreateTag}
                onTabAddRow={() => {}}
                api={{ stopEditing: () => setTagsOpen(false) }}
              />
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setTagsOpen(true)}
              className="mt-0.5 flex min-h-[2.4rem] w-full flex-wrap items-center gap-1 rounded border border-[var(--color-border)] bg-[var(--color-bg)] px-2 py-1 text-left"
            >
              {tagIds.length === 0 && <span className="text-sm text-[var(--color-text-muted)]">+ Tag hinzufügen</span>}
              {tagIds.map((id) => (
                <TagPill key={id} tag={tagById[id]}>
                  {qualifiedTagName(tagById[id], tagById) || id}
                </TagPill>
              ))}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
