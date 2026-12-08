import { useEffect, useMemo, useState } from 'react'

import Listbox from './Listbox'
import ui from './lib/uiState'

import { centsToWholeEuro, parseWholeEuroInput } from './lib/format'

// Verlauf on the phone (Nov 2026, Markus — Pixel 7): one month at a time instead of the
// 12-column grid. Same rows as the grid (Verlauf's rowData), so the figures are the
// grid's: per category Plan1 (editable where the grid lets you edit it), Gebucht (what
// was really booked, coloured like the grid's Plan1 check) and Prog. Split lines show
// under their category once it is opened (▸). Tapping Gebucht opens those bookings in
// Konten. ◀ ▶ switch the month; the checkbox ticks the month off, like the grid header.
// Dec 2026 (Markus, mockups/mockup-verlauf-phone.*): two switches on top — Monat | Kategorie
// (Kategorie = one category/pot, January to December, with a year total; ‹ › step through the
// categories, a tap on the name opens a searchable list; chips pick Gesamt or one split line) and
// Plan1 | Plan0 (the first figure column shows that plan, Plan0 grey and editable too; Gebucht's
// colour always checks against Plan1, as in the grid).
const COLS = 'grid grid-cols-[minmax(0,1fr)_4.75rem_4.5rem_4rem] items-center gap-x-2'
const MONTHS = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember']
const SECTION_TINT = { einnahmen: '--color-income-tint', ausgaben: '--color-alert-tint', ruecklagen: '--color-savings-tint', anlage: '--color-anlage-tint' }

const euro = (cents) => (cents === 0 ? '–' : centsToWholeEuro(cents))
const CHECK_COLOR = { ok: 'var(--color-plan-ok)', off: 'var(--color-plan-off)' }

function PlanInput({ cents, onSave, small = false, muted = false, label = 'Plan1' }) {
  const shown = cents === 0 ? '' : centsToWholeEuro(cents)
  const [text, setText] = useState(shown)
  const [editing, setEditing] = useState(false)
  useEffect(() => {
    if (!editing) setText(shown)
  }, [shown, editing])
  function commit() {
    setEditing(false)
    const next = text.trim() === '' ? 0 : parseWholeEuroInput(text)
    if (next === null || next === cents) setText(shown)
    else onSave(next)
  }
  return (
    <input
      type="text"
      inputMode="decimal"
      value={text}
      placeholder="0"
      aria-label={label}
      onFocus={(e) => {
        setEditing(true)
        e.currentTarget.select()
      }}
      onChange={(e) => setText(e.target.value)}
      onBlur={commit}
      onKeyDown={(e) => {
        if (e.key === 'Enter') e.currentTarget.blur()
        else if (e.key === 'Escape') {
          setText(shown)
          setEditing(false)
          e.currentTarget.blur()
        }
      }}
      className={`tabular-figure w-full rounded border border-[var(--color-border)] bg-[var(--color-surface)] px-1.5 py-1 text-right ${small ? 'text-xs' : 'text-sm'} ${muted ? 'text-[var(--color-text-muted)]' : ''}`}
    />
  )
}

function Switch({ options, value, onChange, label }) {
  return (
    <div className="flex overflow-hidden rounded-md border border-[var(--color-border)] bg-[var(--color-surface)]" role="group" aria-label={label}>
      {options.map(([id, text]) => (
        <button
          key={id}
          type="button"
          aria-pressed={value === id}
          onClick={() => onChange(id)}
          className={`px-3 py-1.5 text-sm ${value === id ? 'bg-[var(--color-computed)] font-medium text-white' : 'text-[var(--color-text-muted)]'}`}
        >
          {text}
        </button>
      ))}
    </div>
  )
}

export default function VerlaufMonth({ rows, year, initialMonth, closedMonths, onToggleClosed, checkOf, onSave, onOpenBookings, onToggleBlock, nameOf, plan = 'plan1', onPlanChange }) {
  const [month, setMonth] = useState(initialMonth)
  const [mode, setModeState] = useState(() => (ui.get('verlauf', 'phoneMode') === 'category' ? 'category' : 'month'))
  const [catKey, setCatKeyState] = useState(() => ui.get('verlauf', 'phoneCategory'))
  const [lineId, setLineId] = useState(null) // null = Gesamt, else a split line's rowId
  const setMode = (m) => {
    setModeState(m)
    ui.set('verlauf', 'phoneMode', m)
  }
  const setCatKey = (k) => {
    setCatKeyState(k)
    setLineId(null)
    ui.set('verlauf', 'phoneCategory', k)
  }
  const i = month - 1
  const closed = closedMonths.includes(month)
  const isPlan0 = plan === 'plan0'
  const planLabel = isPlan0 ? 'Plan0' : 'Plan1'

  // One entry per category/pot: its Prog, Plan1 and Plan0 rows plus the shown split lines of each.
  const blocks = []
  for (const r of rows) {
    if (r.rowLabel === 'Prog') blocks.push({ key: `${r.targetKey}:${r.targetId}`, groupName: r.groupName, section: r.section, name: r.subcatName, prog: r, plan1: null, plan0: null, lines1: [], lines0: [] })
    else if (r.rowLabel === 'Plan1') blocks.at(-1).plan1 = r
    else if (r.rowLabel === 'Plan0') blocks.at(-1).plan0 = r
    else if (r.rowLabel === 'Plan1-breakdown' || r.rowLabel === 'Rollup' || r.rowLabel === 'Plan0-breakdown') (r.isPlan0 ? blocks.at(-1).lines0 : blocks.at(-1).lines1).push(r)
  }
  // The shown plan of a block: its row and its split lines (Plan0's while Plan0 is picked).
  const planOf = (b) => (isPlan0 ? b.plan0 : b.plan1)
  const linesOf = (b) => (isPlan0 ? b.lines0 : b.lines1)
  const groups = []
  for (const b of blocks) {
    if (groups.at(-1)?.name !== b.groupName) groups.push({ name: b.groupName, section: b.section, blocks: [] })
    groups.at(-1).blocks.push(b)
  }

  const booked = (row) => (row?.actuals ? row.actuals[i] : null)

  // Kategorie view: the picked block (else the first), the list for the picker.
  const cat = blocks.find((b) => b.key === catKey) ?? blocks[0] ?? null
  const catIndex = cat ? blocks.indexOf(cat) : -1
  const catOptions = useMemo(() => blocks.map((b) => ({ id: b.key, name: `${b.name} (${b.groupName})` })), [rows]) // eslint-disable-line react-hooks/exhaustive-deps
  const catPlan = cat ? planOf(cat) : null
  // Split lines are only built while their block is open: the Kategorie view opens it.
  useEffect(() => {
    if (mode === 'category' && catPlan?.rowHasBreakdown && !catPlan.blockExpanded) onToggleBlock(catPlan.blockKey, true)
  }, [mode, catPlan?.blockKey, catPlan?.rowHasBreakdown, catPlan?.blockExpanded]) // eslint-disable-line react-hooks/exhaustive-deps
  const catLines = cat ? linesOf(cat) : []
  const catLine = catLines.find((l) => l.rowId === lineId) ?? null

  function openMonth(m) {
    setMonth(m)
    setMode('month')
  }

  const header = (
    <div className="flex flex-wrap gap-2">
      <Switch label="Ansicht" options={[['month', 'Monat'], ['category', 'Kategorie']]} value={mode} onChange={setMode} />
      <Switch label="Plan" options={[['plan1', 'Plan1'], ['plan0', 'Plan0']]} value={plan} onChange={onPlanChange} />
    </div>
  )
  const colHead = (first) => (
    <div className={`${COLS} px-1 text-xs text-[var(--color-text-muted)]`}>
      <span>{first}</span>
      <span className={`text-right ${isPlan0 ? 'font-semibold' : ''}`}>{planLabel}</span>
      <span className="text-right">Gebucht</span>
      <span className="text-right">Prog</span>
    </div>
  )

  if (mode === 'category') {
    // The row whose months are shown: one split line, or the category itself.
    const shown = catLine ?? catPlan
    const editable = shown && shown.rowLabel !== 'Rollup' && !(shown === catPlan && catPlan.rowHasBreakdown)
    // Gebucht and its colour: the line's own (Plan1 lines carry them), else the category's Plan1 row.
    const checkRow = catLine ? (catLine.actuals ? catLine : null) : cat?.plan1
    const sum = (a) => (a ? a.reduce((x, y) => x + y, 0) : 0)
    const today = new Date()
    const currentMonth = year === today.getFullYear() ? today.getMonth() + 1 : null
    return (
      <div className="flex flex-col gap-3 px-4 py-3">
        <div className="sticky top-0 z-10 -mx-4 flex flex-col gap-2 border-b border-[var(--color-border)] bg-[var(--color-bg)] px-4 py-2">
          {header}
          {cat && (
            <div className="flex items-center gap-2">
              <button type="button" onClick={() => setCatKey(blocks[catIndex - 1].key)} disabled={catIndex <= 0} aria-label="Vorige Kategorie" className="h-9 w-9 shrink-0 rounded-md border border-[var(--color-border)] text-lg disabled:opacity-30">
                ‹
              </button>
              <div className="min-w-0 flex-1">
                <Listbox value={cat.key} onChange={setCatKey} options={catOptions} searchable />
              </div>
              <button type="button" onClick={() => setCatKey(blocks[catIndex + 1].key)} disabled={catIndex >= blocks.length - 1} aria-label="Nächste Kategorie" className="h-9 w-9 shrink-0 rounded-md border border-[var(--color-border)] text-lg disabled:opacity-30">
                ›
              </button>
            </div>
          )}
          {catLines.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {[{ rowId: null, label: 'Gesamt' }, ...catLines.map((l) => ({ rowId: l.rowId, label: nameOf(l), child: l.isChildLine }))].map((c) => (
                <button
                  key={c.rowId ?? 'all'}
                  type="button"
                  onClick={() => setLineId(c.rowId)}
                  className={`rounded-full border px-2.5 py-0.5 text-sm ${lineId === c.rowId || (c.rowId === null && !catLine) ? 'border-[var(--color-computed)] bg-[var(--color-computed)] text-white' : 'border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-muted)]'}`}
                >
                  {c.child ? '↳ ' : ''}
                  {c.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {!shown ? (
          <p className="text-sm text-[var(--color-text-muted)]">Keine Zeilen.</p>
        ) : (
          <>
            {colHead('Monat')}
            <section className="overflow-hidden rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)]">
              {MONTHS.map((name, mi) => {
                const m = mi + 1
                const isClosed = closedMonths.includes(m)
                const bk = checkRow?.actuals ? checkRow.actuals[mi] : null
                const status = checkRow ? checkOf(checkRow, mi) : null
                return (
                  <div key={m} className={`${COLS} border-t border-[var(--color-border)] px-3 py-1.5 text-sm first:border-t-0 ${m === currentMonth ? 'bg-[color-mix(in_srgb,var(--color-computed)_8%,var(--color-surface))]' : ''}`}>
                    <button type="button" onClick={() => openMonth(m)} className="flex items-center gap-1 text-left font-medium text-[var(--color-computed)]">
                      <span className="w-4 text-[var(--color-plan-ok)]">{isClosed ? '✓' : ''}</span>
                      {name.slice(0, 3)}
                    </button>
                    {editable ? (
                      <PlanInput cents={shown.months[mi]} onSave={(c) => onSave(shown, m, c)} muted={isPlan0} label={`${planLabel} ${name}`} />
                    ) : (
                      <span className={`tabular-figure text-right ${isPlan0 ? 'text-[var(--color-text-muted)]' : ''}`}>{euro(shown.months[mi])}</span>
                    )}
                    {bk === null ? (
                      <span />
                    ) : (
                      <button
                        type="button"
                        onClick={() => onOpenBookings(checkRow, m)}
                        className="tabular-figure rounded px-1 text-right"
                        style={{ color: CHECK_COLOR[status], backgroundColor: status === 'unplanned' ? 'var(--color-plan-unplanned)' : undefined }}
                      >
                        {euro(bk)}
                      </button>
                    )}
                    <span className={`tabular-figure text-right ${isClosed ? '' : 'text-[var(--color-text-muted)]'}`}>{catLine ? '' : euro(cat.prog.months[mi])}</span>
                  </div>
                )
              })}
              <div className={`${COLS} border-t border-[var(--color-border)] bg-[var(--color-breakdown-tint)] px-3 py-2 text-sm font-semibold`}>
                <span>Jahr</span>
                <span className="tabular-figure text-right">{euro(sum(shown.months))}</span>
                <span className="tabular-figure text-right">{checkRow?.actuals ? euro(sum(checkRow.actuals)) : ''}</span>
                <span className="tabular-figure text-right">{catLine ? '' : euro(sum(cat.prog.months))}</span>
              </div>
            </section>
          </>
        )}
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-3 px-4 py-3">
      <div className="sticky top-0 z-10 -mx-4 flex flex-col gap-2 border-b border-[var(--color-border)] bg-[var(--color-bg)] px-4 py-2">
        {header}
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => setMonth((m) => Math.max(1, m - 1))} disabled={month === 1} aria-label="Voriger Monat" className="h-9 w-9 rounded-md border border-[var(--color-border)] text-lg disabled:opacity-30">
            ‹
          </button>
          <div className="flex-1 text-center font-semibold">
            {MONTHS[i]} {year}
          </div>
          <button type="button" onClick={() => setMonth((m) => Math.min(12, m + 1))} disabled={month === 12} aria-label="Nächster Monat" className="h-9 w-9 rounded-md border border-[var(--color-border)] text-lg disabled:opacity-30">
            ›
          </button>
          <label className="flex items-center gap-1.5 text-sm text-[var(--color-text-muted)]">
            <input type="checkbox" checked={closed} onChange={() => onToggleClosed(month)} />
            abgehakt
          </label>
        </div>
      </div>

      {colHead('')}

      {groups.map((g) => (
        <section key={g.name} className="overflow-hidden rounded-lg border border-[var(--color-border)]" style={{ backgroundColor: `var(${SECTION_TINT[g.section] ?? '--color-surface'})` }}>
          <h3 className="px-3 pt-2 text-xs font-semibold uppercase tracking-wide text-[var(--color-text-muted)]">{g.name}</h3>
          {g.blocks.map((b) => {
            const p = planOf(b)
            const p1 = b.plan1
            const bk = booked(p1)
            const status = p1 ? checkOf(p1, i) : null
            return (
              <div key={b.key} className="border-t border-[var(--color-border)] first:border-t-0">
                <div className={`${COLS} px-3 py-1.5 text-sm`}>
                  <span className="flex min-w-0 items-center gap-1">
                    {p?.rowHasBreakdown ? (
                      <button type="button" onClick={() => onToggleBlock(p.blockKey, !p.blockExpanded)} aria-label={p.blockExpanded ? 'Aufteilung zuklappen' : 'Aufteilung zeigen'} className="w-4 shrink-0 text-[var(--color-text-muted)]">
                        {p.blockExpanded ? '▾' : '▸'}
                      </button>
                    ) : (
                      <span className="w-4 shrink-0" />
                    )}
                    <span className="line-clamp-2 hyphens-auto leading-tight [overflow-wrap:anywhere]">{b.name}</span>
                  </span>
                  {p && !p.rowHasBreakdown ? (
                    <PlanInput cents={p.months[i]} onSave={(c) => onSave(p, month, c)} muted={isPlan0} label={planLabel} />
                  ) : (
                    <span className={`tabular-figure text-right ${isPlan0 ? 'text-[var(--color-text-muted)]' : ''}`}>{p ? euro(p.months[i]) : ''}</span>
                  )}
                  {bk === null ? (
                    <span />
                  ) : (
                    <button
                      type="button"
                      onClick={() => onOpenBookings(p1, month)}
                      className="tabular-figure rounded px-1 text-right underline-offset-2 hover:underline"
                      style={{ color: CHECK_COLOR[status], backgroundColor: status === 'unplanned' ? 'var(--color-plan-unplanned)' : undefined }}
                    >
                      {euro(bk)}
                    </button>
                  )}
                  <span className={`tabular-figure text-right ${closed ? '' : 'text-[var(--color-text-muted)]'}`}>{euro(b.prog.months[i])}</span>
                </div>
                {p?.blockExpanded &&
                  linesOf(b).map((l) => (
                    <div key={l.rowId} className={`${COLS} bg-[var(--color-breakdown-tint)] px-3 py-1 text-xs`}>
                      <span className={`line-clamp-2 leading-tight ${l.isChildLine ? 'pl-8' : 'pl-5'} ${l.rowLabel === 'Rollup' ? 'font-medium' : ''}`}>{nameOf(l)}</span>
                      {l.rowLabel === 'Rollup' ? (
                        <span className={`tabular-figure text-right ${isPlan0 ? 'text-[var(--color-text-muted)]' : ''}`}>{euro(l.months[i])}</span>
                      ) : (
                        <PlanInput small cents={l.months[i]} onSave={(c) => onSave(l, month, c)} muted={isPlan0} label={planLabel} />
                      )}
                      {l.actuals ? (
                        <button type="button" onClick={() => onOpenBookings(l, month)} className="tabular-figure text-right" style={{ color: CHECK_COLOR[checkOf(l, i)] }}>
                          {euro(l.actuals[i])}
                        </button>
                      ) : (
                        <span />
                      )}
                      <span />
                    </div>
                  ))}
              </div>
            )
          })}
        </section>
      ))}
    </div>
  )
}
