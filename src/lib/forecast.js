// Dashboard "Prognose" chart (spec.md §3d, built Nov 2026 after Markus's Sheet): month by month,
// from the start of the year (31 Dec of the year before) to December,
//  - three lines for the cash (reportingGroups Barkonten + Bargeld, plus the Außenstände still open at the start):
//      Plan0 and Plan1: the real start + every month's planned result from Verlauf
//                       (income − expenses − Rücklagen transfers, all Plan rows of that version);
//      Prognose:        the real start + Verlauf's Prog line (booked figures in months ticked as
//                       closed, Plan1 in the open ones, plus booked Tagesgeld transfers in closed
//                       months) – what the month-end closing must agree with;
//  - two stacked bars for Geldanlage and Sparkonten: the real month-end balance in closed months,
//    in open months the month before + that month's planned Rücklagen transfers (Plan1) into the
//    accounts of that group.
import { balance, jahresanfang } from './balance'
import { budgetTopLineMonths, progBaseMonths, progMonths } from './budget'
import { isBudgetPlannedTag, isKnownSubcat } from './categoryOrder'
import { claimCategoryIds, claimStart } from './claims'
import { INVESTMENT_CASH_ID, cashAccountIds, investmentCashAccountIds, isAnlagePot, planningTags } from './investmentCash'

export const CASH_GROUPS = ['Barkonten', 'Bargeld']
const MONTHS = Array.from({ length: 12 }, (_, i) => i + 1)
const monthEnd = (year, m) => `${year}-${String(m).padStart(2, '0')}-31`

/** The planning rows that count against the cash (the red line): known sub-categories, the budget-planned
 *  pots whose money leaves the cash (Livret: Sparen…, Steuern) and – with `accounts` – the virtual
 *  "Investment Cash" row; the Anlage pots (money in Geldanlage) are the "Aufteilung" and do not count
 *  (Nov 2026, lib/investmentCash.js). Without `accounts` every budget-planned pot counts (old rule). */
export function planTargets(categories, tags, accounts = null) {
  const pots = tags.filter((t) => t.class === 'allocation' && isBudgetPlannedTag(t) && !t.virtual && !(accounts && isAnlagePot(t, accounts)))
  return [
    ...categories.filter((c) => c.parentCategoryId && isKnownSubcat(c.name)).map((c) => ({ key: 'categoryId', id: c.id })),
    ...pots.map((t) => ({ key: 'allocationTagId', id: t.id })),
    ...(accounts ? [{ key: 'allocationTagId', id: INVESTMENT_CASH_ID }] : []),
  ]
}

/** closedMonths per year from the settings documents ({ '2026': {closedMonths}, … } or an array of docs with id). */
export function closedByYearOf(settingsDocs) {
  const out = {}
  for (const [id, data] of Array.isArray(settingsDocs) ? settingsDocs.map((d) => [d.id, d]) : Object.entries(settingsDocs ?? {})) {
    if (/^\d{4}$/.test(String(id))) out[Number(id)] = data?.closedMonths ?? []
  }
  return out
}

/**
 * Whether a year starts *provisionally* from the year before's Prognose end (Nov 2026, Markus: "for
 * planning 2027 take the prognosed year-end result of the ongoing year, not the current month"):
 * true while the year before still has open months – and was planned at all (2024 has no plan, so
 * 2025, the first year, starts from its real opening balances).
 */
export function isProvisionalStart(year, closedByYear, budgets) {
  if (!closedByYear) return false
  return (closedByYear[year - 1] ?? []).length < 12 && budgets.some((b) => b.year === year - 1)
}

/**
 * @param closedByYear  optional { year: closedMonths } – enables the provisional start (above)
 * @returns {{ start: {cash, geldanlage, sparkonten, investmentCash, provisional}, months: Array<{ m, plan0, plan1, prog, geldanlage, sparkonten, investmentCash, closed }> }}
 *   every figure in cents; `plan0/plan1/prog` are cash balances at the month's end
 */
export function forecastSeries({ accounts, categories, tags, budgets, transactions, year, closedMonths = [], closedByYear = null }) {
  const groupOf = Object.fromEntries(accounts.map((a) => [a.id, a.reportingGroup]))
  const idsIn = (groups) => accounts.filter((a) => groups.includes(a.reportingGroup) && a.tracked !== false).map((a) => a.id)
  // the red line's cash leaves out the Investment Cash accounts (lib/investmentCash.js)
  const cashIds = cashAccountIds(accounts, CASH_GROUPS)
  const icIds = investmentCashAccountIds(accounts)
  const ptags = planningTags(tags, accounts)
  const anlageIds = idsIn(['Geldanlage'])
  const sparIds = idsIn(['Sparkonten'])
  const sumStart = (ids) => ids.reduce((s, id) => s + jahresanfang(id, year, transactions), 0)
  const sumAt = (ids, date) => ids.reduce((s, id) => s + balance(id, date, transactions), 0)

  const targets = planTargets(categories, tags, accounts)
  const months12 = (version) => {
    const out = Array(12).fill(0)
    for (const t of targets) budgetTopLineMonths(t.key, t.id, version, year, budgets).months.forEach((v, i) => (out[i] += v))
    return out
  }
  const plan0 = months12('plan0')
  const plan1 = months12('plan1')
  const prog = Array(12).fill(0)
  for (const t of targets) {
    // open months: Plan1, or Plan0 for a row without any Plan1 figure yet (progBaseMonths)
    progMonths(t.key, t.id, progBaseMonths(t.key, t.id, year, budgets), closedMonths, year, transactions, ptags).forEach((v, i) => (prog[i] += v))
  }
  // Booked Tagesgeld transfers count in Prog (Nov 2026, Markus, "option A"): Tagesgeld is parked cash,
  // never planned (so not in the Plan lines), but money really moved between Barkonten and Tagesgeld
  // must show in the Prognose of closed months, or it drifts from the real cash (2025: +6.735,34 €).
  // Open months add nothing (there is no plan for it).
  const zeros = Array(12).fill(0)
  for (const t of tags.filter((x) => x.class === 'allocation' && !isBudgetPlannedTag(x))) {
    progMonths('allocationTagId', t.id, zeros, closedMonths, year, transactions, tags).forEach((v, i) => (prog[i] += v))
  }
  // planned Rücklagen transfers per month into each group: a − planned amount is money put aside.
  // Investment Cash fills with its own row's plan and empties by the Anlage pots' plans (the investing
  // from it), which fill Geldanlage.
  const plannedInto = { Geldanlage: Array(12).fill(0), Sparkonten: Array(12).fill(0), InvestmentCash: Array(12).fill(0) }
  for (const t of tags.filter((x) => x.class === 'allocation' && isBudgetPlannedTag(x))) {
    const group = groupOf[(t.reconciliationTargetAccountIds ?? [])[0]]
    if (!plannedInto[group]) continue
    // the same plan the Prog line uses for this pot, so line and bars stay consistent
    progBaseMonths('allocationTagId', t.id, year, budgets).forEach((v, i) => {
      plannedInto[group][i] -= v
      // an Anlage pot is invested out of Investment Cash; the Rente pot comes straight from the bank
      if (group === 'Geldanlage' && isAnlagePot(t, accounts)) plannedInto.InvestmentCash[i] += v
    })
  }
  progBaseMonths('allocationTagId', INVESTMENT_CASH_ID, year, budgets).forEach((v, i) => (plannedInto.InvestmentCash[i] -= v))

  // The cash start includes what was still owed to us (open Außenstände) on 31 Dec, as in Markus's
  // Sheet: claim bookings are not planning rows, so the Prog line runs "cash + open claims" anyway.
  const openClaims = claimStart(transactions, claimCategoryIds(categories), year)
  let start = { cash: sumStart(cashIds) + openClaims, geldanlage: sumStart(anlageIds), sparkonten: sumStart(sparIds), investmentCash: sumStart(icIds), openClaims, provisional: false }
  if (isProvisionalStart(year, closedByYear, budgets)) {
    const prev = forecastSeries({ accounts, categories, tags, budgets, transactions, year: year - 1, closedMonths: closedByYear[year - 1] ?? [], closedByYear })
    const dec = prev.months[11]
    start = { cash: dec.prog, geldanlage: dec.geldanlage, sparkonten: dec.sparkonten, investmentCash: dec.investmentCash, openClaims, provisional: true }
  }
  const lv = { plan0: start.cash, plan1: start.cash, prog: start.cash, geldanlage: start.geldanlage, sparkonten: start.sparkonten, investmentCash: start.investmentCash }
  const months = MONTHS.map((m) => {
    const closed = closedMonths.includes(m)
    lv.plan0 += plan0[m - 1]
    lv.plan1 += plan1[m - 1]
    lv.prog += prog[m - 1]
    lv.geldanlage = closed ? sumAt(anlageIds, monthEnd(year, m)) : lv.geldanlage + plannedInto.Geldanlage[m - 1]
    lv.sparkonten = closed ? sumAt(sparIds, monthEnd(year, m)) : lv.sparkonten + plannedInto.Sparkonten[m - 1]
    lv.investmentCash = closed ? sumAt(icIds, monthEnd(year, m)) : lv.investmentCash + plannedInto.InvestmentCash[m - 1]
    return { m, closed, plan0: lv.plan0, plan1: lv.plan1, prog: lv.prog, geldanlage: lv.geldanlage, sparkonten: lv.sparkonten, investmentCash: lv.investmentCash }
  })
  return { start, months }
}

/** "22,2 k€" */
export const kEuro = (cents) => `${(cents / 100000).toFixed(1).replace('.', ',').replace('-0,0', '0,0')} k€`

/** A nice tick step (1, 2, 2.5, 5 × 10^n) so that `range` fits into `count` steps. */
export function niceStep(range, count) {
  const raw = Math.max(1, range) / count
  const p = 10 ** Math.floor(Math.log10(raw))
  return [1, 2, 2.5, 5, 10].map((f) => f * p).find((s) => s >= raw)
}
