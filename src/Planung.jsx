import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { collection, doc, onSnapshot, setDoc } from 'firebase/firestore'

import { useDeferWhileHidden } from './lib/useDeferWhileHidden'
import { db } from './firebase'
import { jahresanfang } from './lib/balance'
import { claimCategoryIds, claimStart } from './lib/claims'
import { closedByYearOf, forecastSeries, isProvisionalStart } from './lib/forecast'
import { INVESTMENT_CASH_ID, INVESTMENT_CASH_NAME, investmentCashAccountIds, isAnlagePot, isInvestmentCashAccount, planningTags } from './lib/investmentCash'
import {
  budgetTopLineMonths,
  planSplit,
  planungSummary,
  progBaseMonths,
  rowFlows,
  progMonths,
} from './lib/budget'
import { ALLOCATION_TAG_ORDER, GROUP_ORDER, SUBCAT_ORDER, isBudgetPlannedTag, isKnownSubcat } from './lib/categoryOrder'
import { centsToWholeEuro, parseWholeEuroInput } from './lib/format'
import { registerScreenCursor } from './lib/screenCursor'
import { useTags } from './TagsProvider'
import ui from './lib/uiState'

// Planung (spec.md §3c) — an annotated, read-only report over Verlauf's
// own Plan0/Plan1/Prog figures. Nothing here edits a budget amount; the
// only inputs are the per-year Puffer (settings/{year}.minCashBufferCents)
// and a free-text comment per category/allocation tag per year
// (categoryYearSettings.comment, §2.7c), edited right in two comment columns
// (one behind each year) that can be hidden together.

// Jahresanfang's starting cash (§3c, resolved Sept 2026, Markus): every
// account in these three reportingGroups, balance on Dec 31 of the prior
// year — Sparkonten (incl. Livret A Tagesgeld)/Geldanlage stay out.
// Außenstände were a third group of accounts until Nov 2026; since they are a category (lib/claims.js)
// the claims still open on that day are added via claimStart() instead (Markus noticed Planung's 2026
// start was 1.202,48 € lower than the Prognose chart's 22,2 k€ – exactly the open claims).
const START_CASH_GROUPS = ['Barkonten', 'Bargeld']

const LENSES = [
  { id: 'plan0', label: 'Plan0' },
  { id: 'plan1', label: 'Plan1' },
  { id: 'prog', label: 'Prog' },
]
const LENS_KEY = 'geld-planung-lens'
const SHOW_COMMENTS_KEY = 'geld-planung-show-comments'

// Whether the two comment columns are shown — per device, shown by default.
function readShowComments() {
  try {
    return localStorage.getItem(SHOW_COMMENTS_KEY) !== '0'
  } catch {
    return true
  }
}

// Per-device convenience only (same try/catch pattern as NavShell's
// sidebar state) — a storage failure just means it starts on Plan 0.
function readLens() {
  try {
    const stored = localStorage.getItem(LENS_KEY)
    return LENSES.some((l) => l.id === stored) ? stored : 'plan0'
  } catch {
    return 'plan0'
  }
}

// `|| 0` so a zero that happens to be negative (−0, e.g. negating an empty
// Rücklagen total) never shows as "-0 €".
function euro(cents) {
  return `${centsToWholeEuro(cents || 0).replace(/^-0$/, '0')} €`
}

function settingsDocId(year, targetId) {
  return `${year}_${targetId}`
}

const SECTION_COLOR = {
  einnahmen: 'var(--color-income)',
  fixkosten: 'var(--color-expense)',
  ausgaben: 'var(--color-expense)',
  ruecklagen: 'var(--color-savings)',
  anlage: 'var(--color-income)',
  // the Ausgaben block's headline (Nov 2026): a slightly darker red than the Ausgaben groups
  ausgabenHead: 'var(--color-expense)',
}

// Section background tint — the same tokens Verlauf's category columns use
// (§1b.4, including its one deliberate red exception for Ausgaben).
const SECTION_TINT = {
  einnahmen: 'var(--color-income-tint)',
  fixkosten: 'var(--color-alert-tint)',
  ausgaben: 'var(--color-alert-tint)',
  ruecklagen: 'var(--color-savings-tint)',
  anlage: 'var(--color-anlage-tint)',
  ausgabenHead: 'color-mix(in srgb, var(--color-alert-tint) 72%, var(--color-alert))',
}

// The yellow band (aus Rücklagen entnommen, Budget, Ausgaben, in Rücklagen einbezahlt, Jahresergebnis)
// are tinted yellow to set them apart from the report around them (Oct 2026,
// Markus) — the same pale yellow token Verlauf uses for its breakdown rows.
const BUDGET_BAND_TINT = 'var(--color-breakdown-tint)'

// A slightly darker/stronger version of each tint, for the total rows
// (group headers) so they stand out from the category rows under them (Oct
// 2026, Markus) — the tint with a little of its section's own color mixed in.
const SECTION_TINT_STRONG = {
  einnahmen: 'color-mix(in srgb, var(--color-income-tint) 86%, var(--color-income))',
  fixkosten: 'color-mix(in srgb, var(--color-alert-tint) 86%, var(--color-alert))',
  ausgaben: 'color-mix(in srgb, var(--color-alert-tint) 86%, var(--color-alert))',
  ruecklagen: 'color-mix(in srgb, var(--color-savings-tint) 86%, var(--color-savings))',
  anlage: 'color-mix(in srgb, var(--color-anlage-tint) 82%, var(--color-income))',
  ausgabenHead: 'color-mix(in srgb, var(--color-alert-tint) 72%, var(--color-alert))',
}

// Jahresergebnis (was "Ausgaben vs. Budget") — "should be near zero"; negative means the plan
// spends more than the budget allows, which is the one alert-red case
// here (§1b.4).
function deltaColor(cents) {
  if (cents < 0) return 'var(--color-alert)'
  if (cents > 0) return 'var(--color-income)'
  return 'var(--color-text)'
}

export default function Planung({ year, active = true, onOpenInVerlauf }) {
  // Hidden screens keep the newest data aside instead of recomputing on every save elsewhere.
  const syncWhenVisible = useDeferWhileHidden(active)
  const [accounts, setAccounts] = useState([])
  const [categories, setCategories] = useState([])
  const { tags } = useTags() // the central tag list (TagsProvider.jsx)
  const [transactions, setTransactions] = useState([])
  const [budgets, setBudgets] = useState([])
  const [yearSettings, setYearSettings] = useState([])
  const [settingsByYear, setSettingsByYear] = useState({})
  const [lens, setLens] = useState(readLens)
  const [showComments, setShowComments] = useState(readShowComments)
  // Screen persistence (Oct 2026): App keeps this screen mounted and only
  // hides it, so the scroll position and the cursor cell are remembered here
  // and put back when the screen is shown again (a hidden element loses
  // both, same job Konten/Verlauf do for their own cursor).
  const scrollRef = useRef(null)
  // Both start from the last session (lib/uiState.js) and are written back as they change.
  const scrollTopRef = useRef(Number(ui.get('planung', 'scrollTop', 0)) || 0)
  const lastCellRef = useRef(
    (() => {
      const c = ui.get('planung', 'cell')
      return c && typeof c.row === 'string' && typeof c.col === 'string' ? c : null
    })(),
  )

  const planYear = Number(year)
  const refYear = planYear - 1

  useEffect(() => {
    const unsubs = [
      onSnapshot(collection(db, 'accounts'), (snap) => setAccounts(snap.docs.map((d) => d.data()))),
      onSnapshot(collection(db, 'categories'), (snap) => setCategories(snap.docs.map((d) => d.data()))),
      // Soft-deleted transactions (§2.9a) never count toward anything here.
      onSnapshot(collection(db, 'transactions'), (snap) => {
        const next = snap.docs.map((d) => d.data()).filter((t) => !t.deletedAt)
        syncWhenVisible(() => setTransactions(next))
      }),
      onSnapshot(collection(db, 'budgets'), (snap) => setBudgets(snap.docs.map((d) => d.data()))),
      onSnapshot(collection(db, 'categoryYearSettings'), (snap) => setYearSettings(snap.docs.map((d) => d.data()))),
    ]
    return () => unsubs.forEach((u) => u())
  }, [])

  // Every year's settings/{year} document — each year has its own Puffer, the planning year's
  // closedMonths drives the Prog lens, and the year before's decide whether a year's Jahresanfang is
  // provisional (Nov 2026, lib/forecast.js isProvisionalStart) – so all years, not just the two shown.
  useEffect(
    () =>
      onSnapshot(collection(db, 'settings'), (snap) => {
        const next = {}
        for (const d of snap.docs) if (/^\d{4}$/.test(d.id)) next[Number(d.id)] = d.data()
        setSettingsByYear(next)
      }),
    [],
  )

  function chooseLens(id) {
    setLens(id)
    try {
      localStorage.setItem(LENS_KEY, id)
    } catch {
      // per-device convenience only
    }
  }

  function chooseShowComments(on) {
    setShowComments(on)
    try {
      localStorage.setItem(SHOW_COMMENTS_KEY, on ? '1' : '0')
    } catch {
      // per-device convenience only
    }
  }

  function savePuffer(y, cents) {
    // merge: settings/{year} also holds Verlauf's closedMonths.
    setDoc(doc(db, 'settings', String(y)), { id: String(y), minCashBufferCents: cents }, { merge: true })
  }

  function saveComment(y, target, text) {
    setDoc(
      doc(db, 'categoryYearSettings', settingsDocId(y, target.targetId)),
      {
        id: settingsDocId(y, target.targetId),
        year: y,
        categoryId: target.targetKey === 'categoryId' ? target.targetId : null,
        allocationTagId: target.targetKey === 'allocationTagId' ? target.targetId : null,
        // the "– entnommen" row of a split Rücklagen pot has its own comment (Nov 2026)
        [target.dir === 'out' ? 'commentOut' : 'comment']: text,
      },
      { merge: true },
    )
  }

  const commentFor = useMemo(() => {
    const map = new Map()
    for (const s of yearSettings) {
      const targetId = s.categoryId ?? s.allocationTagId
      if (targetId && s.comment) map.set(`${s.year}:${targetId}`, s.comment)
      if (targetId && s.commentOut) map.set(`${s.year}:${targetId}:out`, s.commentOut)
    }
    return map
  }, [yearSettings])

  const report = useMemo(() => {
    if (!planYear) return null
    // Prog of year `y` uses that year's own month-close switches (Verlauf's
    // checkboxes) — a closed month is the real actual, an open one mirrors
    // Plan1, exactly as Verlauf shows that year.
    // the tags plus the virtual "Investment Cash" row (lib/investmentCash.js)
    const ptags = planningTags(tags, accounts)
    // A row's year in the chosen view: its 12 monthly figures and its total.
    function yearFigures(targetKey, targetId, y, which) {
      if (which !== 'prog') {
        const top = budgetTopLineMonths(targetKey, targetId, which, y, budgets)
        return { months: top.months, total: top.yearTotal }
      }
      const closedMonths = settingsByYear[y]?.closedMonths ?? []
      // open months: Plan1, or Plan0 for a row without any Plan1 figure yet (lib/budget.js progBaseMonths)
      const months = progMonths(targetKey, targetId, progBaseMonths(targetKey, targetId, y, budgets), closedMonths, y, transactions, ptags)
      return { months, total: months.reduce((a, b) => a + b, 0) }
    }
    const yearValue = (targetKey, targetId, y, which) => yearFigures(targetKey, targetId, y, which).total

    function row(targetKey, targetId, label) {
      // The reference year is shown as its Prog — what actually happened
      // (Oct 2026, Markus: actuals are the better base for Plan0 of the
      // planning year than last year's Plan0).
      const ref = yearValue(targetKey, targetId, refYear, 'prog')
      const planned = yearFigures(targetKey, targetId, planYear, lens)
      const plan = planned.total
      // Regulär/Einmal from the planned year's own months (Nov 2026, Markus; lib/budget.js planSplit)
      const split = planSplit(planned.months, plan)
      return { targetKey, targetId, label, ref, plan, split }
    }

    function total(label, rows) {
      const sum = (f) => rows.reduce((a, r) => a + f(r), 0)
      return {
        label,
        ref: sum((r) => r.ref),
        plan: sum((r) => r.plan),
        split: {
          regularYear: sum((r) => r.split.regularYear),
          regularMonth: sum((r) => r.split.regularMonth),
          lumpYear: sum((r) => r.split.lumpYear),
        },
      }
    }

    // A row with nothing planned in either year and nothing in the lens
    // column is noise in a report — hidden, not shown as a line of zeros.
    const visible = (r) => r.ref !== 0 || r.plan !== 0

    const groups = categories
      .filter((c) => !c.parentCategoryId)
      .sort((a, b) => GROUP_ORDER.indexOf(a.name) - GROUP_ORDER.indexOf(b.name))
    const subcatsOf = (group) =>
      categories
        .filter((c) => c.parentCategoryId === group.id && isKnownSubcat(c.name))
        .sort((a, b) => SUBCAT_ORDER.indexOf(a.name) - SUBCAT_ORDER.indexOf(b.name))

    const einnahmenGroup = groups.find((g) => g.name === 'Einnahmen')
    const einnahmen = (einnahmenGroup ? subcatsOf(einnahmenGroup) : []).map((c) => row('categoryId', c.id, c.name))

    // Fixkosten (§2.4 isFixkosten) pulled out of their own groups into one
    // section; every other expense subcategory stays under its group.
    const expenseGroups = groups.filter((g) => g.name !== 'Einnahmen')
    const fixkosten = expenseGroups.flatMap((g) => subcatsOf(g).filter((c) => c.isFixkosten)).map((c) => row('categoryId', c.id, c.name))
    const ausgabenGroups = expenseGroups
      .map((g) => ({ name: g.name, rows: subcatsOf(g).filter((c) => !c.isFixkosten).map((c) => row('categoryId', c.id, c.name)) }))
      .filter((g) => g.rows.some(visible))

    // Rücklagen (against the Budget): the Livret pots plus "Investment Cash" – the money moved from the
    // cash towards investing. The Anlage pots are the "Aufteilung" of it and get their own block below,
    // outside the Budget (Nov 2026, lib/investmentCash.js).
    const plannedPots = tags
      .filter((t) => t.class === 'allocation' && isBudgetPlannedTag(t))
      .sort((a, b) => ALLOCATION_TAG_ORDER.indexOf(a.id) - ALLOCATION_TAG_ORDER.indexOf(b.id))
    const ruecklagen = [
      ...plannedPots.filter((t) => !isAnlagePot(t, accounts)).map((t) => row('allocationTagId', t.id, `Für ${t.name}`)),
      row('allocationTagId', INVESTMENT_CASH_ID, INVESTMENT_CASH_NAME),
    ]
    const anlage = plannedPots.filter((t) => isAnlagePot(t, accounts)).map((t) => row('allocationTagId', t.id, t.name))
    const anlageTotal = total('Investiert aus Investment Cash (zählt nicht gegen das Budget)', anlage)

    const einnahmenTotal = total('Einnahmen', einnahmen)
    const fixkostenTotal = total('Fixkosten', fixkosten)
    const ausgabenTotal = total('Ausgaben gesamt', ausgabenGroups.flatMap((g) => g.rows))
    const ruecklagenTotal = total('Rücklagen', ruecklagen)
    // Each Rücklagen row split by direction (Nov 2026, Markus; lib/budget.js rowFlows): money paid in
    // and money taken out. A row with both directions in a year column is shown as two rows; the
    // section's header shows both totals, and "Ausgaben inkl. Rücklagen" counts only what is paid in
    // (what is taken out is a Budget source). Regulär/Einmal per direction, from the planned year's months of that direction.
    const closedOf = (y) => settingsByYear[y]?.closedMonths ?? []
    const directions = ruecklagen.map((r) => {
      const flows = (which, year, closedMonths) => rowFlows({ targetKey: r.targetKey, targetId: r.targetId, which, year, closedMonths, budgets, transactions, tags: ptags })
      const fRef = flows('prog', refYear, closedOf(refYear))
      const fPlan = flows(lens, planYear, closedOf(planYear))
      const mk = (dir) => {
        const plan = dir === 'in' ? fPlan.inflow : fPlan.outflow
        return {
          targetKey: r.targetKey,
          targetId: r.targetId,
          dir,
          label: `${r.label} – ${dir === 'in' ? 'einbezahlt' : 'entnommen'}`,
          ref: dir === 'in' ? fRef.inflow : fRef.outflow,
          plan,
          split: planSplit(dir === 'in' ? fPlan.inMonths : fPlan.outMonths, plan),
        }
      }
      const inRow = mk('in')
      const outRow = mk('out')
      const both = (fRef.inflow && fRef.outflow) || (fPlan.inflow && fPlan.outflow)
      // a single row keeps its net figures; its Regulär/Einmal follow the direction its plan figure has
      const single = { ...r, split: fPlan.outflow ? outRow.split : inRow.split }
      return { shown: both ? [inRow, outRow] : [single], inRow, outRow }
    })
    const ruecklagenShown = directions.flatMap((d) => d.shown)
    const einbezahltTotal = total('Rücklagen – einbezahlt', directions.map((d) => d.inRow))
    const entnommenTotal = total('Rücklagen – entnommen', directions.map((d) => d.outRow))
    // The grand total above the per-group breakdown (§3c: "Ausgaben +
    // Rücklagen is the grand total row that sits just above the per-group
    // breakdown").
    // The headline of the Ausgaben block (Nov 2026, Markus): the Ausgaben only – the Rücklagen are
    // their own section with their own totals.
    const ausgabenInklTotal = total('Ausgaben', ausgabenGroups.flatMap((g) => g.rows))

    const startCashAccounts = accounts.filter((a) => START_CASH_GROUPS.includes(a.reportingGroup) && !isInvestmentCashAccount(a))
    // Investment Cash at the start of a year (the same figure as the Dashboard's lightest green)
    const icStart = (y) =>
      provisional(y)
        ? forecastSeries({ accounts, categories, tags, budgets, transactions, year: y, closedMonths: closedByYear[y] ?? [], closedByYear }).start.investmentCash
        : investmentCashAccountIds(accounts).reduce((a, id) => a + jahresanfang(id, y, transactions), 0)
    const claimCats = claimCategoryIds(categories)
    // While the year before still has open months, a year starts from the year before's Prognose year
    // end (Nov 2026, Markus: "for planning 2027 take the prognosed year-end result of the ongoing year,
    // not the current month") – the same figure as the Prognose chart's Dezember / next year's Start.
    const closedByYear = closedByYearOf(settingsByYear)
    const provisional = (y) => isProvisionalStart(y, closedByYear, budgets)
    const startCash = (y) =>
      provisional(y)
        ? forecastSeries({ accounts, categories, tags, budgets, transactions, year: y, closedMonths: closedByYear[y] ?? [], closedByYear }).start.cash
        : startCashAccounts.reduce((a, acc) => a + jahresanfang(acc.id, y, transactions), 0) + claimStart(transactions, claimCats, y)
    const puffer = (y) => settingsByYear[y]?.minCashBufferCents ?? 0
    const VOUCHER_ACCOUNT_IDS = ['cheqvac', 'ecesu']
    const voucherStart = (y) => startCashAccounts.filter((a) => VOUCHER_ACCOUNT_IDS.includes(a.id)).reduce((sum, a) => sum + jahresanfang(a.id, y, transactions), 0)

    const icRow = ruecklagen.at(-1)
    // The Rücklagen rows' money in both directions (lib/budget.js rowFlows, split above): taken out →
    // Budget source, paid in → spending. The reference year is its Prog; the planning year follows the lens.
    const flowsOf = (y, col) => ({ entnahmen: entnommenTotal[col], einbezahlt: einbezahltTotal[col] })
    function summary(y, col) {
      // Investment Cash over the year: start + what is moved in (the Investment Cash row, − = moved in)
      // − what is invested from it (the Anlage rows, − = invested) = end. A minus at the end means more
      // investing planned than topping up.
      const icIn = -icRow[col]
      const icInvested = -anlageTotal[col]
      return {
        year: y,
        provisional: provisional(y),
        ic: { start: icStart(y), in: icIn, invested: icInvested, end: icStart(y) + icIn - icInvested },
        jahresanfangRaw: startCash(y),
        // the Außenstände still open on 1 January — part of the start, shown as their own line and
        // chart part (Dec 2026, Markus); the rest of the start are the Barkonten (+ Bargeld)
        aussenstaende: claimStart(transactions, claimCats, y),
        // Chèques Vacances and eCESU (vouchers, in Bargeld) as their own line too (Dec 2026, Markus)
        gutscheine: voucherStart(y),
        barkontenStart: startCash(y) - claimStart(transactions, claimCats, y) - voucherStart(y),
        // what goes into the Rente pot (Dec 2026, Markus: its own part of the chart's lower bar; − = paid in)
        renteEinbezahlt: directions.find((d) => d.inRow.targetId === 'rente')?.inRow[col] ?? 0,
        puffer: puffer(y),
        ausgaben: ausgabenTotal[col],
        ...planungSummary({
          einnahmen: einnahmenTotal[col],
          fixkosten: fixkostenTotal[col],
          jahresanfang: startCash(y),
          puffer: puffer(y),
          ausgaben: ausgabenTotal[col],
          ...flowsOf(y, col),
        }),
      }
    }

    // Regulär/Einmal of the yellow lines, for the planning column (Nov 2026, Markus: how much of the year
    // is out of step with the monthly rhythm, e.g. a bonus). Each is the sum of its parts' splits; the
    // Budget's starting cash (Jahresanfang − Puffer) is there at once, so it counts as Einmal.
    const addSplits = (...xs) => {
      const regularYear = xs.reduce((a, x) => a + x.regularYear, 0)
      const lumpYear = xs.reduce((a, x) => a + x.lumpYear, 0)
      const total = regularYear + lumpYear
      return {
        regularYear,
        regularMonth: xs.reduce((a, x) => a + x.regularMonth, 0),
        lumpYear,
        // a badge only when regular and one-off point the same way (else a percentage means nothing)
        percent: total === 0 || regularYear * total < 0 || lumpYear * total < 0 ? null : Math.round((regularYear / total) * 100) || 0,
      }
    }
    const planStart = { regularYear: 0, regularMonth: 0, lumpYear: startCash(planYear) - puffer(planYear) }
    const bandBudget = addSplits(einnahmenTotal.split, fixkostenTotal.split, entnommenTotal.split, planStart)
    const bandSplits = {
      entnommen: addSplits(entnommenTotal.split),
      budget: bandBudget,
      ausgaben: addSplits(ausgabenTotal.split),
      einbezahlt: addSplits(einbezahltTotal.split),
      // split for the two band rows (Dec 2026, Markus): the pots without Rente, and Rente
      einbezahltOhneRente: addSplits(...directions.filter((d) => d.inRow.targetId !== 'rente').map((d) => d.inRow.split)),
      rente: addSplits(...directions.filter((d) => d.inRow.targetId === 'rente').map((d) => d.inRow.split)),
      ergebnis: addSplits(bandBudget, ausgabenTotal.split, einbezahltTotal.split),
    }

    return {
      einnahmen: einnahmen.filter(visible),
      fixkosten: fixkosten.filter(visible),
      ausgabenGroups: ausgabenGroups.map((g) => ({ ...g, rows: g.rows.filter(visible), total: total(g.name, g.rows) })),
      ruecklagen: ruecklagenShown.filter(visible),
      einbezahltTotal,
      entnommenTotal,
      einnahmenTotal,
      fixkostenTotal,
      ausgabenTotal,
      ruecklagenTotal,
      ausgabenInklTotal,
      anlage: anlage.filter(visible),
      anlageTotal,
      bandSplits,
      ref: summary(refYear, 'ref'),
      plan: summary(planYear, 'plan'),
    }
  }, [accounts, categories, tags, transactions, budgets, settingsByYear, lens, planYear, refYear])

  // Months of the reference year not ticked closed in Verlauf — their Prog is
  // still Plan1, not real bookings (shown as a warning; unknown while the
  // year's settings haven't loaded).
  const refSettings = settingsByYear[refYear]
  const refOpenMonths = refSettings ? 12 - (refSettings.closedMonths ?? []).length : 0

  // Column titles say what the numbers are (Oct 2026, Markus): the reference
  // year is always its Prog; the planning year is whichever lens is selected.
  const refLabel = `${refYear} Prog`
  const planLabel = `${planYear} ${LENSES.find((l) => l.id === lens)?.label ?? ''}`

  // A click on a row's figure opens it in Verlauf (Nov 2026, Markus): last year's Prog on last year's
  // Prog row, this year's on the row of the chosen lens – the cursor on its year total, the year switched
  // as needed; Esc in Verlauf comes back here (and to this year).
  const openInVerlauf = (r, which) =>
    onOpenInVerlauf?.({
      year: String(which === 'ref' ? refYear : planYear),
      returnYear: String(planYear),
      targetKey: r.targetKey,
      targetId: r.targetId,
      rowLabel: which === 'ref' ? 'Prog' : { plan0: 'Plan0', plan1: 'Plan1', prog: 'Prog' }[lens],
      from: 'planung',
    })
  const commentProps = { commentFor, saveComment, refYear, planYear, showComments, active, refLabel, planLabel, openInVerlauf }

  // Tab with nothing focused (lib/screenCursor.js, App.jsx): the remembered
  // cell if it is still there, else the first editable cell that is in view.
  function placeCursorFromTab() {
    const root = scrollRef.current
    if (!root) return false
    const cells = [...root.querySelectorAll('[data-nav-row]')].filter((el) => el.offsetParent !== null)
    const cell = lastCellRef.current
    let target = cell ? cells.find((el) => el.dataset.navRow === cell.row && el.dataset.navCol === cell.col) : null
    if (!target) {
      const top = root.getBoundingClientRect().top
      target = cells.find((el) => el.getBoundingClientRect().top >= top) ?? cells[0]
    }
    if (!target) return false
    target.focus({ preventScroll: !!cell })
    return true
  }
  const placeCursorRef = useRef(placeCursorFromTab)
  placeCursorRef.current = placeCursorFromTab
  useEffect(() => registerScreenCursor('planung', () => placeCursorRef.current()), [])

  // Coming back to the screen: scroll and cursor exactly where they were —
  // also right after a reload, as soon as the report exists.
  const hasReport = report !== null
  useLayoutEffect(() => {
    if (!active || !hasReport) return
    const el = scrollRef.current
    if (!el) return
    el.scrollTop = scrollTopRef.current
    const cell = lastCellRef.current
    if (cell) {
      el.querySelector(`[data-nav-row="${CSS.escape(cell.row)}"][data-nav-col="${cell.col}"]`)?.focus({ preventScroll: true })
    }
  }, [active, hasReport])

  if (!report) return null

  return (
    <div
      ref={scrollRef}
      onScroll={(e) => {
        // A hidden element reports 0; only remember real scrolling.
        if (e.currentTarget.offsetParent !== null) {
          scrollTopRef.current = e.currentTarget.scrollTop
          ui.set('planung', 'scrollTop', scrollTopRef.current)
        }
      }}
      onFocus={(e) => {
        const t = e.target
        if (t.dataset?.navRow !== undefined) {
          lastCellRef.current = { row: t.dataset.navRow, col: t.dataset.navCol }
          ui.set('planung', 'cell', lastCellRef.current)
        }
      }}
      className="min-h-0 flex-1 overflow-auto px-4 py-4 md:px-5"
    >
      <div className="mb-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-[var(--color-text-muted)]">
        <span>
          Referenzjahr <b className="text-[var(--color-text)]">{refYear}</b> · Prog (tatsächlich)
          {refOpenMonths > 0 && (
            <span className="ml-2 text-[var(--color-needs-attention)]" title="In Verlauf ist für diese Monate das Häkchen „abgeschlossen“ nicht gesetzt; dort gilt Plan 1 statt der echten Buchungen.">
              ⚠ {refOpenMonths} {refOpenMonths === 1 ? 'Monat' : 'Monate'} nicht abgeschlossen (dort gilt Plan 1)
            </span>
          )}
        </span>
        <span className="flex flex-wrap items-center gap-2">
          <span className="whitespace-nowrap">
            Planungsjahr <b className="text-[var(--color-text)]">{planYear}</b> · Spalte zeigt:
          </span>
          <span className="flex gap-0.5 rounded-lg bg-[var(--color-line-row-tint)] p-0.5" role="radiogroup" aria-label="Quelle der Planungsspalte">
            {LENSES.map((l) => (
              <button
                key={l.id}
                type="button"
                role="radio"
                aria-checked={lens === l.id}
                onClick={() => chooseLens(l.id)}
                className={`whitespace-nowrap rounded-md px-3 py-1 text-sm font-medium ${
                  lens === l.id ? 'bg-[var(--color-surface)] text-[var(--color-computed)] shadow-sm' : ''
                }`}
              >
                {l.label}
              </button>
            ))}
          </span>
        </span>
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={showComments} onChange={(e) => chooseShowComments(e.target.checked)} />
          Kommentare
        </label>
      </div>

      <BudgetChart years={[report.ref, report.plan]} />

      <div className="hidden md:block">
        <ReportTable report={report} savePuffer={savePuffer} {...commentProps} />
      </div>
      <div className="md:hidden">
        <ReportCards report={report} savePuffer={savePuffer} {...commentProps} />
      </div>
    </div>
  )
}

// Budget (green) against a stacked Ausgaben (amber) + Rücklagen (purple)
// bar, per year (§3c) — horizontal, plain divs, no chart library needed
// for four bars. Rücklagen that net *out* of savings (a positive figure)
// can't be drawn as a stacked segment and simply don't add width.
const RENTE_COLOR = 'var(--series-5)'

function BudgetChart({ years }) {
  const bars = years.map((y) => {
    const budget = Math.max(0, y.budget)
    // The Budget bar in three parts, in the order of the bar below (Dec 2026, Markus): green = Einnahmen −
    // Fixkosten, purple = taken out of the Rücklagen (same purple as "paid in" below), blue = the
    // Jahresanfang after the Puffer. A negative Jahresanfang is already taken off and named in red.
    const start = y.startCash
    const entnommen = Math.max(0, y.entnahmen ?? 0)
    const own = Math.max(0, budget - entnommen - Math.max(0, start))
    const ruecklagenAll = Math.max(0, -y.einbezahlt)
    const rente = Math.min(ruecklagenAll, Math.max(0, -(y.renteEinbezahlt ?? 0)))
    return { year: y.year, budget, start, segments: [own, entnommen, Math.max(0, start)], ausgaben: Math.max(0, -y.ausgaben), ruecklagen: ruecklagenAll - rente, rente }
  })
  const max = Math.max(1, ...bars.flatMap((b) => [b.budget, b.ausgaben + b.ruecklagen + b.rente]))
  const pct = (v) => `${(v / max) * 100}%`
  const COLORS = ['var(--color-income)', 'var(--color-savings)', 'var(--color-computed)']
  return (
    <section className="mb-5 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] p-4 text-sm">
      <h3 className="mb-3 font-semibold">Budget vs. Ausgaben + Rücklagen</h3>
      <div className="flex flex-col gap-4">
        {bars.map((b) => {
          const segSum = b.segments.reduce((a, v) => a + v, 0) || 1
          const shown = b.segments.map((v, k) => ({ v, color: COLORS[k] })).filter((x) => x.v > 0)
          return (
            <div key={b.year} className="grid grid-cols-[3rem_1fr] items-center gap-x-3 gap-y-1">
              <span className={`${b.start < 0 ? 'row-span-3' : 'row-span-2'} font-semibold`}>{b.year}</span>
              {/* Each bar sits in a track that takes the room left by its amount, so a long label or
                  note can never squeeze the bar away (Dec 2026, phone); the red note gets its own line. */}
              <div className="flex items-center gap-2">
                <div className="min-w-0 flex-1">
                  <div className="flex h-4 overflow-hidden rounded-sm" style={{ width: pct(b.budget) }}>
                    {shown.map((x) => (
                      <div key={x.color} className="h-full" style={{ width: `${(x.v / segSum) * 100}%`, backgroundColor: x.color }} />
                    ))}
                  </div>
                </div>
                <span className="tabular-figure w-24 shrink-0 whitespace-nowrap text-right">{euro(b.budget)}</span>
              </div>
              {b.start < 0 && <span className="col-start-2 text-xs text-[var(--color-alert)]">Jahresanfang {euro(b.start)} — schon abgezogen</span>}
              <div className="flex items-center gap-2">
                <div className="min-w-0 flex-1">
                {/* Ausgaben · Rücklagen · Rente (Dec 2026, Markus: the Rente pot as its own part) */}
                <div className="flex h-4 overflow-hidden rounded-sm" style={{ width: pct(b.ausgaben + b.ruecklagen + b.rente) }}>
                  {[
                    [b.ausgaben, 'var(--color-expense)'],
                    [b.ruecklagen, 'var(--color-savings)'],
                    [b.rente, RENTE_COLOR],
                  ]
                    .filter(([v]) => v > 0)
                    .map(([v, color]) => (
                      <div key={color} className="h-full" style={{ width: `${(v / (b.ausgaben + b.ruecklagen + b.rente || 1)) * 100}%`, backgroundColor: color }} />
                    ))}
                </div>
                </div>
                <span className="tabular-figure w-24 shrink-0 whitespace-nowrap text-right">{euro(b.ausgaben + b.ruecklagen + b.rente)}</span>
              </div>
            </div>
          )
        })}
      </div>
      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-[var(--color-text-muted)]">
        <Legend color="var(--color-income)" label="Einnahmen − Fixkosten" />
        <Legend color="var(--color-savings)" label="Rücklagen (oben entnommen, unten einbezahlt)" />
        <Legend color="var(--color-computed)" label="Jahresanfang" />
        <Legend color="var(--color-expense)" label="Ausgaben" />
        <Legend color={RENTE_COLOR} label="Rente" />
      </div>
    </section>
  )
}

function Legend({ color, label }) {
  return (
    <span className="flex items-center gap-1.5">
      <span className="inline-block h-2.5 w-2.5 rounded-sm" style={{ backgroundColor: color }} />
      {label}
    </span>
  )
}

// The Puffer — the only number typed on this screen (§2.7a). Shown as the
// negative amount it subtracts; editing takes the plain positive figure.
function PufferCell({ cents, onSave, label, navCol }) {
  const [draft, setDraft] = useState(null)
  const btnRef = useRef(null)
  const returnFocus = useRef(false)
  // After Enter/Escape the cursor stays on the cell (so the arrow keys keep
  // working); leaving by clicking elsewhere must not steal focus back.
  useEffect(() => {
    if (draft === null && returnFocus.current) {
      returnFocus.current = false
      btnRef.current?.focus()
    }
  }, [draft])
  const start = (text) => setDraft(text ?? (cents ? centsToWholeEuro(cents) : ''))
  if (draft === null) {
    return (
      <button
        ref={btnRef}
        type="button"
        {...(navCol === undefined ? {} : { 'data-nav-row': 'puffer', 'data-nav-col': navCol })}
        // Double click (or Enter/F2) to edit, like the grids (Oct 2026,
        // Markus) — a single click only selects; typing a digit starts
        // editing with it.
        onDoubleClick={() => start()}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === 'F2') {
            e.preventDefault()
            start()
          } else if (!e.ctrlKey && !e.metaKey && !e.altKey && (/^[0-9-]$/.test(e.key) || e.key === 'Backspace' || e.key === 'Delete')) {
            e.preventDefault()
            start(/^[0-9-]$/.test(e.key) ? e.key : '')
          }
        }}
        title="Puffer — Doppelklick zum Bearbeiten"
        aria-label={`${label} bearbeiten`}
        className="tabular-figure scroll-mt-14 underline decoration-dotted underline-offset-2"
      >
        {euro(-cents)}
      </button>
    )
  }
  function commit(keepCursor) {
    const parsed = parseWholeEuroInput(draft)
    if (parsed !== null) onSave(Math.abs(parsed))
    returnFocus.current = keepCursor
    setDraft(null)
  }
  return (
    <input
      autoFocus
      inputMode="numeric"
      aria-label={label}
      value={draft}
      onChange={(e) => setDraft(e.target.value)}
      onBlur={() => commit(false)}
      onKeyDown={(e) => {
        if (e.key === 'Enter') commit(true)
        if (e.key === 'Escape') {
          returnFocus.current = true
          setDraft(null)
        }
      }}
      className="tabular-figure w-24 rounded border border-[var(--color-border)] bg-[var(--color-surface)] px-1 text-right"
    />
  )
}

// One comment cell: a plain textarea that grows with its content, so the
// row grows with it (Oct 2026, Markus: "the cells will have to expand
// flexibly with the content of the comments"). Like a grid cell it is only
// *selected* by a single click; a double click (or Enter/F2, or simply typing) starts editing
// (Oct 2026, Markus). While editing, the arrow keys move the text cursor, Enter adds a line and
// Escape saves and leaves the text (Nov 2026, Markus – as in Verlauf); clicking away saves too
// (and so does the screen going away mid-edit).
function CommentBox({ y, target, c, cell = true, navCol }) {
  const saved = c.commentFor.get(`${y}:${target.targetId}${target.dir === 'out' ? ':out' : ''}`) ?? ''
  const [draft, setDraft] = useState(saved)
  const [editing, setEditing] = useState(false)
  const ref = useRef(null)
  const editingRef = useRef(false)
  editingRef.current = editing
  const latest = useRef({ draft, saved })
  latest.current = { draft, saved }

  // A change arriving from Firestore replaces the text unless it's being edited.
  useEffect(() => {
    if (!editingRef.current) setDraft(saved)
  }, [saved])

  function fit() {
    const el = ref.current
    // Measuring a hidden box (screen switched away, or the other layout)
    // would collapse it to 0 — keep the last height instead.
    if (!el || el.offsetParent === null) return
    el.style.height = 'auto'
    el.style.height = `${el.scrollHeight}px`
  }
  useLayoutEffect(fit, [draft, c.active])
  useEffect(() => {
    window.addEventListener('resize', fit)
    return () => window.removeEventListener('resize', fit)
  }, [])

  // Entering edit mode puts the caret at the end of the text – except after a click, which keeps the
  // caret where the click put it (Nov 2026, Markus: one click edits, like Verlauf's comment box).
  const clickStartRef = useRef(false)
  useEffect(() => {
    if (!editing) return
    const el = ref.current
    el.focus()
    if (clickStartRef.current) clickStartRef.current = false
    else el.setSelectionRange(el.value.length, el.value.length)
  }, [editing])

  function commit() {
    const { draft: d, saved: s } = latest.current
    if (d.trim() !== s) c.saveComment(y, target, d.trim())
  }
  const commitRef = useRef(commit)
  commitRef.current = commit
  useEffect(() => () => commitRef.current(), [])

  return (
    <textarea
      ref={ref}
      rows={1}
      value={draft}
      readOnly={!editing}
      {...(navCol === undefined ? {} : { 'data-nav-row': `${target.targetId}${target.dir === 'out' ? ':out' : ''}`, 'data-nav-col': navCol })}
      aria-label={`Kommentar ${y} ${target.label}`}
      placeholder={cell ? undefined : '+ Kommentar'}
      title={editing ? undefined : 'Klicken zum Bearbeiten'}
      onClick={() => {
        if (editing) return
        clickStartRef.current = true
        setEditing(true)
      }}
      onChange={(e) => setDraft(e.target.value)}
      onBlur={() => {
        setEditing(false)
        commit()
      }}
      onKeyDown={(e) => {
        if (!editing) {
          if (e.key === 'Enter' || e.key === 'F2') {
            e.preventDefault()
            setEditing(true)
          } else if (!e.ctrlKey && !e.metaKey && !e.altKey && (e.key.length === 1 || e.key === 'Backspace' || e.key === 'Delete')) {
            // Typing on a selected cell starts editing with what was typed
            // replacing the old text, like the grids; Backspace/Delete
            // start from an empty cell.
            e.preventDefault()
            setDraft(e.key.length === 1 ? e.key : '')
            setEditing(true)
          }
          return
        }
        // Same as Verlauf's comment box (Nov 2026, Markus): Enter is a line break, Esc saves and
        // leaves the text (the cell stays selected, so the arrow keys move between cells again).
        if (e.key === 'Escape') {
          e.preventDefault()
          commit()
          setEditing(false)
        }
      }}
      className={
        'block w-full scroll-mt-14 resize-none overflow-hidden bg-transparent text-sm leading-5 whitespace-pre-wrap focus:outline-2 focus:-outline-offset-2 focus:outline-[var(--color-computed)] ' +
        (editing ? 'cursor-text bg-[var(--color-surface)] ' : 'cursor-default caret-transparent hover:bg-[var(--color-line-row-tint)] ') +
        (cell
          ? 'px-3 py-1'
          : draft || editing
            ? 'rounded border border-[var(--color-border)] px-2 py-1'
            : // phone cards (Dec 2026): an empty comment is a slim dashed line, not a full box
              'rounded border border-dashed border-[var(--color-border)] px-2 py-0 text-xs leading-5 placeholder:text-[var(--color-text-muted)]')
      }
    />
  )
}

function splitPill(split) {
  // no badge where plus and minus months mix: a regular share means nothing there (planSplit)
  if (split.percent === null) return null
  if (split.regularYear === 0 && split.lumpYear === 0) return null
  return `${split.percent}/${100 - split.percent}`
}

// Same cell conventions as Verlauf's grid: 14px text, ~30px rows, figures
// in the tabular JetBrains Mono face (`tabular-figure`, index.css), a
// value of exactly 0 shown blank, and the category name cells tinted by
// section (SECTION_TINT).
const TH_BASE = 'sticky top-0 whitespace-nowrap border-b border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-3 font-medium'
const TH = `${TH_BASE} z-10 text-right`
const TD = 'tabular-figure whitespace-nowrap border-b border-[var(--color-border)] px-3 py-1 text-right align-top'
const NAME_TD = 'sticky left-0 whitespace-nowrap border-b border-[var(--color-border)] px-3 py-1 text-left align-top'
// A comment column cell has no padding of its own — the textarea inside
// fills it, so the whole cell is the click target.
const COMMENT_TD = 'min-w-[14rem] border-b border-[var(--color-border)] p-0 align-top'
// The vertical grid line between the 2025 block (figures + comment) and the
// 2026 block (Oct 2026, Markus) — a left border on every 2026 figure cell.
const DIVIDER = 'border-l'

function blankZero(cents) {
  return cents === 0 ? '' : euro(cents)
}

// A group header row that carries its own group's totals (Markus, Sept
// 2026: "put the sub group totals into the subgroup headers") — label and
// every figure in the group's own color, the whole row in its section tint.
function GroupHeader({ t, section, showComments }) {
  const style = { backgroundColor: SECTION_TINT_STRONG[section], color: SECTION_COLOR[section] }
  return (
    <tr className="font-semibold" style={style}>
      <td className={NAME_TD} style={style}>
        {t.label}
      </td>
      <td className={TD}>{blankZero(t.ref)}</td>
      {showComments && <td className={COMMENT_TD} />}
      <td className={`${TD} ${DIVIDER}`}>{blankZero(t.plan)}</td>
      {showComments && <td className={COMMENT_TD} />}
      <td className={TD}>{blankZero(t.split.regularYear)}</td>
      <td className={TD}>{blankZero(t.split.regularMonth)}</td>
      <td className={TD}>{blankZero(t.split.lumpYear)}</td>
      <td className="border-b border-[var(--color-border)]" />
    </tr>
  )
}

// A figure that opens its row in Verlauf on click.
const OPEN_TD = 'cursor-pointer hover:underline'

function DataRow({ r, section, c }) {
  const { refYear, planYear, showComments } = c
  const pill = splitPill(r.split)
  return (
    <tr>
      <td className={`${NAME_TD} pl-6`} style={{ backgroundColor: SECTION_TINT[section] }}>
        {r.label}
      </td>
      <td className={`${TD} ${OPEN_TD}`} onClick={() => c.openInVerlauf(r, 'ref')} title={`In Verlauf öffnen (${refYear} Prog)`}>
        {blankZero(r.ref)}
      </td>
      {showComments && (
        <td className={COMMENT_TD}>
          <CommentBox y={refYear} target={r} c={c} navCol={0} />
        </td>
      )}
      <td className={`${TD} ${DIVIDER} ${OPEN_TD}`} onClick={() => c.openInVerlauf(r, 'plan')} title={`In Verlauf öffnen (${c.planLabel})`}>
        {blankZero(r.plan)}
      </td>
      {showComments && (
        <td className={COMMENT_TD}>
          <CommentBox y={planYear} target={r} c={c} navCol={1} />
        </td>
      )}
      <td className={TD}>{blankZero(r.split.regularYear)}</td>
      <td className={TD}>{blankZero(r.split.regularMonth)}</td>
      <td className={TD}>
        {blankZero(r.split.lumpYear)}
      </td>
      <td className="whitespace-nowrap border-b border-[var(--color-border)] px-3 py-1 text-center align-top">
        {pill && (
          <span className="inline-block rounded-full bg-[var(--color-savings-tint)] px-1.5 py-px text-xs font-medium text-[var(--color-savings)]">
            {pill}
          </span>
        )}
      </td>
    </tr>
  )
}

function Group({ t, rows, section, c }) {
  return (
    <>
      <GroupHeader t={t} section={section} showComments={c.showComments} />
      {rows.map((r) => (
        <DataRow key={`${r.targetId}:${r.dir ?? ''}`} r={r} section={section} c={c} />
      ))}
    </>
  )
}

// A summary row (Jahresanfang, Budget band): only the two year columns
// carry a value. Each value is either plain cents or `{ node, color }`.
function BandRow({ label, refValue, planValue, color, bold = false, tint, showComments, split = null }) {
  const cell = (v) => (typeof v === 'number' ? { node: euro(v), color } : { node: v.node, color: color ?? v.color })
  const r = cell(refValue)
  const p = cell(planValue)
  return (
    <tr className={bold ? 'font-semibold' : ''} style={tint ? { backgroundColor: tint } : undefined}>
      <td className={`${NAME_TD} ${tint ? '' : 'bg-[var(--color-surface)]'}`} style={{ ...(color ? { color } : {}), ...(tint ? { backgroundColor: tint } : {}) }}>
        {label}
      </td>
      <td className={TD} style={r.color ? { color: r.color } : undefined}>
        {r.node}
      </td>
      {showComments && <td className="border-b border-[var(--color-border)]" />}
      <td className={`${TD} ${DIVIDER}`} style={p.color ? { color: p.color } : undefined}>
        {p.node}
      </td>
      {showComments && <td className="border-b border-[var(--color-border)]" />}
      {split ? (
        // Regulär/Einmal of the planning column (Nov 2026, Markus: the yellow lines too)
        <>
          <td className={TD}>{blankZero(split.regularYear)}</td>
          <td className={TD}>{blankZero(split.regularMonth)}</td>
          <td className={TD}>{blankZero(split.lumpYear)}</td>
          <td className="whitespace-nowrap border-b border-[var(--color-border)] px-3 py-1 text-center align-top">
            {splitPill(split) && (
              <span className="inline-block rounded-full bg-[var(--color-savings-tint)] px-1.5 py-px text-xs font-medium text-[var(--color-savings)]">{splitPill(split)}</span>
            )}
          </td>
        </>
      ) : (
        <td colSpan={4} className="border-b border-[var(--color-border)]" />
      )}
    </tr>
  )
}

// The visual split between the report's three blocks (Markus, Sept 2026):
// Einnahmen/Fixkosten → the Budget band → Ausgaben.
function BlockGap({ showComments }) {
  return (
    <tr aria-hidden="true">
      <td colSpan={showComments ? 9 : 7} className="h-5 border-b border-[var(--color-border)] bg-[var(--color-bg)] p-0" />
    </tr>
  )
}

// Arrow keys move the cursor between the editable cells (the two Puffer
// figures, then every comment cell) like in the grids (Oct 2026, Markus). A
// cell carries `data-nav-row` (its row) and `data-nav-col` (0 = the 2025
// block, 1 = the 2026 block), so a Puffer cell and the comment cell under it
// line up. Not while a cell is being edited — there the arrows move the text
// caret as usual.
function moveCursor(e) {
  const t = e.target
  if (!(t instanceof HTMLElement) || t.dataset.navRow === undefined) return
  if (t.tagName === 'TEXTAREA' && !t.readOnly) return
  const step = { ArrowUp: [1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[e.key]
  if (!step) return
  const cells = new Map()
  const rows = []
  for (const el of e.currentTarget.querySelectorAll('[data-nav-row]')) {
    if (!rows.includes(el.dataset.navRow)) rows.push(el.dataset.navRow)
    cells.set(`${el.dataset.navRow}|${el.dataset.navCol}`, el)
  }
  let r = rows.indexOf(t.dataset.navRow)
  let col = Number(t.dataset.navCol)
  let next = null
  if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
    const dy = e.key === 'ArrowUp' ? -1 : 1
    for (r += dy; r >= 0 && r < rows.length && !next; r += dy) next = cells.get(`${rows[r]}|${col}`) ?? null
  } else {
    next = cells.get(`${rows[r]}|${col + step[1]}`) ?? null
  }
  e.preventDefault()
  if (next) {
    next.focus()
    next.scrollIntoView({ block: 'nearest' })
  }
}

function ReportTable({ report, savePuffer, ...c }) {
  const { refYear, planYear, showComments } = c
  const { ref, plan } = report
  return (
    <table onKeyDown={moveCursor} className="w-full border-separate border-spacing-0 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] text-sm">
      <thead>
        <tr>
          <th className={`${TH_BASE} left-0 z-20 text-left`}>Kategorie</th>
          <th className={TH}>{c.refLabel}</th>
          {showComments && <th className={`${TH_BASE} z-10 min-w-[14rem] text-left`}>Kommentare</th>}
          <th className={`${TH} ${DIVIDER}`}>{c.planLabel}</th>
          {showComments && <th className={`${TH_BASE} z-10 min-w-[14rem] text-left`}>Kommentare</th>}
          <th className={TH}>Regulär Jahr</th>
          <th className={TH}>Regulär Monat</th>
          <th className={TH}>Einmal Jahr</th>
          <th className={`${TH_BASE} z-10 text-center`}>Anteil</th>
        </tr>
      </thead>
      <tbody>
        {/* "vorl." = the year before still has open months: its Prognose year end, not a real balance (Nov 2026) */}
        <BandRow
          label="Alle Barkonten (ohne Investment Cash)"
          refValue={ref.provisional ? { node: <span title={`Prognose-Jahresende ${ref.year - 1} (noch offene Monate)`}>{euro(ref.barkontenStart)} (vorl.)</span> } : ref.barkontenStart}
          planValue={plan.provisional ? { node: <span title={`Prognose-Jahresende ${plan.year - 1} (noch offene Monate)`}>{euro(plan.barkontenStart)} (vorl.)</span> } : plan.barkontenStart}
          color="var(--color-computed)"
          showComments={showComments}
        />
        <BandRow label="+ Chèques Vacances & eCESU" refValue={ref.gutscheine} planValue={plan.gutscheine} color="var(--color-computed)" showComments={showComments} />
        <BandRow label="+ offene Außenstände (1.1.)" refValue={ref.aussenstaende} planValue={plan.aussenstaende} color="var(--color-computed)" showComments={showComments} />
        <BandRow
          label="Puffer"
          refValue={{ node: <PufferCell cents={ref.puffer} onSave={(v) => savePuffer(refYear, v)} label={`Puffer ${refYear}`} navCol={0} /> }}
          planValue={{ node: <PufferCell cents={plan.puffer} onSave={(v) => savePuffer(planYear, v)} label={`Puffer ${planYear}`} navCol={1} /> }}
          showComments={showComments}
        />
        <BandRow label="Jahresanfang (Summe − Puffer)" refValue={ref.startCash} planValue={plan.startCash} color="var(--color-computed)" bold showComments={showComments} />
        <Group t={report.einnahmenTotal} rows={report.einnahmen} section="einnahmen" c={c} />
        <Group t={report.fixkostenTotal} rows={report.fixkosten} section="fixkosten" c={c} />

        <BlockGap showComments={showComments} />
        {/* Rücklagen rows that give back more than they take this year (Nov 2026): money back into the cash */}
        <BandRow label="+ aus Rücklagen entnommen" refValue={ref.entnahmen} planValue={plan.entnahmen} color="var(--color-savings)" tint={BUDGET_BAND_TINT} showComments={showComments} split={report.bandSplits.entnommen} />
        {/* The yellow band reads as one calculation (Nov 2026, Markus): + aus Rücklagen = Budget,
            − Ausgaben − in Rücklagen = Jahresergebnis (was "Ausgaben vs. Budget"). */}
        <BandRow label="= Budget" refValue={ref.budget} planValue={plan.budget} color="var(--color-computed)" bold tint={BUDGET_BAND_TINT} showComments={showComments} split={report.bandSplits.budget} />
        <BandRow label="− Ausgaben" refValue={ref.ausgaben} planValue={plan.ausgaben} color="var(--color-expense)" tint={BUDGET_BAND_TINT} showComments={showComments} split={report.bandSplits.ausgaben} />
        {/* "in Rücklagen einbezahlt" in two rows (Dec 2026, Markus): the pots, and Rente */}
        <BandRow label="− in Rücklagen einbezahlt" refValue={ref.einbezahlt - ref.renteEinbezahlt} planValue={plan.einbezahlt - plan.renteEinbezahlt} color="var(--color-savings)" tint={BUDGET_BAND_TINT} showComments={showComments} split={report.bandSplits.einbezahltOhneRente} />
        <BandRow label="− in Rente einbezahlt" refValue={ref.renteEinbezahlt} planValue={plan.renteEinbezahlt} color={RENTE_COLOR} tint={BUDGET_BAND_TINT} showComments={showComments} split={report.bandSplits.rente} />
        <BandRow
          label="= Jahresergebnis"
          refValue={{ node: euro(ref.ausgabenVsBudget), color: deltaColor(ref.ausgabenVsBudget) }}
          planValue={{ node: euro(plan.ausgabenVsBudget), color: deltaColor(plan.ausgabenVsBudget) }}
          bold
          tint={BUDGET_BAND_TINT}
          showComments={showComments}
          split={report.bandSplits.ergebnis}
        />

        <BlockGap showComments={showComments} />
        <GroupHeader t={report.ausgabenInklTotal} section="ausgabenHead" showComments={showComments} />
        {report.ausgabenGroups.map((g) => (
          <Group key={g.name} t={g.total} rows={g.rows} section="ausgaben" c={c} />
        ))}
        {/* Rücklagen: both directions as their own totals (Nov 2026), then the rows */}
        <GroupHeader t={report.einbezahltTotal} section="ruecklagen" showComments={showComments} />
        <Group t={report.entnommenTotal} rows={report.ruecklagen} section="ruecklagen" c={c} />

        {/* Below the Budget, outside it (Nov 2026): what is invested from Investment Cash, and how much
            is left there at the end of the year. */}
        <BlockGap showComments={showComments} />
        <Group t={report.anlageTotal} rows={report.anlage} section="anlage" c={c} />
        <BandRow label="Investment Cash am Jahresanfang" refValue={ref.ic.start} planValue={plan.ic.start} color="var(--color-income)" showComments={showComments} />
        <BandRow label="+ aufgefüllt (Zeile Investment Cash)" refValue={ref.ic.in} planValue={plan.ic.in} color="var(--color-income)" showComments={showComments} />
        <BandRow label="− investiert (Anlage-Zeilen)" refValue={-ref.ic.invested} planValue={-plan.ic.invested} color="var(--color-income)" showComments={showComments} />
        <BandRow
          label="= Investment Cash am Jahresende"
          refValue={{ node: euro(ref.ic.end), color: ref.ic.end < 0 ? 'var(--color-alert)' : 'var(--color-income)' }}
          planValue={{ node: euro(plan.ic.end), color: plan.ic.end < 0 ? 'var(--color-alert)' : 'var(--color-income)' }}
          bold
          showComments={showComments}
        />
      </tbody>
    </table>
  )
}

// Phone (§1b.7): the same report as a scrolling stack of cards — one code
// path, just a different arrangement below the md breakpoint.
function Card({ r, c }) {
  const { refYear, planYear, showComments } = c
  const pill = splitPill(r.split)
  return (
    <div className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] p-3 text-sm">
      <div className="mb-1 font-semibold">{r.label}</div>
      {[
        [refYear, c.refLabel, r.ref, 'ref'],
        [planYear, c.planLabel, r.plan, 'plan'],
      ].map(([y, title, v, which]) => (
        <div key={y} className="mb-1">
          <div className="flex justify-between">
            <span className="text-[var(--color-text-muted)]">{title}</span>
            <button type="button" className={`tabular-figure ${OPEN_TD}`} onClick={() => c.openInVerlauf(r, which)}>
              {euro(v)}
            </button>
          </div>
          {showComments && (
            <div className="mt-0.5">
              <CommentBox y={y} target={r} c={c} cell={false} />
            </div>
          )}
        </div>
      ))}
      {pill && (
        <div className="mt-1 flex justify-between text-[var(--color-savings)]">
          <span>
            Regulär {r.split.percent}% · Einmal {100 - r.split.percent}%
          </span>
          <span className="tabular-figure">{euro(r.split.lumpYear)}</span>
        </div>
      )}
    </div>
  )
}

// A card-stack section header carrying its own total, in the group's own
// color and tint — the phone equivalent of GroupHeader.
function CardGroupHeader({ t, section }) {
  return (
    <div
      className="flex justify-between rounded-md px-3 py-1.5 text-sm font-semibold"
      style={{ backgroundColor: SECTION_TINT[section], color: SECTION_COLOR[section] }}
    >
      <span className="min-w-0">{t.label}</span>
      <span className="tabular-figure shrink-0 whitespace-nowrap pl-3">{euro(t.plan)}</span>
    </div>
  )
}

function CardSection({ t, section, rows, c }) {
  return (
    <section className="flex flex-col gap-2">
      <CardGroupHeader t={t} section={section} />
      {rows.map((r) => (
        <Card key={`${r.targetId}:${r.dir ?? ''}`} r={r} c={c} />
      ))}
    </section>
  )
}

function Line({ label, value, color }) {
  return (
    <div className="flex justify-between gap-3">
      <span className="min-w-0">{label}</span>
      <span className="tabular-figure shrink-0 whitespace-nowrap" style={color ? { color } : undefined}>
        {value}
      </span>
    </div>
  )
}

function ReportCards({ report, savePuffer, ...c }) {
  const { planYear } = c
  const { ref, plan } = report
  return (
    <div className="flex flex-col gap-4">
      <div className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] p-3 text-sm">
        <div className="mb-1 font-semibold">Jahresanfang</div>
        {[ref, plan].map((s) => (
          <div key={s.year} className="flex flex-col gap-0.5 border-t border-[var(--color-border)] py-1 first-of-type:border-t-0">
            {/* phone: a shorter label that fits one line (Dec 2026, Markus) */}
            <Line
              label={
                <>
                  <span className="md:hidden">Barkonten o. Inv.-Cash {s.year}{s.provisional ? ' (vorl.)' : ''}</span>
                  <span className="max-md:hidden">Alle Barkonten ohne Investment Cash {s.year}{s.provisional ? ' (vorläufig)' : ''}</span>
                </>
              }
              value={euro(s.barkontenStart)}
              color="var(--color-computed)"
            />
            <Line label="+ Chèques Vacances & eCESU" value={euro(s.gutscheine)} color="var(--color-computed)" />
            <Line label="+ offene Außenstände (1.1.)" value={euro(s.aussenstaende)} color="var(--color-computed)" />
            <Line label="Puffer" value={<PufferCell cents={s.puffer} onSave={(v) => savePuffer(s.year, v)} label={`Puffer ${s.year}`} />} />
            <Line label="Jahresanfang" value={euro(s.startCash)} color="var(--color-computed)" />
          </div>
        ))}
      </div>
      <CardSection t={report.einnahmenTotal} section="einnahmen" rows={report.einnahmen} c={c} />
      <CardSection t={report.fixkostenTotal} section="fixkosten" rows={report.fixkosten} c={c} />

      <div className="my-2 flex flex-col gap-0.5 rounded-lg border-2 border-[var(--color-computed)] p-3 text-sm font-semibold" style={{ backgroundColor: BUDGET_BAND_TINT }}>
        <Line label="+ aus Rücklagen entnommen" value={euro(plan.entnahmen)} color="var(--color-savings)" />
        <Line label={`= Budget ${planYear}`} value={euro(plan.budget)} color="var(--color-computed)" />
        <Line label="− Ausgaben" value={euro(plan.ausgaben)} color="var(--color-expense)" />
        <Line label="− in Rücklagen einbezahlt" value={euro(plan.einbezahlt - plan.renteEinbezahlt)} color="var(--color-savings)" />
        <Line label="− in Rente einbezahlt" value={euro(plan.renteEinbezahlt)} color={RENTE_COLOR} />
        <Line label="= Jahresergebnis" value={euro(plan.ausgabenVsBudget)} color={deltaColor(plan.ausgabenVsBudget)} />
      </div>

      <CardGroupHeader t={report.ausgabenInklTotal} section="ausgabenHead" />
      {report.ausgabenGroups.map((g) => (
        <CardSection key={g.name} t={g.total} section="ausgaben" rows={g.rows} c={c} />
      ))}
      <CardGroupHeader t={report.einbezahltTotal} section="ruecklagen" />
      <CardSection t={report.entnommenTotal} section="ruecklagen" rows={report.ruecklagen} c={c} />
      <CardSection t={report.anlageTotal} section="anlage" rows={report.anlage} c={c} />
      <div className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] p-3 text-sm text-[var(--color-income)]">
        <div className="mb-1 font-semibold">Investment Cash {report.plan.year}</div>
        <Line label="Jahresanfang" value={euro(report.plan.ic.start)} color="var(--color-income)" />
        <Line label="+ aufgefüllt" value={euro(report.plan.ic.in)} color="var(--color-income)" />
        <Line label="− investiert" value={euro(-report.plan.ic.invested)} color="var(--color-income)" />
        <Line label="= Jahresende" value={euro(report.plan.ic.end)} color={report.plan.ic.end < 0 ? 'var(--color-alert)' : 'var(--color-income)'} />
      </div>
    </div>
  )
}
