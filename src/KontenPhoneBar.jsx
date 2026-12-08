import { useMemo, useState } from 'react'

// Konten's top bar on the phone (Dec 2026, Markus — mockups/mockup-konten-phone-filters.png): search
// field, filter chips (Zeitraum, Konto, Kategorie, Unterkategorie, Empfänger, Tag, Betrag), then the
// sort, the yellow "Andere" chips and Gelöscht, and a line with the number of bookings shown. Each chip
// opens a sheet from below. The chips set the *same* filters as the grid's column headers on the
// tablet (Konto = the account filter), so both devices share them; only the sort is the cards' own.
//
// Filter models: lib/quickFilter.js ('values' for the lists, 'dates' for Zeitraum, 'amount' for Betrag).

const MONTHS_SHORT = ['Jan', 'Feb', 'Mär', 'Apr', 'Mai', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez']
const MONTHS_LONG = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember']

export const SORTS = [
  { id: 'date-desc', label: 'Datum – neueste zuerst', short: '↓ Neueste zuerst' },
  { id: 'date-asc', label: 'Datum – älteste zuerst', short: '↑ Älteste zuerst' },
  { id: 'amount-asc', label: 'Betrag – größte Ausgabe zuerst', short: 'Größte Ausgabe' },
  { id: 'amount-desc', label: 'Betrag – größte Einnahme zuerst', short: 'Größte Einnahme' },
  { id: 'label', label: 'Empfänger A–Z', short: 'Empfänger A–Z' },
  { id: 'category', label: 'Kategorie A–Z', short: 'Kategorie A–Z' },
]

const pad = (n) => String(n).padStart(2, '0')
const lastDay = (y, m) => new Date(y, m, 0).getDate()
const monthRange = (y, m) => [`${y}-${pad(m)}-01`, `${y}-${pad(m)}-${pad(lastDay(y, m))}`]
const isoDay = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
const shortDate = (iso) => `${Number(iso.slice(8, 10))}.${Number(iso.slice(5, 7))}.`

// "November", "Sep, Nov", "12.11.–8.12."
export function dateChipLabel(model) {
  const ranges = model?.ranges ?? []
  if (ranges.length === 0) return null
  const isMonth = ([from, to]) => from.slice(8) === '01' && from.slice(0, 7) === to.slice(0, 7) && Number(to.slice(8)) === lastDay(Number(from.slice(0, 4)), Number(from.slice(5, 7)))
  if (ranges.every(isMonth)) {
    const ms = ranges.map(([from]) => Number(from.slice(5, 7)) - 1)
    return ms.length === 1 ? MONTHS_LONG[ms[0]] : ms.map((m) => MONTHS_SHORT[m]).join(', ')
  }
  return ranges.map(([from, to]) => (from === to ? shortDate(from) : `${shortDate(from)}–${shortDate(to)}`)).join(', ')
}

const euro = (cents) => (cents / 100).toLocaleString('de-DE', { minimumFractionDigits: 0, maximumFractionDigits: 2 })
function amountChipLabel(m) {
  if (!m) return null
  const sign = m.sign === 'minus' ? 'Ausgaben' : m.sign === 'plus' ? 'Einnahmen' : ''
  const bounds = m.min != null && m.max != null ? `${euro(m.min)}–${euro(m.max)} €` : m.min != null ? `ab ${euro(m.min)} €` : m.max != null ? `bis ${euro(m.max)} €` : ''
  return [sign, bounds].filter(Boolean).join(' ') || 'Betrag'
}
const parseEuro = (s) => {
  const t = String(s ?? '').trim().replace(/\./g, '').replace(',', '.')
  if (!t) return null
  const f = Number(t)
  return Number.isFinite(f) && f >= 0 ? Math.round(f * 100) : null
}

function Chip({ active, label, onClick, onClear, yellow, ring, toggle }) {
  return (
    <span
      className={
        'inline-flex shrink-0 items-center rounded-full border text-[15px] ' +
        (yellow
          ? 'border-[var(--color-needs-entry)] font-semibold text-[#3b2f00] ' + (ring ? 'ring-2 ring-[var(--color-text)]' : '')
          : active
            ? 'border-[var(--color-computed)] bg-[color-mix(in_srgb,var(--color-computed)_15%,transparent)] font-semibold text-[var(--color-computed)]'
            : 'border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text)]')
      }
      style={yellow ? { background: 'var(--color-needs-entry)' } : undefined}
    >
      <button type="button" onClick={onClick} className="py-1.5 pl-3 pr-2">
        {label}
        {!active && !yellow && !toggle && ' ▾'}
      </button>
      {active && onClear && (
        <button type="button" onClick={onClear} aria-label={`${label} entfernen`} className="py-1.5 pl-0.5 pr-3">
          ×
        </button>
      )}
    </span>
  )
}

function Sheet({ title, onClose, onReset, onApply, applyLabel, children }) {
  return (
    <div className="fixed inset-0 z-50 flex flex-col justify-end" role="dialog" aria-label={title}>
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative flex max-h-[85dvh] flex-col rounded-t-2xl bg-[var(--color-surface)] px-4 pb-[calc(1rem+env(safe-area-inset-bottom,0px))] pt-2.5 text-[var(--color-text)]">
        <div className="mx-auto mb-2.5 h-1.5 w-10 rounded-full bg-[var(--color-border)]" />
        <div className="mb-2.5 flex items-center justify-between">
          <h3 className="text-lg font-semibold">{title}</h3>
          {onReset && (
            <button type="button" onClick={onReset} className="text-base text-[var(--color-text-muted)]">
              Zurücksetzen
            </button>
          )}
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto">{children}</div>
        {onApply && (
          <button type="button" onClick={onApply} className="mt-3 rounded-xl bg-[var(--color-computed)] py-3.5 text-lg font-semibold text-white">
            {applyLabel ?? 'Anzeigen'}
          </button>
        )}
      </div>
    </div>
  )
}

function Check({ on, round }) {
  return (
    <span
      className={
        'flex h-[22px] w-[22px] shrink-0 items-center justify-center border-2 text-sm text-white ' +
        (round ? 'rounded-full ' : 'rounded-md ') +
        (on ? (round ? 'border-[7px] border-[var(--color-computed)]' : 'border-[var(--color-computed)] bg-[var(--color-computed)]') : 'border-[var(--color-text-muted)]/60')
      }
    >
      {on && !round ? '✓' : ''}
    </span>
  )
}

function ListSheet({ title, items, initial, onApply, onClose }) {
  const [ticked, setTicked] = useState(() => new Set(initial))
  const [text, setText] = useState('')
  const shown = useMemo(() => {
    const t = text.trim().toLowerCase()
    return t ? items.filter((i) => i.value.toLowerCase().includes(t)) : items
  }, [items, text])
  const toggle = (v) =>
    setTicked((prev) => {
      const next = new Set(prev)
      if (next.has(v)) next.delete(v)
      else next.add(v)
      return next
    })
  return (
    <Sheet title={title} onClose={onClose} onReset={() => setTicked(new Set())} onApply={() => onApply([...ticked])} applyLabel={ticked.size ? `${ticked.size} ausgewählt – anzeigen` : 'Alle anzeigen'}>
      <input
        type="text"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Suchen…"
        className="mb-1 w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2.5 text-base"
      />
      {shown.length === 0 && <p className="py-4 text-center text-[var(--color-text-muted)]">Nichts gefunden.</p>}
      {shown.slice(0, 200).map((i) => (
        <button key={i.value} type="button" onClick={() => toggle(i.value)} className="flex w-full items-center gap-3 border-b border-[var(--color-border)] px-1 py-3 text-left text-base">
          <Check on={ticked.has(i.value)} />
          <span className="min-w-0 flex-1 truncate">{i.label ?? i.value}</span>
          <span className="shrink-0 text-sm text-[var(--color-text-muted)]">
            {i.hint ? `${i.hint} · ` : ''}
            {i.count}
          </span>
        </button>
      ))}
    </Sheet>
  )
}

function DateSheet({ year, model, onApply, onClose }) {
  const y = Number(year)
  const initialMonths = new Set(
    (model?.ranges ?? []).filter(([from, to]) => from.slice(0, 7) === to.slice(0, 7) && from.endsWith('-01')).map(([from]) => Number(from.slice(5, 7))),
  )
  const [months, setMonths] = useState(initialMonths)
  const [multi, setMulti] = useState(initialMonths.size > 1)
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const today = new Date()
  const monthsApply = (set) => onApply(set.size ? [...set].sort((a, b) => a - b).map((m) => monthRange(y, m)) : null)
  const pick = (m) => {
    if (!multi) return monthsApply(new Set([m]))
    setMonths((prev) => {
      const next = new Set(prev)
      if (next.has(m)) next.delete(m)
      else next.add(m)
      return next
    })
  }
  const thisMonth = today.getMonth() + 1
  const quick = [
    { label: 'Diesen Monat', ranges: () => [monthRange(today.getFullYear(), thisMonth)] },
    { label: 'Letzter Monat', ranges: () => (thisMonth === 1 ? [monthRange(today.getFullYear() - 1, 12)] : [monthRange(today.getFullYear(), thisMonth - 1)]) },
    { label: 'Letzte 30 Tage', ranges: () => [[isoDay(new Date(today.getTime() - 29 * 864e5)), isoDay(today)]] },
    { label: 'Ganzes Jahr', ranges: () => null },
  ]
  return (
    <Sheet
      title="Zeitraum"
      onClose={onClose}
      onReset={() => onApply(null)}
      onApply={multi ? () => monthsApply(months) : from && to ? () => onApply([[from <= to ? from : to, from <= to ? to : from]]) : null}
      applyLabel={multi ? `${months.size} Monat${months.size === 1 ? '' : 'e'} anzeigen` : 'Zeitraum anzeigen'}
    >
      <div className="grid grid-cols-4 gap-2">
        {MONTHS_SHORT.map((label, i) => {
          const on = months.has(i + 1)
          return (
            <button
              key={label}
              type="button"
              onClick={() => pick(i + 1)}
              className={'rounded-xl border py-3 text-base ' + (on ? 'border-[var(--color-computed)] bg-[var(--color-computed)] font-semibold text-white' : 'border-[var(--color-border)]')}
            >
              {label}
            </button>
          )
        })}
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {quick.map((q) => (
          <button key={q.label} type="button" onClick={() => onApply(q.ranges())} className="rounded-full border border-[var(--color-border)] px-3 py-1.5 text-[15px]">
            {q.label}
          </button>
        ))}
      </div>
      <button type="button" onClick={() => setMulti((v) => !v)} className="mt-3 flex items-center gap-3 py-1 text-base">
        <Check on={multi} /> Mehrere Monate auswählen
      </button>
      {!multi && (
        <div className="mt-3 grid grid-cols-2 gap-2">
          <label className="text-sm text-[var(--color-text-muted)]">
            Von
            <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className="mt-1 w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-bg)] px-2 py-2 text-base text-[var(--color-text)]" />
          </label>
          <label className="text-sm text-[var(--color-text-muted)]">
            Bis
            <input type="date" value={to} onChange={(e) => setTo(e.target.value)} className="mt-1 w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-bg)] px-2 py-2 text-base text-[var(--color-text)]" />
          </label>
        </div>
      )}
    </Sheet>
  )
}

function AmountSheet({ model, onApply, onClose }) {
  const [sign, setSign] = useState(model?.sign ?? null)
  const [min, setMin] = useState(model?.min != null ? euro(model.min) : '')
  const [max, setMax] = useState(model?.max != null ? euro(model.max) : '')
  const apply = () => {
    const lo = parseEuro(min)
    const hi = parseEuro(max)
    onApply(sign || lo != null || hi != null ? { filterType: 'amount', sign, min: lo, max: hi } : null)
  }
  return (
    <Sheet title="Betrag" onClose={onClose} onReset={() => onApply(null)} onApply={apply} applyLabel="Anzeigen">
      <div className="flex rounded-xl border border-[var(--color-border)] p-1">
        {[
          [null, 'Alle'],
          ['minus', 'Ausgaben'],
          ['plus', 'Einnahmen'],
        ].map(([v, label]) => (
          <button key={label} type="button" onClick={() => setSign(v)} className={'flex-1 rounded-lg py-2.5 text-base ' + (sign === v ? 'bg-[var(--color-computed)] font-semibold text-white' : '')}>
            {label}
          </button>
        ))}
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2">
        {[
          ['Ab (€)', min, setMin],
          ['Bis (€)', max, setMax],
        ].map(([label, v, set]) => (
          <label key={label} className="text-sm text-[var(--color-text-muted)]">
            {label}
            <input type="text" inputMode="decimal" value={v} onChange={(e) => set(e.target.value)} placeholder="0" className="mt-1 w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2.5 text-right text-lg text-[var(--color-text)]" />
          </label>
        ))}
      </div>
      <p className="mt-2 text-sm text-[var(--color-text-muted)]">Ab/Bis gelten für den Betrag ohne Vorzeichen.</p>
    </Sheet>
  )
}

function ChoiceSheet({ title, options, value, onPick, onClose }) {
  return (
    <Sheet title={title} onClose={onClose}>
      {options.map((o) => (
        <button key={o.id ?? 'none'} type="button" onClick={() => onPick(o.id)} className="flex w-full items-center gap-3 border-b border-[var(--color-border)] px-1 py-3 text-left text-base">
          <Check on={value === o.id} round />
          <span className="min-w-0 flex-1 truncate">{o.label}</span>
          {o.hint && <span className="shrink-0 text-sm text-[var(--color-text-muted)]">{o.hint}</span>}
        </button>
      ))}
    </Sheet>
  )
}

const LIST_CHIPS = [
  { colId: 'kategorie', label: 'Kategorie' },
  { colId: 'unterkategorie', label: 'Unterkategorie' },
  { colId: 'empfaenger', label: 'Empfänger' },
  { colId: 'tags', label: 'Tag' },
]

export default function KontenPhoneBar({
  year,
  search,
  onSearch,
  onNew,
  filterModel,
  setColumnFilter,
  valuesFor,
  accountOptions,
  accountId,
  accountLabel,
  setAccountFilter,
  needsChips,
  chipActive,
  onChip,
  showDeleted,
  setShowDeleted,
  sort,
  setSort,
  count,
  sumCents,
  anyFilter,
  onResetAll,
}) {
  const [open, setOpen] = useState(null) // which sheet

  const listLabel = (m, fallback) => {
    if (!m) return fallback
    if (m.filterType === 'values') return m.values.length === 1 ? m.values[0] : `${fallback} (${m.values.length})`
    if (m.filterType === 'text') return m.type === 'blank' ? `${fallback}: leer` : `„${m.filter}“`
    return fallback
  }
  const dateModel = filterModel.date?.filterType === 'dates' ? filterModel.date : null
  const amountModel = filterModel.betrag?.filterType === 'amount' ? filterModel.betrag : null
  const sortDef = SORTS.find((s) => s.id === sort) ?? SORTS[0]

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-2">
        <h1 className="flex-1 text-xl font-semibold">Konten</h1>
        <button type="button" onClick={onNew} className="rounded-xl bg-[var(--color-computed)] px-3.5 py-2 text-base font-semibold text-white">
          + Neue Buchung
        </button>
      </div>
      <input
        type="search"
        value={search}
        onChange={(e) => onSearch(e.target.value)}
        placeholder="Suchen…"
        aria-label="Buchungen durchsuchen"
        className="w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2.5 text-base"
      />
      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-0.5 [scrollbar-width:none]">
        <Chip active={!!filterModel.date} label={dateModel ? dateChipLabel(dateModel) : filterModel.date ? 'Datum' : 'Zeitraum'} onClick={() => setOpen('date')} onClear={() => setColumnFilter('date', null)} />
        <Chip active={!!accountLabel} label={accountLabel ?? 'Konto'} onClick={() => setOpen('konto')} onClear={() => setAccountFilter(null)} />
        {LIST_CHIPS.map((c) => (
          <Chip key={c.colId} active={!!filterModel[c.colId]} label={listLabel(filterModel[c.colId], c.label)} onClick={() => setOpen(c.colId)} onClear={() => setColumnFilter(c.colId, null)} />
        ))}
        <Chip active={!!filterModel.betrag} label={amountModel ? amountChipLabel(amountModel) : filterModel.betrag ? 'Betrag' : 'Betrag'} onClick={() => setOpen('betrag')} onClear={() => setColumnFilter('betrag', null)} />
        {filterModel.details && <Chip active label={listLabel(filterModel.details, 'Details')} onClick={() => setColumnFilter('details', null)} onClear={() => setColumnFilter('details', null)} />}
      </div>
      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-0.5 [scrollbar-width:none]">
        <Chip label={sortDef.short} active={sort !== 'date-desc'} onClick={() => setOpen('sort')} onClear={() => setSort('date-desc')} />
        {needsChips.map((chip) => (
          <Chip key={chip.key} yellow ring={chipActive(chip)} label={`${chip.label} (${chip.ids.length})`} onClick={() => onChip(chip)} />
        ))}
        <Chip toggle active={showDeleted} label="Gelöscht" onClick={() => setShowDeleted(!showDeleted)} onClear={() => setShowDeleted(false)} />
      </div>
      <div className="flex items-center justify-between px-0.5 text-sm text-[var(--color-text-muted)]">
        <span>
          {count} Buchung{count === 1 ? '' : 'en'}
          {sumCents != null && <span className="tabular-figure"> · {(sumCents / 100).toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €</span>}
        </span>
        {anyFilter && (
          <button type="button" onClick={onResetAll} className="font-semibold text-[var(--color-computed)]">
            Alle Filter löschen
          </button>
        )}
      </div>

      {open === 'date' && (
        <DateSheet
          year={year}
          model={dateModel}
          onClose={() => setOpen(null)}
          onApply={(ranges) => {
            setColumnFilter('date', ranges ? { filterType: 'dates', ranges } : null)
            setOpen(null)
          }}
        />
      )}
      {open === 'betrag' && (
        <AmountSheet
          model={amountModel}
          onClose={() => setOpen(null)}
          onApply={(m) => {
            setColumnFilter('betrag', m)
            setOpen(null)
          }}
        />
      )}
      {open === 'konto' && (
        <ChoiceSheet
          title="Konto"
          options={[{ id: null, label: 'Alle Konten' }, ...accountOptions]}
          value={accountId}
          onClose={() => setOpen(null)}
          onPick={(id) => {
            setAccountFilter(id)
            setOpen(null)
          }}
        />
      )}
      {open === 'sort' && (
        <ChoiceSheet
          title="Sortieren"
          options={SORTS.map((s) => ({ id: s.id, label: s.label }))}
          value={sort}
          onClose={() => setOpen(null)}
          onPick={(id) => {
            setSort(id)
            setOpen(null)
          }}
        />
      )}
      {LIST_CHIPS.map(
        (c) =>
          open === c.colId && (
            <ListSheet
              key={c.colId}
              title={c.label}
              items={valuesFor(c.colId)}
              initial={filterModel[c.colId]?.filterType === 'values' ? filterModel[c.colId].values : []}
              onClose={() => setOpen(null)}
              onApply={(values) => {
                setColumnFilter(c.colId, values.length ? { filterType: 'values', values } : null)
                setOpen(null)
              }}
            />
          ),
      )}
    </div>
  )
}
