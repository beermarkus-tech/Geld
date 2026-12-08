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

export default function VerlaufMonth({ rows, year, initialMonth, closedMonths, onToggleClosed, checkOf, onSave, onOpenBookings, onToggleBlock, nameOf, plan = 'plan1', onPlanChange, commentOf = () => null, onSaveComment = () => {} }) {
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
  // Cell comments (Dec 2026, Markus): shown under their row; the 💬 switch turns every figure into
  // a button that opens its comment (new or existing) instead of editing the figure.
  const [commentMode, setCommentMode] = useState(false)
  const [editing, setEditing] = useState(null) // { row, m, title }
  const i = month - 1
  const closed = closedMonths.includes(month)
  const isPlan0 = plan === 'plan0'
  const planLabel = isPlan0 ? 'Plan0' : 'Plan1'
  const rowKind = (row) => (row.rowLabel === 'Prog' ? 'Prog' : row.rowLabel === 'Plan0' ? 'Plan0' : row.rowLabel === 'Plan1' ? 'Plan1' : nameOf(row))
  const commentText = (row, m) => (row ? commentOf(row.rowId, m) : null)
  const openComment = (row, m, where) => setEditing({ row, m, title: `${where} · ${rowKind(row)} · ${MONTHS[m - 1]}` })
  // A figure cell: in comment mode a button that opens the comment; else the figure itself.
  // Either way an orange corner marks a cell that has a comment.
  function fig({ row, m, where, text, children }) {
    const has = Boolean(commentText(row, m))
    const mark = has ? ' has-cell-comment' : '' // the grid's own corner marker (index.css)
    if (commentMode && row)
      return (
        <button type="button" onClick={() => openComment(row, m, where)} aria-label={`Kommentar ${rowKind(row)} ${MONTHS[m - 1]}`} className={`tabular-figure relative min-h-7 rounded border border-dashed border-[var(--color-computed)] px-1 text-right${mark}`}>
          {text}
        </button>
      )
    return (
      <div className={`relative min-w-0${mark}`}>
        {children}
      </div>
    )
  }
  // The comments of one displayed line, as small tappable lines under it.
  function commentLines(items) {
    const shown = items.filter((x) => commentText(x.row, x.m))
    if (shown.length === 0) return null
    return (
      <div className="flex flex-col gap-0.5 px-3 pb-1.5">
        {shown.map((x) => (
          <button key={`${x.row.rowId}|${x.m}`} type="button" onClick={() => openComment(x.row, x.m, x.where)} className="text-left text-xs text-[var(--color-text-muted)]">
            💬 <span className="font-medium">{x.label ?? rowKind(x.row)}:</span> <span className="whitespace-pre-wrap">{commentText(x.row, x.m)}</span>
          </button>
        ))}
      </div>
    )
  }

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
      <button
        type="button"
        aria-pressed={commentMode}
        onClick={() => setCommentMode((v) => !v)}
        className={`rounded-md border px-2.5 py-1.5 text-sm ${commentMode ? 'border-[var(--color-computed)] bg-[var(--color-computed)] font-medium text-white' : 'border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-muted)]'}`}
      >
        💬 Kommentare
      </button>
      {commentMode && <p className="w-full text-xs text-[var(--color-text-muted)]">Tippe auf eine Zahl, um ihren Kommentar zu sehen oder zu schreiben.</p>}
    </div>
  )
  const sheet = editing && <CommentSheet title={editing.title} initial={commentText(editing.row, editing.m) ?? ''} onClose={() => setEditing(null)} onSave={(t) => { onSaveComment(editing.row.rowId, editing.m, t); setEditing(null) }} />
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
            {!editable && (
              <p className="rounded-md border border-dashed border-[var(--color-border)] px-3 py-2 text-sm text-[var(--color-text-muted)]">
                {shown.rowLabel === 'Rollup'
                  ? `${nameOf(shown)} ist die Summe seiner Zeilen – zum Ändern oben eine einzelne Zeile wählen.`
                  : `${planLabel} von ${cat.name} ist hier die Summe der Aufschlüsselungszeilen – zum Ändern oben eine Zeile wählen.`}
              </p>
            )}
            {colHead('Monat')}
            <section className="overflow-hidden rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)]">
              {MONTHS.map((name, mi) => {
                const m = mi + 1
                const isClosed = closedMonths.includes(m)
                const bk = checkRow?.actuals ? checkRow.actuals[mi] : null
                const status = checkRow ? checkOf(checkRow, mi) : null
                const where = catLine ? `${cat.name} › ${nameOf(catLine)}` : cat.name
                return (
                  <div key={m} className={`border-t border-[var(--color-border)] first:border-t-0 ${m === currentMonth ? 'bg-[color-mix(in_srgb,var(--color-computed)_8%,var(--color-surface))]' : ''}`}>
                  <div className={`${COLS} px-3 py-1.5 text-sm`}>
                    <button type="button" onClick={() => openMonth(m)} className="flex items-center gap-1 text-left font-medium text-[var(--color-computed)]">
                      <span className="w-4 text-[var(--color-plan-ok)]">{isClosed ? '✓' : ''}</span>
                      {name.slice(0, 3)}
                    </button>
                    {fig({
                      row: shown,
                      m,
                      where,
                      text: euro(shown.months[mi]),
                      children: editable ? (
                        <PlanInput cents={shown.months[mi]} onSave={(c) => onSave(shown, m, c)} muted={isPlan0} label={`${planLabel} ${name}`} />
                      ) : (
                        <span className={`tabular-figure block text-right ${isPlan0 ? 'text-[var(--color-text-muted)]' : ''}`}>{euro(shown.months[mi])}</span>
                      ),
                    })}
                    {fig({
                      row: checkRow !== shown ? checkRow : null,
                      m,
                      where,
                      text: bk === null ? '' : euro(bk),
                      children:
                        bk === null ? (
                          <span />
                        ) : (
                          <button
                            type="button"
                            onClick={() => onOpenBookings(checkRow, m)}
                            className="tabular-figure w-full rounded px-1 text-right"
                            style={{ color: CHECK_COLOR[status], backgroundColor: status === 'unplanned' ? 'var(--color-plan-unplanned)' : undefined }}
                          >
                            {euro(bk)}
                          </button>
                        ),
                    })}
                    {fig({
                      row: catLine ? null : cat.prog,
                      m,
                      where,
                      text: euro(cat.prog.months[mi]),
                      children: <span className={`tabular-figure block text-right ${isClosed ? '' : 'text-[var(--color-text-muted)]'}`}>{catLine ? '' : euro(cat.prog.months[mi])}</span>,
                    })}
                  </div>
                  {commentLines([{ row: shown, m, where }, ...(checkRow && checkRow !== shown ? [{ row: checkRow, m, where }] : []), ...(catLine ? [] : [{ row: cat.prog, m, where }])])}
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
        {sheet}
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
                  {fig({
                    row: p,
                    m: month,
                    where: b.name,
                    text: p ? euro(p.months[i]) : '',
                    children:
                      p && !p.rowHasBreakdown ? (
                        <PlanInput cents={p.months[i]} onSave={(c) => onSave(p, month, c)} muted={isPlan0} label={planLabel} />
                      ) : (
                        <span className={`tabular-figure block text-right ${isPlan0 ? 'text-[var(--color-text-muted)]' : ''}`}>{p ? euro(p.months[i]) : ''}</span>
                      ),
                  })}
                  {fig({
                    row: p1 !== p ? p1 : null, // the same comment as the plan cell otherwise
                    m: month,
                    where: b.name,
                    text: bk === null ? '' : euro(bk),
                    children:
                      bk === null ? (
                        <span />
                      ) : (
                        <button
                          type="button"
                          onClick={() => onOpenBookings(p1, month)}
                          className="tabular-figure w-full rounded px-1 text-right underline-offset-2 hover:underline"
                          style={{ color: CHECK_COLOR[status], backgroundColor: status === 'unplanned' ? 'var(--color-plan-unplanned)' : undefined }}
                        >
                          {euro(bk)}
                        </button>
                      ),
                  })}
                  {fig({
                    row: b.prog,
                    m: month,
                    where: b.name,
                    text: euro(b.prog.months[i]),
                    children: <span className={`tabular-figure block text-right ${closed ? '' : 'text-[var(--color-text-muted)]'}`}>{euro(b.prog.months[i])}</span>,
                  })}
                </div>
                {commentLines([...(p ? [{ row: p, m: month, where: b.name }] : []), ...(p1 && p1 !== p ? [{ row: p1, m: month, where: b.name }] : []), { row: b.prog, m: month, where: b.name }])}
                {p?.blockExpanded &&
                  linesOf(b).map((l) => (
                    <div key={l.rowId} className="bg-[var(--color-breakdown-tint)]">
                    <div className={`${COLS} px-3 py-1 text-xs`}>
                      <span className={`line-clamp-2 leading-tight ${l.isChildLine ? 'pl-8' : 'pl-5'} ${l.rowLabel === 'Rollup' ? 'font-medium' : ''}`}>{nameOf(l)}</span>
                      {fig({
                        row: l,
                        m: month,
                        where: b.name,
                        text: euro(l.months[i]),
                        children:
                          l.rowLabel === 'Rollup' ? (
                            <span className={`tabular-figure block text-right ${isPlan0 ? 'text-[var(--color-text-muted)]' : ''}`}>{euro(l.months[i])}</span>
                          ) : (
                            <PlanInput small cents={l.months[i]} onSave={(c) => onSave(l, month, c)} muted={isPlan0} label={planLabel} />
                          ),
                      })}
                      {l.actuals ? (
                        <button type="button" onClick={() => onOpenBookings(l, month)} className="tabular-figure text-right" style={{ color: CHECK_COLOR[checkOf(l, i)] }}>
                          {euro(l.actuals[i])}
                        </button>
                      ) : (
                        <span />
                      )}
                      <span />
                    </div>
                    {commentLines([{ row: l, m: month, where: b.name }])}
                    </div>
                  ))}
              </div>
            )
          })}
        </section>
      ))}
      {sheet}
    </div>
  )
}

// The comment of one figure, full screen like the booking form: read, change, delete.
function CommentSheet({ title, initial, onSave, onClose }) {
  const [text, setText] = useState(initial)
  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-[var(--color-bg)]" role="dialog" aria-label="Kommentar">
      <div className="flex shrink-0 items-center gap-2 border-b border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2">
        <button type="button" onClick={onClose} className="rounded px-2 py-2 text-base text-[var(--color-text-muted)]">
          Abbrechen
        </button>
        <h2 className="flex-1 text-center text-lg font-semibold">Kommentar</h2>
        <button type="button" onClick={() => onSave(text)} className="rounded-lg bg-[var(--color-computed)] px-4 py-2 text-base font-medium text-white">
          Speichern
        </button>
      </div>
      <div className="flex min-h-0 flex-1 flex-col gap-3 p-4">
        <p className="text-sm text-[var(--color-text-muted)]">{title}</p>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          autoFocus
          placeholder="Kommentar…"
          className="min-h-40 flex-1 resize-none rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] p-3 text-lg leading-relaxed focus:border-[var(--color-computed)] focus:outline-none"
        />
        {initial && (
          <button type="button" onClick={() => onSave('')} className="self-start rounded-lg border border-[var(--color-alert)] px-4 py-2 text-base text-[var(--color-alert)]">
            Kommentar löschen
          </button>
        )}
      </div>
    </div>
  )
}
