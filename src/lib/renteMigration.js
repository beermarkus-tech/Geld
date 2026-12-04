// The Rente conversion (spec.md §3c "Decided Dec 2026", Markus): the Abeille retirement payments stop
// being an expense (Sonstiges › Rente, Fixkosten) and become what they are — money moved into a
// retirement contract. Bookings keep their BNP side exactly (date, amount, account, bank text); only
// the destination changes: BNP → "Abeille Rente" (Geldanlage, group 'retirement') with the pot "Rente".
// Plan lines, Verlauf and Planung comments and the import rule move with it. Pure: data in, writes out.
import { balance } from './balance'
import { budgetDoc } from './budgetDocs'

export const RENTE_CATEGORY_ID = 'sonstiges-rente'
export const RENTE_ACCOUNT_ID = 'abeille-rente'
export const RENTE_TAG_ID = 'rente'

/**
 * @returns {{ sets: {col, id, data}[], deletes: {col, id}[], summary: object, skipped: object[] }}
 */
export function planRenteMigration({ accounts = [], tags = [], transactions = [], budgets = [], cellComments = [], categoryYearSettings = [], categorizationRules = [], now = Date.now() }) {
  const sets = []
  const deletes = []
  const skipped = []
  if (!accounts.some((a) => a.id === RENTE_ACCOUNT_ID)) {
    sets.push({ col: 'accounts', id: RENTE_ACCOUNT_ID, data: { id: RENTE_ACCOUNT_ID, name: 'Abeille Rente', group: 'retirement', reportingGroup: 'Geldanlage', parentAccountId: null, isVirtual: true, tracked: true } })
  }
  if (!tags.some((t) => t.id === RENTE_TAG_ID)) {
    sets.push({ col: 'tags', id: RENTE_TAG_ID, data: { id: RENTE_TAG_ID, name: 'Rente', class: 'allocation', parentTag: null, archived: false, groupingType: null, reconciliationTargetAccountIds: [RENTE_ACCOUNT_ID], createdAt: now } })
  }

  // Bookings: an unsplit Rente expense from an account becomes a transfer into the contract.
  let txCount = 0
  let txSum = 0
  const byYear = {}
  for (const t of transactions) {
    const lines = t.lines ?? []
    if (!lines.some((l) => l.categoryId === RENTE_CATEGORY_ID)) continue
    if (t.deletedAt) continue
    if (lines.length !== 1 || !t.fromAccountId || t.toAccountId) {
      skipped.push({ id: t.id, date: t.date, reason: lines.length !== 1 ? 'aufgeteilt' : 'kein normaler Abgang' })
      continue
    }
    const cents = Math.abs(t.amountCents)
    const line = lines[0]
    sets.push({
      col: 'transactions',
      id: t.id,
      data: { ...t, toAccountId: RENTE_ACCOUNT_ID, amountCents: cents, lines: [{ ...line, amountCents: cents, categoryId: null, tags: [...new Set([...(line.tags ?? []), RENTE_TAG_ID])] }], updatedAt: now },
    })
    txCount += 1
    txSum += cents
    const y = t.date.slice(0, 4)
    byYear[y] = (byYear[y] ?? 0) + cents
  }

  // Plan lines: the category's documents become the pot's (same sign: − = money put aside).
  let budgetCount = 0
  for (const b of budgets) {
    if (b.categoryId !== RENTE_CATEGORY_ID) continue
    const next = budgetDoc(b.year, 'allocationTagId', RENTE_TAG_ID, b.planVersion, b.month, b.breakdownTagId ?? null, b.plannedAmountCents ?? 0, b.note ?? '', b.breakdownLabel)
    deletes.push({ col: 'budgets', id: b.id })
    sets.push({ col: 'budgets', id: next.id, data: next })
    budgetCount += 1
  }

  // Verlauf's cell comments: rowId "categoryId:sonstiges-rente:…" → "allocationTagId:rente:…".
  const fromRow = `categoryId:${RENTE_CATEGORY_ID}:`
  for (const c of cellComments) {
    if (!String(c.rowId ?? '').startsWith(fromRow)) continue
    const rowId = `allocationTagId:${RENTE_TAG_ID}:${c.rowId.slice(fromRow.length)}`
    const id = `${c.year}__${rowId}__${c.colId}`
    deletes.push({ col: 'cellComments', id: c.id })
    sets.push({ col: 'cellComments', id, data: { ...c, id, rowId } })
  }
  // Planung's comments (categoryYearSettings "{year}_{target}").
  for (const s of categoryYearSettings) {
    if (s.categoryId !== RENTE_CATEGORY_ID) continue
    const id = `${s.year}_${RENTE_TAG_ID}`
    deletes.push({ col: 'categoryYearSettings', id: s.id })
    sets.push({ col: 'categoryYearSettings', id, data: { ...s, id, categoryId: null, allocationTagId: RENTE_TAG_ID } })
  }
  // The import rule: future Abeille debits arrive as the transfer straight away.
  for (const r of categorizationRules) {
    if (r.categoryId !== RENTE_CATEGORY_ID) continue
    sets.push({ col: 'categorizationRules', id: r.id, data: { ...r, categoryId: null, categoryName: 'Für Rente', groupName: 'Rücklagen', counterAccountId: RENTE_ACCOUNT_ID, tagIds: [RENTE_TAG_ID] } })
  }

  return { sets, deletes, skipped, summary: { txCount, txSum, byYear, budgetCount, writes: sets.length + deletes.length } }
}

/** Applies the planned writes to a plain in-memory copy (for the before/after check). */
export function applyPlan(data, { sets, deletes }) {
  const out = Object.fromEntries(Object.entries(data).map(([k, v]) => [k, Array.isArray(v) ? [...v] : v]))
  for (const d of deletes) out[d.col] = (out[d.col] ?? []).filter((x) => x.id !== d.id)
  for (const s of sets) out[s.col] = [...(out[s.col] ?? []).filter((x) => x.id !== s.id), s.data]
  return out
}

/** Every account's balance at every month end of the given years — must not change by the conversion
 *  (except the new contract account, which is skipped). */
export function balanceFingerprint(accounts, transactions, years) {
  const live = transactions.filter((t) => !t.deletedAt)
  const out = {}
  for (const a of accounts) {
    if (a.id === RENTE_ACCOUNT_ID) continue
    for (const y of years) for (let m = 1; m <= 12; m++) out[`${a.id}|${y}-${String(m).padStart(2, '0')}`] = balance(a.id, `${y}-${String(m).padStart(2, '0')}-31`, live)
  }
  return out
}

/** The keys whose values differ between two fingerprints. */
export const fingerprintDiff = (a, b) => Object.keys({ ...a, ...b }).filter((k) => a[k] !== b[k])
