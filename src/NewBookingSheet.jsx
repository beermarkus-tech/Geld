import { useMemo, useState } from 'react'

import Listbox from './Listbox'
import TagEditor from './TagEditor'
import TagPill from './TagPill'
import { RETIRED_SUBCATS } from './lib/categoryOrder'
import { signedForSides } from './lib/sign'
import { qualifiedTagName } from './lib/tagStyle'

// Phone only (Dec 2026, Markus): "+ Neue Buchung" opens this full-screen form instead of adding an
// empty grid row, and a double-tap on a booking opens it for that booking — every field on one screen,
// no sideways swiping. The tablet keeps the grid. A new booking is saved without a split (splitting
// stays in the grid); for a split booking the form leaves Kategorie and Tags to the grid's lines.
// Buttons on top, as in every popup of this app (nothing can cover them). Bigger text and fields
// than the rest of the app: it is a phone screen made for the thumb.
//
// Props: accounts, categories, tags, recentTagValues, onCreateTag (TagEditor's), initial
// ({ date, fromAccountId, toAccountId, displayLabel, detail, categoryId, tagIds, amountCents }),
// editing (true for an existing booking), splitCount (its number of lines when split, else 0),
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
  'mt-1 min-h-12 w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 text-lg text-[var(--color-text)] focus:border-[var(--color-computed)] focus:outline-none'
const labelClass = 'block text-sm font-medium text-[var(--color-text-muted)]'

// "12,50" for 1250 / -1250 (the form always shows the amount without sign; the side gives the sign).
const centsToInput = (c) => (c == null || c === 0 ? '' : (Math.abs(c) / 100).toFixed(2).replace('.', ','))

export default function NewBookingSheet({ accounts, categories, tags, recentTagValues, onCreateTag, initial, editing = false, splitCount = 0, onSave, onClose }) {
  const split = splitCount > 1
  const initialGroup = initial.categoryId ? (categories.find((c) => c.id === initial.categoryId)?.parentCategoryId ?? '') : ''
  const [date, setDate] = useState(initial.date)
  const [fromId, setFromId] = useState(initial.fromAccountId ?? '')
  const [toId, setToId] = useState(initial.toAccountId ?? '')
  const [label, setLabel] = useState(initial.displayLabel ?? '')
  const [amountText, setAmountText] = useState(centsToInput(initial.amountCents))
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

  const err = (show, text) => tried && show && <p className="mt-1 text-sm text-[var(--color-alert)]">{text}</p>

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-[var(--color-bg)] text-[var(--color-text)]" role="dialog" aria-label={editing ? 'Buchung bearbeiten' : 'Neue Buchung'}>
      <div className="flex shrink-0 items-center gap-2 border-b border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2">
        <button type="button" onClick={onClose} className="rounded px-2 py-2 text-base text-[var(--color-text-muted)]">
          Abbrechen
        </button>
        <h2 className="flex-1 text-center text-lg font-semibold">{editing ? 'Bearbeiten' : 'Neue Buchung'}</h2>
        <button
          type="button"
          onClick={save}
          className={'rounded-lg px-4 py-2 text-base font-medium text-white ' + (canSave ? 'bg-[var(--color-computed)]' : 'bg-[var(--color-computed)] opacity-50')}
        >
          Speichern
        </button>
      </div>

      <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-4 py-4 pb-32">
        <label className="block">
          <span className={labelClass}>Datum</span>
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className={fieldClass} />
          {err(badDate, 'Bitte ein Datum wählen.')}
        </label>

        <div>
          <span className={labelClass}>Von Konto (Abfluss)</span>
          <Listbox value={fromId} onChange={setFromId} options={fromOptions} placeholder="– keins –" searchable large />
        </div>
        <div>
          <span className={labelClass}>Nach Konto (Zufluss)</span>
          <Listbox value={toId} onChange={setToId} options={toOptions} placeholder="– keins –" searchable large />
          {err(noAccount, 'Bitte mindestens ein Konto wählen.')}
          {sameAccount && <p className="mt-1 text-sm text-[var(--color-alert)]">Von und Nach sind dasselbe Konto.</p>}
        </div>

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
          {signHint && <p className="mt-1 text-sm text-[var(--color-text-muted)]">Wird gebucht als {signHint}</p>}
          {split && <p className="mt-1 text-sm text-[var(--color-text-muted)]">Aufgeteilt: eine Änderung landet in der letzten Position.</p>}
        </label>

        {split ? (
          <p className="rounded-lg border border-dashed border-[var(--color-border)] px-3 py-2 text-base text-[var(--color-text-muted)]">
            Aufgeteilt in {splitCount} Positionen – Kategorie und Tags stehen bei den Positionen in der Tabelle.
          </p>
        ) : (
          <>
            <div>
              <span className={labelClass}>Kategorie</span>
              <Listbox value={groupId} onChange={pickGroup} options={groupOptions} placeholder="– keine –" searchable large />
            </div>
            <div>
              <span className={labelClass}>Unterkategorie</span>
              <Listbox value={categoryId} onChange={pickSubcat} options={subcatOptions} placeholder="– keine –" searchable large />
            </div>
          </>
        )}

        <label className="block">
          <span className={labelClass}>Details</span>
          <input type="text" value={detail} onChange={(e) => setDetail(e.target.value)} className={fieldClass} autoComplete="off" />
        </label>

        {!split && (
        <div>
          <span className={labelClass}>Tags</span>
          {tagsOpen ? (
            <div className="phone-form-tags mt-1">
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
              className="mt-1 flex min-h-12 w-full flex-wrap items-center gap-1.5 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 text-left"
            >
              {tagIds.length === 0 && <span className="text-lg text-[var(--color-text-muted)]">+ Tag hinzufügen</span>}
              {tagIds.map((id) => (
                <TagPill key={id} tag={tagById[id]} size="md">
                  {qualifiedTagName(tagById[id], tagById) || id}
                </TagPill>
              ))}
            </button>
          )}
        </div>
        )}
      </div>
    </div>
  )
}
