// The pure part of Konten's column filter (Oct 2026, Markus): one search field
// plus a list of quick results to tick (src/QuickFilter.jsx).
//
// A filter model is one of
//   { filterType: 'text', type: 'contains' | 'equals' | 'blank', filter }   typed search / programmatic (Quickview links)
//   { filterType: 'values', values: [string, ...] }                          ticked entries from the list
//   { filterType: 'dates', ranges: [[from, to], ...] }                       Datum only: ISO dates, inclusive (phone Zeitraum chip, Dec 2026)
//   { filterType: 'amount', sign: 'minus' | 'plus' | null, min, max }        Betrag only: cents on the amount without sign, either bound optional (phone Betrag chip)
// Text is compared case-insensitively and — on purpose — never trimmed:
// spaces are part of what you search for.

export const MAX_SUGGESTIONS = 50

/** Does a cell with this filter text (and these separate entries) pass the model? */
export function quickFilterPasses(model, value, items = [value]) {
  if (!model) return true
  const text = String(value ?? '')
  if (model.filterType === 'dates') {
    const d = text.slice(0, 10)
    return (model.ranges ?? []).some(([from, to]) => d >= from && d <= to)
  }
  if (model.filterType === 'amount') {
    const cents = amountCentsOf(text)
    if (cents === null) return false
    if (model.sign === 'minus' && cents >= 0) return false
    if (model.sign === 'plus' && cents <= 0) return false
    const abs = Math.abs(cents)
    if (model.min != null && abs < model.min) return false
    if (model.max != null && abs > model.max) return false
    return true
  }
  if (model.filterType === 'values') {
    const wanted = new Set((model.values ?? []).map((v) => String(v).toLowerCase()))
    return items.some((it) => wanted.has(String(it).toLowerCase()))
  }
  const needle = String(model.filter ?? '').toLowerCase()
  switch (model.type) {
    case 'equals':
      return text.trim().toLowerCase() === needle.trim()
    case 'blank':
      return text.trim() === ''
    case 'contains':
    default:
      return text.toLowerCase().includes(needle)
  }
}

/** Betrag's filter text is "1.000,00 1000,00" (shown form, then without thousands dots) → cents. */
export function amountCentsOf(text) {
  const plain = String(text ?? '').trim().split(' ').pop()
  const f = Number(plain.replace(/[−–]/, '-').replace(/\./g, '').replace(',', '.'))
  return plain && Number.isFinite(f) ? Math.round(f * 100) : null
}

/** The separate entries one cell offers in the quick-results list. */
export function quickItems(colId, value) {
  const text = String(value ?? '')
  if (text.trim() === '') return []
  if (colId === 'tags') return text.split(', ').filter((t) => t.trim() !== '')
  // Betrag is searched as "1.000,00 1000,00"; the list offers the shown form.
  if (colId === 'betrag') return [text.split(' ')[0]]
  return [text]
}

/** Distinct entries containing `text` (case-insensitive, spaces kept), sorted, capped. */
export function suggestionsFor(candidates, text, max = MAX_SUGGESTIONS) {
  const needle = String(text ?? '').toLowerCase()
  const matching = [...new Set(candidates)].filter((c) => c.toLowerCase().includes(needle))
  matching.sort((a, b) => a.localeCompare(b, 'de', { numeric: true }))
  return { items: matching.slice(0, max), more: Math.max(0, matching.length - max) }
}

/** The model a confirmation (Enter / button) produces. */
export function confirmedModel({ ticked, highlighted, text }) {
  if (ticked.length > 0) return { filterType: 'values', values: ticked }
  if (highlighted != null) return { filterType: 'values', values: [highlighted] }
  if (String(text ?? '') !== '' && String(text).trim() !== '') return { filterType: 'text', type: 'contains', filter: String(text) }
  return null
}

/** Is a remembered model one this filter understands? */
export function isKnownQuickModel(m) {
  if (!m || typeof m !== 'object') return false
  if (m.filterType === 'values') return Array.isArray(m.values) && m.values.length > 0
  if (m.filterType === 'dates') return Array.isArray(m.ranges) && m.ranges.length > 0 && m.ranges.every((r) => Array.isArray(r) && r.length === 2)
  if (m.filterType === 'amount') return ['minus', 'plus', null, undefined].includes(m.sign)
  return m.filterType === 'text' && ['contains', 'equals', 'blank'].includes(m.type)
}
