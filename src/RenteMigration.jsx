import { useState } from 'react'
import { collection, doc, getDocs, writeBatch } from 'firebase/firestore'

import { db } from './firebase'
import { CHUNK_SIZE } from './lib/backup'
import { balanceFingerprint, fingerprintDiff, planRenteMigration } from './lib/renteMigration'

// The one-time Rente conversion (spec.md §3c "Decided Dec 2026"): preview → Ausführen → self-check.
// Reads everything fresh from Firestore, writes in batches, reads again and compares every account's
// balance at every month end with the state before — the contract account itself excepted.
const COLS = ['accounts', 'tags', 'transactions', 'budgets', 'cellComments', 'categoryYearSettings', 'categorizationRules']
const euro = (cents) => `${(cents / 100).toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €`

async function loadAll() {
  const out = {}
  for (const c of COLS) out[c] = (await getDocs(collection(db, c))).docs.map((d) => d.data())
  return out
}
const yearsOf = (transactions) => {
  const ys = new Set(transactions.map((t) => Number(String(t.date).slice(0, 4))).filter(Boolean))
  return [...ys].sort()
}

export default function RenteMigration() {
  const [state, setState] = useState({ step: 'idle' })

  async function preview() {
    setState({ step: 'loading' })
    const data = await loadAll()
    setState({ step: 'preview', data, plan: planRenteMigration(data) })
  }

  async function run() {
    const { data, plan } = state
    setState({ step: 'running' })
    const years = yearsOf(data.transactions)
    const before = balanceFingerprint(data.accounts, data.transactions, years)
    const ops = [...plan.deletes.map((d) => (b) => b.delete(doc(db, d.col, d.id))), ...plan.sets.map((s) => (b) => b.set(doc(db, s.col, s.id), s.data))]
    for (let i = 0; i < ops.length; i += CHUNK_SIZE) {
      const batch = writeBatch(db)
      ops.slice(i, i + CHUNK_SIZE).forEach((op) => op(batch))
      await batch.commit()
    }
    const after = await loadAll()
    const diff = fingerprintDiff(before, balanceFingerprint(after.accounts, after.transactions, years))
    setState({ step: 'done', diff, left: planRenteMigration(after).summary.txCount })
  }

  const s = state.plan?.summary
  return (
    <section className="flex flex-col gap-2 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] p-4 text-sm">
      <h3 className="font-semibold">Umstellung: Rente als Geldanlage</h3>
      <p className="text-[var(--color-text-muted)]">
        Rente-Buchungen werden Überweisungen BNP → „Abeille Rente“ (Topf „Rente“); die BNP-Seite bleibt genau wie auf dem Kontoauszug. Plan-Zeilen und Kommentare ziehen mit. Vorher eine Sicherung herunterladen.
      </p>
      {state.step === 'idle' && (
        <button type="button" onClick={preview} className="self-start rounded-md border border-[var(--color-border)] px-3 py-1.5 hover:bg-[var(--color-bg)]">
          Vorschau
        </button>
      )}
      {(state.step === 'loading' || state.step === 'running') && <p>{state.step === 'loading' ? 'Lädt…' : 'Schreibt und prüft…'}</p>}
      {state.step === 'preview' &&
        (s.txCount === 0 && s.budgetCount === 0 ? (
          <p className="text-[var(--color-plan-ok)]">Nichts mehr umzustellen — schon erledigt.</p>
        ) : (
          <>
            <ul className="list-disc pl-5">
              <li>
                {s.txCount} Rente-Buchungen, zusammen {euro(s.txSum)} ({Object.entries(s.byYear).map(([y, c]) => `${y}: ${euro(c)}`).join(' · ')})
              </li>
              <li>{s.budgetCount} Plan-Zeilen (Plan0/Plan1) ziehen in die Zeile „Rente“ der Rücklagen</li>
              <li>{s.writes} Schreibvorgänge insgesamt</li>
              {state.plan.skipped.length > 0 && <li className="text-[var(--color-alert)]">{state.plan.skipped.length} Buchungen bleiben wie sie sind (aufgeteilt o. ä.) — bitte von Hand prüfen</li>}
            </ul>
            <div className="flex gap-2">
              <button type="button" onClick={run} className="rounded-md bg-[var(--color-computed)] px-3 py-1.5 font-medium text-white">
                Ausführen
              </button>
              <button type="button" onClick={() => setState({ step: 'idle' })} className="rounded-md border border-[var(--color-border)] px-3 py-1.5">
                Abbrechen
              </button>
            </div>
          </>
        ))}
      {state.step === 'done' && (
        <p className={state.diff.length === 0 && state.left === 0 ? 'text-[var(--color-plan-ok)]' : 'text-[var(--color-alert)]'}>
          {state.diff.length === 0 ? '✓ Kontostände unverändert (alle Konten, jedes Monatsende).' : `⚠ ${state.diff.length} Kontostände weichen ab: ${state.diff.slice(0, 5).join(', ')}`}{' '}
          {state.left === 0 ? 'Alle Rente-Buchungen umgestellt.' : `${state.left} Rente-Buchungen noch offen.`}
        </p>
      )}
    </section>
  )
}
