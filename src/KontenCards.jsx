import { useMemo, useRef, useState } from 'react'

import TagPill from './TagPill'
import { centsToEuro } from './lib/format'

// Konten on the phone (Dec 2026, Markus — mockups/mockup-konten-phone-cards.html): a card list in
// place of the grid. The grid stays mounted (hidden) and still decides *which* bookings are shown
// — account filter, "Andere" chips, Quickview/Verlauf jumps, Gelöscht — Konten hands over its
// visible bookings in `rows`. Here they are grouped by day, newest day first; a tap opens the
// booking form, "n Positionen" unfolds a split booking, a swipe to the left offers Löschen.
//
// Props: rows (bookings), search (text from the search field), view helpers from Konten
// (konto, amount, subcat, missing), tagById, showDaySums (only with an account filter, where a
// day's total means something), onOpen(tx), onDelete(tx), onRestore(tx).

const PAGE = 150
const WEEKDAYS = ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag']
const MONTHS = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember']

function dayLabel(iso, todayIso) {
  if (!iso) return 'Ohne Datum'
  const [y, m, d] = iso.split('-').map(Number)
  const date = new Date(y, m - 1, d)
  const base = `${WEEKDAYS[date.getDay()]}, ${d}. ${MONTHS[m - 1]}`
  const year = todayIso.slice(0, 4) === String(y) ? '' : ` ${y}`
  return (iso === todayIso ? 'Heute, ' : '') + base + year
}

const MISSING_LABEL = { kategorie: 'Kategorie fehlt', unterkategorie: 'Kategorie fehlt', konto: 'Konto fehlt', betrag: 'Betrag prüfen', empfaenger: 'Empfänger fehlt', tags: 'Tag fehlt' }

function Card({ tx, view, tagById, showDate, expanded, onToggle, onOpen, onDelete, onRestore, swipedId, setSwipedId }) {
  const lines = tx.lines ?? []
  const split = lines.length > 1
  const transfer = Boolean(tx.fromAccountId && tx.toAccountId)
  // A transfer without an account filter has no side to sign it from: shown without sign, as in the mockup.
  const cents = transfer && !view.signedView ? Math.abs(view.amount(tx)) : view.amount(tx)
  const amountClass = transfer ? 'text-[var(--color-savings)]' : cents > 0 ? 'text-[var(--color-income)]' : 'text-[var(--color-text)]'
  const missing = view.missing(tx)
  const firstMissing = [...missing].map((c) => MISSING_LABEL[c] ?? 'Eintrag fehlt')[0]
  const tagIds = split ? [] : (lines[0]?.tags ?? [])
  const subcat = split ? null : view.subcat(lines[0]?.categoryId)
  const deleted = Boolean(tx.deletedAt)

  // Swipe to the left reveals "Löschen" (a second, deliberate tap deletes).
  const touch = useRef(null)
  const [dx, setDx] = useState(0)
  const open = swipedId === tx.id
  const onTouchStart = (e) => {
    const t = e.touches[0]
    touch.current = { x: t.clientX, y: t.clientY, horizontal: null }
  }
  const onTouchMove = (e) => {
    const s = touch.current
    if (!s || deleted) return
    const t = e.touches[0]
    const mx = t.clientX - s.x
    const my = t.clientY - s.y
    if (s.horizontal === null && (Math.abs(mx) > 8 || Math.abs(my) > 8)) s.horizontal = Math.abs(mx) > Math.abs(my)
    if (s.horizontal) setDx(Math.max(-120, Math.min(0, mx + (open ? -96 : 0))))
  }
  const onTouchEnd = () => {
    const s = touch.current
    touch.current = null
    if (!s?.horizontal) return
    setSwipedId(dx < -48 ? tx.id : null)
    setDx(0)
  }
  const offset = dx !== 0 ? dx : open ? -96 : 0

  return (
    <div className="relative mb-1.5 overflow-hidden rounded-xl" style={{ background: offset < 0 ? 'var(--color-alert)' : undefined }}>
      {offset < 0 && (
        <button
          type="button"
          onClick={() => {
            setSwipedId(null)
            onDelete(tx)
          }}
          className="absolute inset-y-0 right-0 w-24 text-base font-semibold text-white"
        >
          Löschen
        </button>
      )}
      <div
        role="button"
        tabIndex={0}
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
        onClick={() => {
          if (open) return setSwipedId(null)
          if (!deleted) onOpen(tx)
        }}
        style={{ transform: offset ? `translateX(${offset}px)` : undefined, transition: dx ? 'none' : 'transform 150ms ease-out' }}
        className={
          'relative rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2.5 ' +
          (missing.size > 0 ? 'border-l-[5px] border-l-[var(--color-needs-entry)] ' : '') +
          (deleted ? 'opacity-50' : '')
        }
      >
        <div className="flex items-baseline justify-between gap-2">
          <span className={'min-w-0 truncate text-[17px] font-semibold ' + (deleted ? 'line-through' : '')}>{tx.displayLabel || tx.rawDescription || '—'}</span>
          <span className={'shrink-0 tabular-figure text-[17px] font-semibold ' + amountClass}>
            {cents > 0 && !transfer ? '+' : ''}
            {centsToEuro(cents)}
          </span>
        </div>
        <div className="mt-0.5 flex min-w-0 items-center gap-1.5 overflow-hidden whitespace-nowrap text-[13.5px] text-[var(--color-text-muted)]">
          {showDate && tx.date && (
            <>
              <span className="shrink-0">{`${tx.date.slice(8, 10)}.${tx.date.slice(5, 7)}.`}</span>
              <span className="opacity-50">·</span>
            </>
          )}
          <span className="shrink-0">{view.konto(tx)}</span>
          {firstMissing && (
            <>
              <span className="opacity-50">·</span>
              <span className="shrink-0 rounded-md px-1.5 font-semibold text-[#3b2f00]" style={{ background: 'var(--color-needs-entry)' }}>
                {firstMissing}
              </span>
            </>
          )}
          {subcat && subcat !== '—' && !missing.has('kategorie') && !missing.has('unterkategorie') && (
            <>
              <span className="opacity-50">·</span>
              <span className="truncate">{subcat}</span>
            </>
          )}
          {tx.detail && !split && (
            <>
              <span className="opacity-50">·</span>
              <span className="truncate">{tx.detail}</span>
            </>
          )}
          {tagIds.map((id) => (
            <TagPill key={id} tag={tagById[id]} className="shrink-0">
              {tagById[id]?.name ?? id}
            </TagPill>
          ))}
          {deleted && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                onRestore(tx)
              }}
              className="ml-auto shrink-0 rounded-md border border-[var(--color-border)] px-2 py-0.5 text-[var(--color-text)]"
            >
              Wiederherstellen
            </button>
          )}
          {split && !deleted && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                onToggle(tx.id)
              }}
              className="ml-auto shrink-0 py-0.5 pl-3 font-semibold text-[var(--color-computed)]"
            >
              {lines.length} Positionen {expanded ? '▾' : '▸'}
            </button>
          )}
        </div>
        {split && expanded && (
          <div className="-mx-1 mt-2 border-t border-dashed border-[var(--color-border)] pt-1">
            {lines.map((l, i) => (
              <div key={i} className="mt-1 flex items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-[15px]" style={{ background: 'var(--color-line-row-tint)' }}>
                <span className="flex min-w-0 items-center gap-1.5 truncate">
                  <span className="text-[var(--color-text-muted)]">↳</span>
                  <span className="truncate">{view.subcat(l.categoryId) !== '—' ? view.subcat(l.categoryId) : l.note || 'ohne Kategorie'}</span>
                  {(l.tags ?? []).map((id) => (
                    <TagPill key={id} tag={tagById[id]} className="shrink-0">
                      {tagById[id]?.name ?? id}
                    </TagPill>
                  ))}
                </span>
                <span className="shrink-0 tabular-figure">{centsToEuro(l.amountCents ?? 0)}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default function KontenCards({ rows, search, sort = 'date-desc', view, tagById, showDaySums, onOpen, onDelete, onRestore }) {
  const [expanded, setExpanded] = useState(() => new Set())
  const [swipedId, setSwipedId] = useState(null)
  const [limit, setLimit] = useState(PAGE)
  const todayIso = new Date().toISOString().slice(0, 10)

  // `rows` arrive already filtered (search included) by Konten.
  const filtered = rows
  const byDate = sort === 'date-desc' || sort === 'date-asc'

  // By date: day groups (newest or oldest first; within a day the grid's order). Otherwise one flat,
  // sorted list without day headings.
  const days = useMemo(() => {
    if (!byDate) {
      const key = {
        'amount-asc': (a, b) => view.amount(a) - view.amount(b),
        'amount-desc': (a, b) => view.amount(b) - view.amount(a),
        label: (a, b) => (a.displayLabel || a.rawDescription || '').localeCompare(b.displayLabel || b.rawDescription || '', 'de'),
        category: (a, b) => view.subcatOf(a).localeCompare(view.subcatOf(b), 'de'),
      }[sort]
      return [[null, key ? [...filtered].sort(key) : filtered]]
    }
    const byDay = new Map()
    for (const tx of filtered) {
      const k = tx.date ?? ''
      if (!byDay.has(k)) byDay.set(k, [])
      byDay.get(k).push(tx)
    }
    const dir = sort === 'date-asc' ? -1 : 1
    return [...byDay.entries()].sort((a, b) => (a[0] < b[0] ? dir : a[0] > b[0] ? -dir : 0))
    // eslint-disable-next-line react-hooks/exhaustive-deps -- view helpers are rebuilt every render; rows/sort decide
  }, [filtered, sort, byDate])

  const toggle = (id) =>
    setExpanded((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })

  let shown = 0
  const blocks = []
  for (const [day, txs] of days) {
    if (shown >= limit) break
    const visible = txs.slice(0, limit - shown)
    shown += visible.length
    const sum = txs.reduce((s, tx) => s + (tx.deletedAt ? 0 : view.amount(tx)), 0)
    blocks.push(
      <section key={day ?? 'flat'} className={day === null ? 'pt-2' : undefined}>
        {day !== null && (
          <div className="mx-0.5 mb-1.5 mt-3.5 flex justify-between text-[13px] font-semibold text-[var(--color-text-muted)]">
            <span>{dayLabel(day, todayIso)}</span>
            {showDaySums && <span className="tabular-figure">{(sum > 0 ? '+' : '') + centsToEuro(sum)}</span>}
          </div>
        )}
        {visible.map((tx) => (
          <Card
            key={tx.id}
            tx={tx}
            view={view}
            tagById={tagById}
            showDate={day === null}
            expanded={expanded.has(tx.id)}
            onToggle={toggle}
            onOpen={onOpen}
            onDelete={onDelete}
            onRestore={onRestore}
            swipedId={swipedId}
            setSwipedId={setSwipedId}
          />
        ))}
      </section>,
    )
  }

  return (
    <div className="pb-4">
      {filtered.length === 0 && <p className="px-1 py-6 text-center text-base text-[var(--color-text-muted)]">Keine Buchungen{search.trim() ? ` mit „${search.trim()}“` : ''}.</p>}
      {blocks}
      {filtered.length > shown && (
        <button
          type="button"
          onClick={() => setLimit((l) => l + PAGE)}
          className="mt-2 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] py-3 text-base font-medium text-[var(--color-computed)]"
        >
          Weitere {Math.min(PAGE, filtered.length - shown)} von {filtered.length - shown} anzeigen
        </button>
      )}
    </div>
  )
}
