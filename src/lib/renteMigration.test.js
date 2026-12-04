import { describe, expect, it } from 'vitest'

import { applyPlan, balanceFingerprint, fingerprintDiff, planRenteMigration, RENTE_ACCOUNT_ID, RENTE_TAG_ID } from './renteMigration'
import { isAnlagePot, investmentCashTarget } from './investmentCash'

const accounts = [
  { id: 'bnp-konto', reportingGroup: 'Barkonten', group: 'cash' },
  { id: 'esop', reportingGroup: 'Geldanlage', group: 'investment-tracking' },
]
const tx = (id, date, cents, cat = 'sonstiges-rente', extra = {}) => ({ id, date, fromAccountId: 'bnp-konto', toAccountId: null, amountCents: cents, rawDescription: 'PRLV ABEILLE', displayLabel: 'Abeille', lines: [{ amountCents: cents, categoryId: cat, note: '', tags: [] }], ...extra })
const data = {
  accounts,
  tags: [],
  transactions: [tx('a', '2025-10-10', -50000), tx('b', '2026-01-10', -100000), tx('c', '2026-01-12', -2000, 'food')],
  budgets: [{ id: 'b-2026-plan1-sonstiges-rente-top-01', year: 2026, month: 1, planVersion: 'plan1', type: 'expense', categoryId: 'sonstiges-rente', allocationTagId: null, breakdownTagId: null, plannedAmountCents: -100000, note: 'x' }],
  cellComments: [{ id: '2026__categoryId:sonstiges-rente:Plan1__m11', year: 2026, rowId: 'categoryId:sonstiges-rente:Plan1', colId: 'm11', text: 'extra' }],
  categoryYearSettings: [{ id: '2027_sonstiges-rente', year: 2027, categoryId: 'sonstiges-rente', allocationTagId: null, comment: 'PER' }],
  categorizationRules: [{ id: 'rule-abeille', keyword: 'ABEILLE', categoryId: 'sonstiges-rente', label: 'Abeille' }],
}

describe('renteMigration', () => {
  const plan = planRenteMigration({ ...data, now: 1 })
  const after = applyPlan(data, plan)
  it('turns Rente expenses into transfers BNP → Abeille with the Rente pot, BNP side untouched', () => {
    expect(plan.summary).toMatchObject({ txCount: 2, txSum: 150000, byYear: { 2025: 50000, 2026: 100000 }, budgetCount: 1 })
    const b = after.transactions.find((t) => t.id === 'b')
    expect(b).toMatchObject({ fromAccountId: 'bnp-konto', toAccountId: RENTE_ACCOUNT_ID, amountCents: 100000, date: '2026-01-10', rawDescription: 'PRLV ABEILLE' })
    expect(b.lines).toEqual([{ amountCents: 100000, categoryId: null, note: '', tags: [RENTE_TAG_ID] }])
    expect(after.transactions.find((t) => t.id === 'c').lines[0].categoryId).toBe('food')
  })
  it('creates the account (retirement, Geldanlage) and the pot once', () => {
    expect(after.accounts.find((a) => a.id === RENTE_ACCOUNT_ID)).toMatchObject({ group: 'retirement', reportingGroup: 'Geldanlage' })
    expect(after.tags.find((t) => t.id === RENTE_TAG_ID)).toMatchObject({ class: 'allocation', reconciliationTargetAccountIds: [RENTE_ACCOUNT_ID] })
    expect(planRenteMigration({ ...after, now: 1 }).sets).toEqual([]) // running it again writes nothing
  })
  it('moves plan lines, comments and the import rule', () => {
    expect(after.budgets).toEqual([expect.objectContaining({ id: 'b-2026-plan1-rente-top-01', allocationTagId: RENTE_TAG_ID, categoryId: null, plannedAmountCents: -100000, note: 'x' })])
    expect(after.cellComments[0]).toMatchObject({ id: '2026__allocationTagId:rente:Plan1__m11', rowId: 'allocationTagId:rente:Plan1', text: 'extra' })
    expect(after.categoryYearSettings[0]).toMatchObject({ id: '2027_rente', allocationTagId: RENTE_TAG_ID, categoryId: null, comment: 'PER' })
    expect(after.categorizationRules[0]).toMatchObject({ categoryId: null, counterAccountId: RENTE_ACCOUNT_ID, tagIds: [RENTE_TAG_ID] })
  })
  it('leaves every existing account balance unchanged', () => {
    const years = [2025, 2026]
    expect(fingerprintDiff(balanceFingerprint(data.accounts, data.transactions, years), balanceFingerprint(after.accounts, after.transactions, years))).toEqual([])
  })
  it('skips split Rente bookings instead of guessing', () => {
    const split = { ...tx('s', '2026-02-10', -1000), lines: [{ amountCents: -600, categoryId: 'sonstiges-rente', tags: [] }, { amountCents: -400, categoryId: 'food', tags: [] }] }
    expect(planRenteMigration({ ...data, transactions: [split] }).skipped).toEqual([{ id: 's', date: '2026-02-10', reason: 'aufgeteilt' }])
  })
  it('the retirement account is neither an Anlage pot nor part of Investment Cash', () => {
    const all = after.accounts
    expect(isAnlagePot(after.tags[0], all)).toBe(false)
    expect(investmentCashTarget(all).investAccountIds).toEqual(['esop'])
  })
})
