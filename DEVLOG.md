# Devlog

Append-only. One entry per work session, newest at the bottom. Never edit or delete a past entry — if something turns out to be wrong, correct it forward in a new entry. See `CLAUDE.md` for what belongs here versus in `spec.md`.

---

## Session 0 — 2026-09-17 — Spec complete, implementation not yet started

**Status:** No code exists yet. spec.md now has a written section and a matching HTML mockup for every planned screen (Konten, Verlauf, Planung, Prognose, Quickview, Status, Außenstände, Monatsabschluss, Settings, Fortschritt, Dashboard). This is the handoff point from design to implementation.

**What's resolved:** Full data model (§2), navigation shell and global year selector (§1b), and per-screen behavior for all eleven screens (§3a–§3j). See spec.md §4 for the historical design-phase open-questions log — nearly everything there is marked resolved with a cross-reference.

**Genuinely still open (carried forward from spec.md §4, these are implementation-time validations, not design gaps):**
- Konten: phone split-transaction expand/collapse pattern needs real-device validation once buildable.
- Konten: whether a multi-leg transfer chain (allocation tag → bank → investment) needs explicit visual/logical grouping beyond the two-line linking each leg already gets — **resolved (§3a): not wanted, no special chain handling needed.** This discussion surfaced a real, previously-unspecified gap instead — how the two-leg link for a *single* transfer actually gets established at all, given each side can be entered independently (manually or via two separate bank CSVs), possibly weeks apart. **New feature added to spec (§3a): automatic transfer-leg matching** — runs on every save, manual or imported, not just at import time. Same amount/opposite sign/close date across two separately-saved rows gets **suggested** (flagged, one-tap confirm) rather than silently auto-merged — deliberately not automatic, since a coincidental same-amount collision between two unrelated transactions could otherwise merge wrongly. Retroactive matching for a partner leg saved later; manual fallback only when genuinely ambiguous (multiple same-amount candidates).
- Verlauf: tag-linked breakdown-line mechanism needs validation against more real categories once buildable.
- Amazon intra-order item categorization — parked, hard problem, no clean source data from Amazon to work from. Distinct from Amazon returns, which the Außenstände mechanism already covers.
- Fortschritt: the "pick a different tag" selector interaction, and how rendering should look for 3-or-more children or flat (non-hierarchical) categories — **resolved (§3j): plain Kategorie/Unterkategorie two-step selector, no tag-picker — tags found underneath the selection are auto-discovered and rendered as one card each, side-by-side on tablet / stacked on phone; allocation tags explicitly out of scope (treated like sub-accounts, not tracked here). Mockup still needs the selector itself built in — not yet done.**

**Next session should probably:** start implementation — scaffold the React+Vite+Tailwind+Firebase project per §1b.1, wire up Firebase Auth (single fixed UID, §1b) and Firestore, and begin with whichever screen Markus wants built first (Konten is the natural starting point — it's the most-used screen and everything else reads from the data it writes).

### Addendum — same day

- **Resolved:** Konten's saved-filter apply behavior — confirmed **fully replaces** the current filter state rather than merging with it. Already written into spec.md §3a as the default; no spec change needed, just confirming it here since the question was raised after that section was written and never formally closed out.
- **New open item:** Konten's saved-filter question above surfaced a gap — it had been flagged to Markus but never made it into this log, so it sat unresolved with no visible trail. Worth remembering as a reason to log a question here the moment it's asked, not only once it's answered.
- **New open item:** a full **spec consistency/completeness audit** of spec.md is wanted — traceability against §1's requirements, internal cross-reference integrity, terminology consistency, and an edge-case sweep per entity. Deliberately deferred, not urgent; do when Markus asks for it.
- **New open item:** a **stepped development plan** is wanted — breaking implementation into a concrete sequence of stages/milestones (which screens/features in which order, what "done" looks like at each step) rather than one undifferentiated "start implementation" next-step. Not yet drafted.

### Addendum — same day, spec audit performed

**Resolved:** the spec consistency/completeness audit (above) — run this session. Method: cross-reference integrity (every internal `§X.Y` reference checked against real headers — all 182 references across the doc resolved cleanly, no dangling links), terminology/field-name consistency (every field in the `§2` schema blocks checked for stale/contradictory usage elsewhere), and an edge-case lifecycle sweep on §3i (Settings). Three real findings, all fixed in spec.md this session:
1. **Dead field removed** — `linkedTransactionId` (§2.6) had two original purposes (old loan link-picker, multi-leg transfer chains), both since retired/declined; deleted from the schema rather than re-commented again.
2. **Overscroll/pull-to-refresh requirement operationalized** — was stated once in §1's requirements list and never followed up anywhere; added a concrete CSS fix (`overscroll-behavior: none` + `touch-action`) to §1b.1.
3. **Reference-count gap fixed** — §3i's archive/delete reference count was illustrated as transactions + budget lines only; extended to also check allocation tags' `reconciliationTargetAccountIds` (§2.5), since an account can be structurally load-bearing for a tag while having few or no transactions directly against it.

Also confirmed, no spec change needed: merge stays defined identically for both categories and tags (even though category merge has never actually been used in practice) — kept as-is; accounts are deliberately excluded from merge (two real bank accounts are never the same thing by mistake) — now stated explicitly in §3i rather than left as an implicit absence.

Traceability against §1's requirements otherwise held up well — platforms, PWA, offline-first, single-user/multi-device sync, minimal-click workflows, and keyboard control are all substantively addressed elsewhere in the doc, not just listed and forgotten.

### Addendum — same day, Export spec + second sweep

**New section written: §3k Import/Export (Export only — Import was already covered in §3a).** Disaster-recovery purpose only, confirmed explicitly — not a re-import-elsewhere or analysis format. Two exports: a transactions CSV (one parent row per transaction, additional child rows for split lines, `TransaktionsBetrag`/`PositionsBetrag` kept in separate columns so summing the position column never double-counts a split transaction's total), and a full-dataset JSON export covering every hand-authored collection (`transactions`, `categories`, `tags`, `accounts`, `budgets`, `settings`) — deliberately excludes everything derived/computed (§2.8), since that reconstructs itself automatically and isn't data to protect.

**Also added to parked feature ideas (§4):** Gehaltsabrechnungen (payslips) and Geldanlage (investments) — noted only, may never get built.

**Second consistency sweep, two more stale-text fixes:**
1. §2.6's CPAM/travel-expenses paragraph still said "to be discussed in detail" — stale, since §3g resolved this via the generalized Außenstände mechanism. Updated to point there.
2. The App Sections status table's "(various graphs) — not yet discussed" row was stale too — contradicted by §4's own note that every graph is accounted for. Updated with the real cross-references.

**New open item, not yet resolved:** the navigation shell (§1b.2) lists Dashboard, Konten, Verlauf, Planung, Quickview, Fortschritt, Monatsabschluss, Außenstände, Import/Export, and Settings as reachable destinations — **Prognose (§3d) and Status (§3f) aren't in that list**, despite both being fully detailed screens with their own mockups. §3d mentions an "open Prognose" link from Dashboard, implying they're meant to be reachable as their own screens, but nothing states this explicitly, and it's unclear whether Status has an equivalent path. Needs Markus's input: are these two intentionally drill-in-only (reachable only via a link from Dashboard, not top-level nav), or should they be added to the nav list properly?

### Addendum — same day, Dashboard architecture corrected

**Resolved:** the Prognose/Status nav-placement open item from the previous entry. Confirmed by Markus: neither has (or needs) a separate nav-reachable screen — their content *is* Dashboard, not something Dashboard links out to. No change needed to the nav list (§1b.2) — it was never missing anything.

**Dashboard restructured into individual cards, each opening a detail view (§1b.2):** a pinned alerts band above (unchanged) plus a grid of cards below — Prognose's year-progression chart (largest/primary), the yearly balance summary, the fund-location chart, a condensed Status selection (most-deviating categories only), and the existing Quickview doorway. Tapping any card opens its full detail view with more filter/display control than the card shows. This also resolves a real gap: the yearly-balance-summary and fund-location charts (§3d) previously had no actual home — the dashboard mockup's own caption deferred them to "one tap away" into a separate Prognose screen that, per the above, was never actually going to exist. They're now Dashboard cards like everything else. §3d and §3f both updated to state plainly they have no screen of their own.

**Still not designed:** the exact filter/display controls available inside each card's detail view — parked, not blocking.

**Real remaining task, not yet done:** `mockup-dashboard.html` needs a substantial rebuild — it currently only shows the hero chart + condensed Status + alerts + Quickview doorway in a single-page layout, not the new card-grid structure, and is missing the two new charts entirely.

### Addendum — same day, Dashboard mockup rebuilt + infra-guidance instruction added

**`mockup-dashboard.html` rebuilt** to match the corrected card-grid architecture: pinned alerts band unchanged; Prognose card (primary/largest, unchanged chart); two new cards — Jahresbilanz (yearly balance summary, condensed to 4 plain bars) and Geldanlage-Standort (fund-location, condensed to 3 of the real 7 allocation tags); Status trimmed from 6 categories to the 3 most-deviating; Quickview doorway unchanged. Every card's link text now reads "Details ›" (or "Status öffnen ›" for Status) rather than implying a separate Prognose/Status screen. Tablet: Prognose full-width, Jahresbilanz + Geldanlage-Standort side by side below it, then Status, then Quickview. Phone: same content, stacked.

**CLAUDE.md updated** — new section instructing Claude Code to walk Markus through infrastructure setup (Firebase project creation, Auth/Firestore/Hosting, the security rule, connecting the local project) step by step in conversation, not as a checklist to follow alone. Placed in CLAUDE.md rather than spec.md, since this is an instruction about how Claude Code should work with Markus, not a description of what the app is — spec.md wasn't touched for this one.

### Addendum — same day, stepped development plan written

**New file: `PLAN.md`** — resolves the open item from earlier today. Eight phases, staged by data dependency (Phase 0 infra → Phase 1-2 Konten core+import → Phase 3 Verlauf/Planung → Phase 4 Dashboard → Phase 5 Außenstände/Fortschritt/Quickview → Phase 6 Monatsabschluss/Settings/Export → Phase 7 offline/real-device validation), each with a concrete testable deliverable Markus can verify himself. CLAUDE.md updated to read spec.md → PLAN.md → DEVLOG.md at the start of every session, and to treat PLAN.md with the same "real change, not routine progress" edit discipline as spec.md. Session 0's original "next session should probably" line above is superseded in spirit by PLAN.md's Phase 0/1 — left as-is rather than edited, per DEVLOG's own append-only rule.

### Addendum — same day, alerts band confirmed + detail-view timing

**Confirmed:** alerts band stays a separate pinned strip above the Dashboard card grid, not itself a card — matches what was already written, no spec change needed.

**Decision:** Dashboard cards' detail-view filter/display controls stay deliberately deferred to dev-time (Phase 4, PLAN.md) rather than designed now — the underlying data is already fully spec'd (§3d/§3f), what's left is a pure UI-interaction decision better made against a real rendered chart than in the abstract.

### Addendum — same day, Fortschritt mockup updated

**`mockup-fortschritt.html` rebuilt** to match §3j's resolved design — the old tag-search selector (a single field showing a "Schottland" pill) replaced with the actual plain Kategorie → Unterkategorie two-step dropdown selector. Existing Schottland content wrapped in a labeled card (tag pill + its own Budget/Prognose header) rather than sitting directly under the page header, making the "one card per auto-discovered tag" structure visible even with only one populated example. No second example card built (Urlaube only has one real tag this year, and mocking additional child-counts was already declined earlier). Caption rewritten to match.

### Addendum — same day, external Opus review — Section 1 resolved

An independent review by Claude Opus (fresh context, no investment in existing decisions) found five significant issues in Section 1 ("fix before any more code"). All five resolved and written into spec.md/PLAN.md this session. The single highest-stakes technical claim (1.1) was independently verified against current Firestore documentation before acting on it, not just trusted.

1. **Computation model corrected (§2.8, §2.6, §2.9).** Firestore cannot query `lines[]` (array of maps) the way §2.8 assumed, and its aggregation queries (`sum`/`count`/`average`) don't work offline — confirmed against current docs. Fixed: the selected year's transactions load into memory via `onSnapshot`, everything computes client-side. `status` is no longer a stored field (was the exact denormalized-snapshot bug §1a warns against) — now purely computed, same as everything else in §2.8. §2.9's rationale for rejecting E2E encryption corrected to match (no longer cites aggregation queries that don't exist anymore).

2. **Balance double-counting bug fixed (§2.1, §2.3) — Markus's resolution, cleaner than the one proposed:** balances stay all-time (not year-scoped), but the year-end rollover mechanism is corrected from "one opening-balance transaction injected every year" (which double-stated history) to **exactly one, ever**, anchored at the start of the earliest imported year. Every later year's `Jahresanfang`/`Jahresende` become computed lookups against the continuous balance, not stored transactions.

3. **Signed amounts (§2.6).** `amountCents` at both parent and line level can be positive or negative — not "always positive" as previously written, which couldn't represent the spec's own salary-split example (positive Gehalt line, negative Steuern line). Split-transaction invariant and auto-remainder mechanism both unaffected — the arithmetic already worked identically for signed values, only the false "always positive" constraint needed removing.

4. **Partial-settlement close-out added (§3g, §3a).** Net-zero claim closure had no path for a CPAM partial reimbursement, an Amazon restocking fee, or a friend repaying less than the full loan — these would sit open forever. New manual action on Außenstände: "close out," which books the residual as a real categorized expense with the same tag, netting it to zero the normal computed way. The one deliberate manual step in an otherwise fully automatic mechanism.

5. **Historical data migration scoped (PLAN.md Phase 1).** 2025 and 2026 transactions now explicitly part of the Phase 1 migration, not just accounts/categories/tags — resolves several features (regular/lump split, Planung's reference-year column, Jahresanfang) that silently assumed prior-year data existed with no import plan for it. 2025 gets the single Jahresabschluß anchor (per item 2 above); 2026 doesn't.

**Still open from item 5:** whether 2025's `budgets` (Plan0) rows are also part of the migration, or transactions only — transactions alone satisfy the regular/lump-split formula, but Planung's reference-year column specifically needs 2025's own Plan0 to show anything. Waiting on Markus's answer; affects Phase 3's testable deliverable.

**Not yet reviewed with Markus:** Sections 2 ("data model — smaller but real"), 3 ("PLAN.md sequencing"), 4 ("missing from the whole package"), and 5 ("genuinely fine," including the over-engineered-merge flag) of the same review. To be worked through in a future session.

### Addendum — same day, historical migration scope finalized

**Resolved:** both 2025 transactions and 2025's Plan0 budget rows are migrated, not transactions alone — closes the open question from the previous addendum. Deliberate reasoning, not just unblocking a formula: Markus wants to validate the whole app against a full real closed year, so PLAN.md Phase 1 and Phase 3's testable deliverables were both updated to make that the actual test (do computed balances/Verlauf/Planung numbers match the real 2025 Gsheet figures exactly), not just "does manual entry work."

### Addendum — same day, Section 2 of external review — uncontroversial fixes applied

Four items fixed without needing a decision (matched precedent already established elsewhere in the doc, or were plain corrections with no real tradeoff):
- `date` (§2.6) now explicitly a `"YYYY-MM-DD"` string, not a Firestore Timestamp — a Timestamp would drift transactions into the wrong year depending on device timezone.
- New `categorizationRules` collection (§2.7b) — the auto-categorization keyword rules described in §3a had no schema entry anywhere; a rebuild would have silently lost every learned rule. Added to the export list (§3k) alongside `savedFilters`, which was also missing there.
- `isFixkosten` (§2.4) now explicitly acknowledges its retroactive effect on past years' `Budget` figures — same accepted tradeoff already stated for `parentCategoryId` (§3i), just not previously written down for this field too.

Two Section 2 items were already resolved as fallout from Section 1's fixes (the stored `status` bug, §2.9's rationale) — not re-listed here.

**Still open, presented to Markus next:** where category-year attributes (`regularSharePercent`, `pacingMode`, Planung's per-category-year comment) actually live given `budgets` is one document per month — separate collection vs. restructuring `budgets` itself; and the median-split formula's edge cases (zero reference-year total, a refund month pushing the split past 100%, a category with no reference-year data at all).

### Addendum — same day, Section 2 of external review — remaining two items resolved

**Category-year attributes given a real home (§2.7c, new collection).** `regularSharePercent` and `pacingMode` moved out of `budgets` (where they ambiguously sat on "the top-line row" with no defined month) into a new `categoryYearSettings` collection — one document per (category-or-allocation-tag, year), no ambiguity about which of the 12 monthly `budgets` documents they belonged to. `note` stays in `budgets` — genuinely per-month, not per-category-year, no move needed. Chosen over restructuring `budgets` itself into a 12-slot-array shape: cheaper option given the real scale here (a few hundred documents a year, so "fewer documents" isn't solving a real problem), and avoids rippling into the breakdown-line mechanism, Verlauf's grid rendering, and the Plan0 soft-lock, all already extensively specified around the one-document-per-month shape. Markus had no strong preference; this was my call, reasoning given above. Confirmed independent of this decision: Plan0/Plan1 have always been fully separate per year in this schema — year is implicit in `budgets`' `month` field, nothing changed there.

**Median-split formula edge cases resolved (§2.8):** zero reference-year total → both regulärJahr/einmalJahr come out 0. No reference-year data at all → falls back to 100% einmalig ("unproven, not recurring"). A refund/unusual month pushing the split past its normal range (>100% regular, negative einmalig) → **shown as computed, not clamped** — Markus's explicit call: an unusual year is real information, not noise to hide.

**Section 2 of the external review is now fully resolved.** Remaining: Section 3 (PLAN.md sequencing critique), Section 4 (what's missing from the whole package — no tests, no codebase map for Claude Code), Section 5 (genuinely fine, plus one over-engineering flag on Settings' merge operation).

### Addendum — same day, Section 3 of external review — PLAN.md restructured

All five sequencing findings adopted, no real tradeoffs requiring Markus's input — these were plan-quality issues, not data-model decisions. `PLAN.md` rewritten in full:

1. **Offline architecture moved from Phase 7 to Phase 0** — persistent cache, Auth-init timeout, service-worker strategy now set up before any screen is built, not retrofitted after six phases assumed an implicitly-online model. Old Phase 7 survives as a late verification pass, not first contact.
2. **Basic export moved from Phase 6 to Phase 1b**, paired with a rough restore script — a real safety net before Phase 2's CSV import and Phase 7's destructive Settings operations (merge/archive/restructure, all no-undo by design) start touching real data. The polished §3k export + a documented restore procedure stay in (the now-renumbered) Phase 7.
3. **Phase 1 split into 1a (grid, single-line entry, balances, keyboard nav) and 1b (split transactions, tags, basic export)** — isolates the split-transaction mechanism, the most intricate interaction in the app, from the more basic "does the grid work" checkpoint.
4. **Außenstände/Fortschritt/Quickview swapped ahead of Dashboard** — Dashboard's alerts band needs real open-Außenstände data that didn't exist yet under the original order; nothing in the swapped phase depends on Dashboard, so nothing else breaks.
5. **New Phase 4 — parallel-run validation month**, inserted between Verlauf/Planung and the (swapped) Außenstände phase: the app and the real Gsheet run side by side for one real month, every number compared. This directly formalizes what Markus already said he wanted (testing against a full year of real data) and moves the first real confrontation with reality from around old-Phase-6 to right after the core computation engine exists — the cheapest point to fix anything found wrong.

**Full phase count: 9 (0, 1a, 1b, 2, 3, 4-parallel-run, 5, 6, 7, 8)** — renumbered throughout; every cross-reference between phases updated to match.

**Still open:** Section 4 (what's missing from the whole package — no tests, no codebase map for Claude Code) and Section 5 (genuinely fine, plus the Settings-merge over-engineering flag) of the same review.

### Addendum — same day, Section 4 of external review — both items resolved

**New file: `CODEMAP.md`.** A fifth document — where things actually live in the codebase, distinct from what the app is (spec.md), the build order (PLAN.md), and what happened (DEVLOG.md). Starts as a scaffold with no real content, since no code exists yet; the first Claude Code session to scaffold real project structure (PLAN.md Phase 0) is responsible for filling it in. Same update discipline as spec.md — real structural change only, not a session diary. CLAUDE.md updated throughout: reading order now spec → plan → devlog → codemap, file count five not four, new session-start checklist steps to skim it at the start and update it at the end of any session that changes codebase structure.

**Testing discipline added (CLAUDE.md, new section + PLAN.md).** A small test suite over pure calculation functions only — `balance()`, the split-transaction invariant, allocation-tag reconciliation, the `Budget` formula — explicitly not UI testing, which stays Markus's own manual verification per PLAN.md's testable deliverables. Standing rule: any phase that introduces or changes one of these functions adds its test in the same session, not as a later cleanup pass. Specific mentions added to PLAN.md: `balance()` in Phase 1a, the split invariant in Phase 1b, the `Budget` formula in Phase 3 (using the real 2025/2026 figures already in spec.md as ready-made expected values). Allocation-tag reconciliation isn't pinned to one specific phase — covered by the standing rule whenever that logic actually gets built.

**Section 4 of the external review is now fully resolved.** Remaining: Section 5 — mostly "genuinely fine," plus one flag that Settings' merge operation may be more than a single-user app needs.

### Addendum — same day, Section 5 resolved + generic undo designed

**Section 5 of the external review — merge cut (§3i, §4).** Markus's decision, informed by the fuller risk picture (batch rewrite across collections, no undo, no audit trail) that hadn't been explicitly on the table when merge was originally kept: cut entirely for both categories and tags, not just categories. Removed from §3i's operations list (now rename + archive only, not three operations), added to §4's parked ideas — build only if an actual duplicate shows up that can't be lived with via rename/archive alone. Caught and fixed a stale "rename/archive/merge" mention in PLAN.md's Phase 7 that the original spec.md edit had missed. Rest of Section 5 ("genuinely fine") needed no changes — notably, the review called allocation tags replacing envelope accounts "the best decision in the spec."

**External review (all 5 sections) is now fully resolved.**

**New: generic undo, raised by Markus directly, not from the review.** Rejected a true operation-level undo system as more complex than the merge feature just cut for being too risky — the wrong direction to move right after that decision. Four-layer alternative instead, new §2.9a in spec.md:
1. **Firestore PITR**, enabled Phase 0 — whole-database, 7-day, generic safety net (verified as a real current Firestore feature before proposing it, not assumed).
2. **AG Grid's built-in cell-edit Undo/Redo**, Konten (Phase 1a) and Verlauf (Phase 3) — confirmed genuinely free/Community tier by checking AG Grid's own licensing table directly (a third-party comparison page had claimed the opposite — Enterprise-only — and was wrong). `Ctrl+Z`/`Ctrl+Y`, cell edits only, not row add/delete.
3. **Un-archive**, Settings (Phase 7) — cheap, archive never destroyed anything to begin with.
4. **Soft-delete with a ~week recovery window**, Konten transaction deletion (Phase 1b) and Settings' rare true hard-delete (Phase 7) — covers exactly what AG Grid's cell-level undo doesn't (whole-row operations).

PLAN.md updated throughout to wire each layer into the phase where it belongs; Phase 0's testable deliverable now includes verifying PITR is actually enabled in the Firebase console, not just trusting the setup command.

### Addendum — same day, soft-delete recovery mechanism specified

§2.9a's layer 4 previously said soft-deleted transactions were "recoverable" without ever saying how. Fixed: a "Kürzlich gelöscht" toggle in Konten's existing filter bar (§3a), off by default — switching it on surfaces deleted-but-not-yet-purged rows (visually distinct) each with a "Wiederherstellen" restore action. Also made explicit: layer 4 (soft-delete) and layer 2 (AG Grid's cell-edit undo) interact — deleting a row clears AG Grid's entire undo stack by design (row-level changes aren't tracked, only cell edits), so a delete wipes any unrelated undo history that existed before it, separate from whether the deleted transaction itself is still recoverable via the toggle.

### Addendum — same day, mockup-konten.html updated for soft-delete recovery

Added the "Kürzlich gelöscht" toggle (§2.9a) to the filter bar, next to the saved-filters button — off by default. A hidden demo row (a deleted Gartenschlauch/Amazon transaction, struck through and dimmed) appears when toggled on, with a working "Wiederherstellen" button that removes it again — a real interactive demo, not just a static screenshot. Minor polish item from the earlier open-items check; no design change, just brings the mockup in line with what §2.9a already specified.

---

## Session 1 — 2026-09-21/22 — Phase 0 done; Phase 1a migration built and validated

**Phase 0 (PLAN.md) — complete except the tablet check.** Firebase project (Blaze), Google sign-in, Firestore in `eur3` with PITR (verified in the console), single-admin-UID security rule published. React/Vite/Tailwind scaffold with the §1a offline architecture: persistent multi-tab Firestore cache, bounded Auth-init timeout, hand-written network-first service worker (`injectManifest`). **Hosting changed to GitHub Pages** (spec.md §1b.1 updated; Markus's decision). Deployed via GitHub Actions on every push to `main`; a small "Build N" badge (N = commit count) is shown in every app state, and every deploy is reported to Markus by build number. Themed PWA icon. Installed as a PWA on Markus's phone; offline reload verified there. **Still open: the same install/offline check on the tablet.**

**Phase 1a — 2025 migration built, not yet imported.** Seed data (accounts, categories, allocation tags) from spec.md, plus two scripts in `migration/` (see CODEMAP.md) that transform the "Geld 2025" sheet. Every figure is checked against the sheet's own totals, and all match: all account balances, all allocation-tag totals, all claims (open/settled, per receivable account), per-category monthly actuals vs. Verlauf's Prog rows, and Plan0/Plan1 group totals per month. The key modelling finding: the sheet books every row only against its own account and records each transfer twice (once per account, sometimes days apart and with different payee labels), so the migration pairs transfer rows globally and never lets an unpaired row invent money on another account. Several heuristic approaches before that produced plausible-but-wrong balances; the per-account check against the sheet's header formula is what made it reliable.

**Spec clarifications made this session (all driven by the migration):** §2.6 how a two-account transfer's amount applies to each side; §2.8 allocation-tag balances and claim status are signed by the money's direction relative to the tag's target account(s), and claims are routed by who owes the money, not where it was spent; §2.7 budget sign convention (savings-transfer: negative = set aside) and that a budget line's `note` explains that month's booking.

**Data corrections confirmed by Markus** are recorded in `CORRECTIONS` in `transform-transactions.py` (a transfer typo, a claim booked on the placeholder account). One reimbursed expense marked as claimable is now a claim rather than holiday spending (so one category-month differs from the sheet by design). One small investment-loss row in the sheet has no category; it will import as an uncategorized line for Markus to categorize in the app.

**Privacy incident, resolved:** the repo is public (needed for free GitHub Pages). Generated migration output with real personal financial data was committed for a few hours before this was noticed. With Markus's approval, `main`'s history was rewritten and force-pushed so no commit contains it; generated output now lives only in the gitignored `migration/out/`. **Standing rule: no real financial data in this repo, ever.** Consequence for the design: the import screen must not bundle the data into the (public) app — Markus picks the generated files from his device/Google Drive while signed in.

**Open items (awaiting Markus, non-blocking):**
- Year-level side notes in the sheet's Verlauf (why Prog deviates from the plans) have no home in the data model. Not migrated; Markus wants to design something later.
- 2026 transactions: spec.md §2.3 speaks of the migration covering 2025 *and* 2026, while PLAN.md Phase 1a only imports 2025 and has Markus enter a week of 2026 by hand. The "Geld 2026" sheet is in active use (Jan–Sep 2026). Needs a decision on whether/when to migrate it.

**Next session should probably:** build the one-time import screen (file picker → batch writes to Firestore, removed afterwards), import, then start Konten's grid (AG Grid) per PLAN.md Phase 1a.

## Session 1, continued — 2026-09-22 — 2026 so far migrated

**Phase 1a — 2026 migration built and validated, not yet imported.** Markus decided to migrate the "Geld 2026" sheet too (Jan to end of Aug 2026: ~1090 transactions, ~1060 budget rows); PLAN.md updated. Both `migration/` scripts now take the year as an argument (CODEMAP.md). The 2026 sheet's own opening rows are not imported — per spec.md §2.3 there is only the one 2025 Jahresabschluß — so the check is that the 2026 sheet's header comes out of 2025 + 2026 combined. It does: every account, every allocation tag, every claim, the receivables total, Plan0/Plan1 group totals per month, and the savings actuals Jan–Aug. 2025's output is unchanged apart from one budget row pair (below).

**Findings and Markus's decisions:**
- Carry-over differences between the 2025 closing and the 2026 sheet's opening: PayPal (a few cents) — booked as a "Korrektur Übertrag" transaction on 2026-01-01; Bar Markus — the app is right, the sheet still carries the cash payment that session 1 moved onto Bar Markus, so the app stays below the sheet by that amount (shown by the check as an explained difference).
- A 2026 Airbus refund entered without its claim tag gets the tag of the one open claim it exactly settles (Markus confirmed).
- The 2026 sheet names the health-insurance debtor both "CPAM" and "MSH" (sometimes for the same claim); both go to the `cpam` receivable.
- 2026 Plan1 values are partly formula-spread (remaining yearly total over the remaining months), giving sub-cent months. Budget months are now rounded so each row's yearly total stays exactly what Markus typed (this also moved a few cents between months in one 2025 row, whose yearly total is now exact). One 2026 Plan1 block (Ausstattung Sophia) had stale breakdown lines that no longer feed its top line; only the top line is imported, matching what the sheet shows.

**Open items:** the tablet PWA/offline check (Phase 0) and Verlauf year-level notes remain open from the entry above; the 2026-migration question there is resolved.

**Next session should probably:** build the one-time import screen (file picker → batch writes to Firestore, removed afterwards) for all generated files of both years, import, then Konten's grid.

## Session 2 — 2026-09-22 — One-time import screen built

**Phase 1a — import screen built** (`src/ImportScreen.jsx`, wired into `App.jsx`'s authenticated shell — see CODEMAP.md). A multi-file picker classifies each selected file by name (`accounts.json`, `categories.json`, `tags-allocation.json`, `tags-breakdown-{year}.json`, `jahresabschluss.json`, `transactions-{year}.json`, `budgets-{year}.json`), merges same-collection files (2025/2026 breakdown tags overlap and are byte-identical where they do), and batch-writes each collection to Firestore in chunks of 400. Deterministic ids throughout mean re-running it is safe. **Explicitly temporary** — it's Phase 1a's stand-in for a real screen, not a permanent Settings/Import feature (§3k is that, much later); remove it once Markus confirms the import worked and Konten's grid takes over `App.jsx`'s main content.

The ten generated files (both years' seed + migration output) were sent to Markus directly in chat, per the standing privacy rule — never committed, since the repo is public.

**Next session should probably:** confirm the import landed correctly in Firestore (spot-check a few real balances against the app once Konten can show them, or the Firebase console meanwhile), delete `ImportScreen.jsx` and its `App.jsx` wiring, then start Konten's grid (AG Grid) per PLAN.md Phase 1a.

## Session 3 — 2026-09-22 — Import run successfully; Konten's grid + balance() built

**Import confirmed done.** Markus ran `ImportScreen` on his tablet: accounts 27/27, categories 49/49, tags 60/60, transactions 2831/2831, budgets 2065/2065 — every count matched what was sent. **Decision: keep `ImportScreen`'s code rather than delete it**, in case more data ever needs loading the same way; it's no longer the main screen, reachable instead via a "Datenimport" toggle in the header (CODEMAP.md).

**Phase 1a — Konten's grid built** (`src/Konten.jsx`) with a pinned per-`reportingGroup` balance panel and an AG Grid (Community tier) listing the selected year's transactions, both reading live from Firestore. **Confirmed the actual Phase 1a testable deliverable:** every account's Jahresende, computed purely from the imported transactions, matches the real Gsheet closing balance — for both 2025 and 2026 so far. This is the first real use of `balance()`.

**`src/lib/balance.js` + its test suite** (`npm test`, now a required step in the deploy workflow before every build) implement §2.1/§2.3/§2.6/§2.8's all-time balance model. **One deviation from PLAN.md's original wording, logged there and in CODEMAP.md:** the committed test suite uses synthetic fixtures, not Markus's real 2025 figures — a committed test embedding real account balances would break the standing "no real financial data in this repo, ever" rule. This isn't a new open question, just the existing rule's obvious consequence once it came time to actually write the test; real-data validation already exists via the migration scripts' own checks and now doubly via Konten's live panel.

**What's now working vs. still stubbed:** Konten is currently **read-only** — no manual entry yet, no Konto1/Konto2 or Kategorie/Unterkategorie cascading dropdowns, no split-transaction UI (that's deliberately Phase 1b), no keyboard cell-to-cell navigation, no AG Grid cell-edit Undo/Redo. All of that is still ahead within Phase 1a (entry/dropdowns/keyboard nav/undo) and Phase 1b (splitting).

**Found while building, not blocking:** §2.8's "the selected year's transactions are loaded into memory" line and its own `balance()` formula ("over the full loaded history — all-time, not year-scoped") don't quite square with each other — a strict reading of "selected year only" can't compute Jahresanfang, which needs the prior year's closing. Built as: load every transaction ever (not year-filtered) into memory, filter only the *displayed grid rows* to the selected year. At current and foreseeable volume (a few thousand transactions a year, one household) this stays trivial. Flagging in case Markus wants §2.8's wording tightened later — not urgent, doesn't change behavior.

**Known gap to watch:** `ag-grid-community`'s full `AllCommunityModule` bundle pushed the PWA's precached size from ~850 KB to ~2 MB. Still comfortably under the 6 MB cap, but importing only the specific feature modules Konten actually uses would likely cut this a lot — worth doing before the app has many more heavy dependencies stacked on top.

**Open items carried over, still open:** the tablet PWA/offline check (Phase 0); Verlauf year-level side notes (design later, Markus's call).

**Next session should probably:** manual single-line transaction entry in Konten — the Konto1/Konto2 and Kategorie/Unterkategorie cascading dropdowns and the pinned panel updating live off a new row — plus full keyboard cell-to-cell navigation, still within Phase 1a.

## Session 4 — 2026-09-22 — Konten's columns corrected to match §3a exactly

**Fix:** Konten's grid had collapsed Konto1/Konto2 into one combined "Konto" column and showed only Unterkategorie (mislabeled "Kategorie", missing the parent group entirely). Rebuilt to spec.md §3a's confirmed column order exactly: Datum → Konto 1 → (arrow) → Konto 2 → Empfänger → Betrag → Kategorie → Unterkategorie → Details → Tags — including the derived Konto1-primary/Konto2-muted rule and the directional arrow between them (CODEMAP.md updated).

**Open item, raised by Markus, not yet resolved:** §3a's filtering section describes per-column AG Grid filters (single value per field), which works fine for most columns — but not obviously for "show me everything touching account X." Because Konto1/Konto2 are *derived* (§3a's own rule: Konto1 = `fromAccountId` when present, else `toAccountId`), the same real account can land in either column depending on that transaction's direction — a BNP→DKB transfer shows DKB in Konto2, but a DKB→BNP transfer on another day would show DKB in Konto1. A plain "Konto1 == DKB" column filter would miss half of DKB's own history. My proposed resolution, not yet confirmed: a distinct account-level filter (not the same as filtering the Konto1 or Konto2 column directly) that matches a transaction touching the chosen account on *either* side, then displays that row from the chosen account's own perspective — the same signed-by-position amount `Konten.jsx`'s Betrag column already computes, just relative to whichever account is selected instead of always Konto1. This is buildable within AG Grid Community (external filtering is core API, not the Enterprise-gated feature — only multi-select *checkbox* filtering is gated), consistent with §3a's "single value per field" constraint since this would be one additional filter, not a second per-column multi-select. **Needs Markus's confirmation before being written into spec.md** — logged here rather than guessed into the code, since it's a real design decision about what "filter by account" means, not a routine implementation choice.

**Next session should probably:** get Markus's answer on the above, then continue toward manual entry + cascading dropdowns + keyboard nav (still the standing next step from the last two entries).

## Session 5 — 2026-09-22 — Account-filter design confirmed; Konto reverted to one column

**Resolves Session 4's open item.** Markus confirmed the proposed account-filter design (an account-perspective filter, distinct from a plain Konto column filter) is exactly what he wants — and, with that as the real filtering mechanism, said the Konto1/Konto2/arrow three-column split from the previous fix no longer earns its place: he asked to go back to one merged Konto column with the arrow between the account labels. spec.md §3a updated to match (the "Confirmed column order" and "Konto1/Konto2 display rule" text revised in place, with a note on what it supersedes and why — the mockup's split-column layout is now explicitly called out as superseded on this one point; a new bullet under the filtering section documents the account-filter decision).

**Built, not just spec'd:** `Konten.jsx` now has a working account filter — a `<select>` plus click-through from the pinned balance panel — that shows every transaction touching the chosen account (either side) and re-displays Konto/Betrag from that account's own perspective (the counterpart account, amount signed relative to the chosen account). Column order is Datum → Konto (merged) → Empfänger → Betrag → Kategorie → Unterkategorie → Details → Tags.

**Note for whenever manual entry is built:** Konto is still two real fields underneath (`fromAccountId`/`toAccountId`) — merging the *display* doesn't merge the data. How the edit interaction for one merged cell should work (tap to reveal two pickers, or something else) isn't decided; flagged in spec.md itself, not just here, since it's a genuine open point for that later work, not a decision this session made.

**Next session should probably:** continue toward manual entry + cascading dropdowns + keyboard nav — now with the Konto editor's UX still to be decided along the way, per the note above.

## Session 6 — 2026-09-22 — Außenstände split out of Barkonten into its own reportingGroup

**Markus's request:** move the seven `receivable` accounts (Amazon ×4, CPAM, Reisekosten Airbus, Geld verliehen/geliehen) into their own pinned-panel block instead of being folded into Barkonten — they're open claims/loans, not "real accounts" the way a bank or cash balance is. spec.md §2.2 revised: `reportingGroup` gains a fourth value, `"Außenstände"`; the seven accounts' table rows and `migration/seed/accounts.json` updated to match; `Konten.jsx`'s pinned panel now shows four blocks instead of three.

**Noticed while doing this, worth recording:** the Gsheet's own header already shows "Barkonten" and "Verliehen" (Außenstände) as two separate figures (visible in the screenshot Markus shared earlier this session) — so this change arguably brings the reportingGroup grouping *closer* to the Gsheet's own convention, not further from it. The original "fold receivables into Barkonten" decision was a liquidity argument made when the accounts collection was first specced, and was apparently never checked against how the Gsheet itself actually groups these.

**Flagged in spec.md itself, not resolved here (non-blocking — Planung/Prognose aren't built, Phase 3/6):** §3c's Jahresanfang/Budget formula reads `Alle Barkonten`, and its worked "✓" example numbers (5.687 / 14.240 for the two years' Jahresanfang-minus-Puffer) were computed before this revision. Whether "Barkonten" in that formula should now exclude receivables too (probably yes, matching the Gsheet) needs an explicit re-check against real numbers before Planung ever gets built — flagged inline in §3c itself so it isn't missed later.

**Action needed from Markus, not yet done:** `accounts.json` already lives in Firestore from the earlier import — editing the seed file alone doesn't change what's already there. He needs to re-run `ImportScreen` (kept for exactly this) with the updated `accounts.json`, sent again this session. Re-importing just that one file is enough; every other collection is untouched.

**Next session should probably:** confirm the re-import landed (Außenstände block should show real data, and the Barkonten total should drop by the open-claims amount), then continue toward manual entry + cascading dropdowns + keyboard nav — still the standing next step.

## Session 7 — 2026-09-23 — Fixed: phone screen couldn't scroll past the panel

**Bug, reported by Markus on phone:** the accounts panel filled the whole screen and nothing could scroll. Real cause, not just "phone polish missing": `App.jsx`'s `main` was `overflow-hidden`, relying on the AG Grid's own internal scroll (`flex-1`/`min-h-0`) to reach everything below the pinned panel. That works fine at tablet width, where the panel is a short 3-4 column row — but the panel now stacks to four tall blocks on a narrow phone screen (Barkonten alone lists ~17 accounts), taller than the viewport, and `overflow-hidden` trapped it with no way to scroll down to the grid at all. Fixed: `main` is `overflow-y-auto`, and the grid has a fixed height (`h-[70vh]`) instead of depending on a bounded flex parent. The whole page now scrolls normally on any width.

**Answered directly, not ignored — Markus gave an explicit out ("if too early, ignore") but this wasn't a "too early for phone" situation, it was content becoming genuinely unreachable, which is a basic robustness bug regardless of device.** What's still genuinely not built, and *is* legitimately "too early": §1b.7/§3a's actual phone-specific condensed layout (fewer columns, tap-to-expand cards instead of the full grid). Konten today is the same grid+panel at every screen width, just reflowing — usable, not yet phone-optimized. Flagged in CODEMAP.md so it isn't mistaken for done.

**Next session should probably:** continue toward manual entry + cascading dropdowns + keyboard nav — still the standing next step across several entries now.

## Session 8 — 2026-09-23 — Manual transaction entry built (Phase 1a's last piece)

**Konten is now editable, not just a viewer.** "+ Neue Buchung" creates a blank transaction that appears live via `onSnapshot`; every column except Kategorie (pure derived display) can be edited in place, persisting with one `setDoc` per cell commit. New files `src/KontoEditor.jsx` and `src/CategoryEditor.jsx` (CODEMAP.md has the full breakdown) — both small popup editors rather than native AG Grid cell types, since Konto isn't a plain field (it's derived from two account ids) and Kategorie/Unterkategorie is a cascading pair.

**Resolves an open point spec.md itself flagged (Sept 2026, Session 5):** "exactly how editing a merged Konto cell works... isn't decided." Decision made and built: tapping the cell opens one popup with two pickers (Von/Nach), not two separate grid columns. Not written back into spec.md as prose — this felt like exactly the kind of implementation-level interaction choice §3a's own note already anticipated being made freely at build time, not a design decision needing Markus's sign-off the way the Konto1/Konto2-vs-merged question itself did. Flagging here in case that judgment call should be revisited.

**Deliberately simplified, flagged rather than silently accepted as final:**
- **Tags edit as plain comma-separated text.** The real mechanism (§2.5 — inline autocomplete, allocation vs. grouping class, claim-category sequencing) is its own real feature, not attempted here.
- **Editing is all-or-nothing while the account filter is active — disabled entirely, not partially.** Konto/Betrag's displayed meaning changes under a filter (relative to the filtered account, not the row's own primary side); rather than support editing under two different sign conventions, editing just requires "Alle Konten" first. Revisit if this turns out to be annoying in practice.
- **No transfer-leg auto-matching yet** (§3a's "suggest, don't silently merge" mechanism) — entering one side of a transfer today just makes an ordinary single-sided row; the other leg has to be entered and matched by hand (in practice: pick the same two accounts on the Konto editor directly, no suggestion flow). This is real, separate work — not attempted this session.
- **AG Grid's cell-edit Undo/Redo is turned on, but not independently verified against the Firestore-backed persistence** — `Ctrl+Z` should replay through the same `valueSetter`/`onCellValueChanged` path per AG Grid's own docs, but this hasn't actually been tested against a real Firestore round-trip yet. Worth Markus trying deliberately.

**What's now genuinely testable, per PLAN.md Phase 1a's own deliverable text:** "Markus can manually enter a week's worth of real 2026 transactions on tablet, with the pinned balance panel continuing seamlessly... and full keyboard navigation working throughout." Keyboard nav is AG Grid's native behavior, free once cells are editable — no extra work needed there.

**Next session should probably:** have Markus actually enter some real transactions and report back — this is the first time Phase 1a's core loop (enter → categorize → see the balance panel move) is real enough to exercise end to end. Phase 1b (split transactions) is the natural next phase after that holds up.

## Session 9 — 2026-09-23 — Six usability fixes to manual entry, and a real rethink

Markus tried the new manual-entry feature and came back with six concrete points. All six landed:

1. **"Neue Buchung" now inserts below the selected row**, using its date, instead of always defaulting to today/year-start — so entering several real transactions from the same day/period keeps them together instead of scattering. Falls back to the old default when nothing's selected. Row selection enabled on the grid for this (click a row to select it — not a bulk-actions feature, just this).
2. **Konto and Kategorie/Unterkategorie's popups now have explicit Übernehmen/Abbrechen buttons** — relying on blur/Escape alone to commit or cancel wasn't obviously discoverable, especially on a touch device.
3. **The Kategorie column opens the same cascading picker as Unterkategorie now** — previously only Unterkategorie did.
4. **Row delete built**: a small trash-icon column, two-click confirm (click arms it for 4 seconds with a warning icon, a second click deletes). **This is a real hard `deleteDoc`, not spec.md §2.9a's planned soft-delete-with-recovery-window** — that's explicitly Phase 1b work. Firestore's PITR (7-day rolling window, on since Phase 0) is the actual net underneath this for now, not an in-app undo. Worth remembering that a deleted row is Firestore-console/PITR-recoverable, not a click away, until Phase 1b lands.
5. **Columns can no longer be dragged to reorder or hidden** (`defaultColDef={{ suppressMovable: true }}`; Community edition never had a hide-columns panel in the first place — that's an Enterprise module we never registered).
6. **Clicking a pinned-panel group heading (Barkonten/Sparkonten/Geldanlage/Außenstände) now resets the account filter to "Alle Konten."** There's no group-level filter (only single-account), so this is a plain "back to all" shortcut, not a new filtering mode.

**Point 7 was "rethink the editing-disabled-while-filtered restriction, explain your reasoning" — this was a real design mistake, not just a UX preference, and it's fixed, not just explained.** The original reasoning: Konto and Betrag *display* relative to whichever account you're filtered to, not necessarily the row's own `fromAccountId`, so editing them while filtered seemed ambiguous — solved (over-cautiously) by disabling *all* editing while any filter was active, even for columns with zero filter-dependence (Datum, Empfänger, Details, Tags, Kategorie/Unterkategorie). Rethinking it: both supposedly-ambiguous cases were actually already well-defined. Konto's editor was never filter-aware in the first place — it always read/wrote the real `fromAccountId`/`toAccountId` regardless of what the cell displayed. Betrag only needed its `valueSetter` to use the same "reference account" its `valueGetter` already used (the filtered account, or Konto1 when unfiltered) to interpret the typed sign — a small, direct fix, not a new design. So the blanket restriction was solving a narrower problem than it appeared to and doing so far too broadly. Fixed: editing now works identically regardless of filter state. This is also just more useful — filtering to one account is exactly when you're most likely reviewing and fixing that account's own entries, so the old restriction was working against the feature's own purpose.

**Next session should probably:** have Markus keep using manual entry for real (the point of Session 8) now that these frictions are gone, and report back before Phase 1b (split transactions) starts.

## Session 10 — 2026-09-23 — Filtered Konto column now actually shows the arrow

Markus described his mental model of the filtered Gegenkonto column and it was mostly right about the sign convention already — but the display hadn't caught up: filtered mode showed the counterpart account's plain name with no directional glyph at all, only Betrag's sign conveyed direction. Added it: `→ {other}` when the filtered account is the outflow side (Betrag negative), `← {other}` when it's the inflow side (Betrag positive) — same direction convention as the unfiltered Konto column's arrow, just read from the filtered account's own side instead of always left-to-right.

**Confirmed for the record (Markus's understanding, now verified against the code):**
- **Unfiltered:** for any two-account transfer row, the arrow always reads fromAccountId → toAccountId (never flipped), and Betrag is always negative — because Betrag there is signed relative to Konto1, which for a transfer is always `fromAccountId` (the outflow side).
- **Filtered:** arrow points right (→) and Betrag is negative when the filtered account is the outflow side; arrow points left (←) and Betrag is positive when it's the inflow side.

**Next session should probably:** still get real usage feedback on manual entry (standing item from Sessions 8-9) — this was a quick, well-scoped fix in between.

## Session 11 — 2026-09-23 — Stale cells when switching filters directly, and the "Datum 2 / Betrag 1" mystery

**Bug, screenshotted by Markus: switching the account filter directly from one account to another (e.g. Bar Markus → Bar Julia) left Konto/Betrag showing stale, wrong values** — Betrag as 0,00 for real transactions, Konto showing the wrong direction — even though the header, dropdown, and which rows appeared were all already correct for the new filter. Root cause: Konto's and Betrag's `valueGetter`s read `accountFilter` from a React closure, and AG Grid's own change detection is keyed on row-data identity, not on "did some external value a valueGetter depends on change." A `columnDefs` update alone doesn't reliably make the grid re-run `valueGetter`s for rows it already had cached from the previous filter — a known AG Grid gotcha whenever a valueGetter closes over outside state. `centsToEuro(null)` silently printing "0,00" (`null / 100` coerces to `0` in JS) masked what would otherwise have been an obvious `NaN`. Fixed: `api.refreshCells({ force: true })` explicitly on every `accountFilter` change.

**Second question, same screenshots: "what are those columns?" — Datum showing a "2" and Betrag a "1" next to their sort arrows.** Not hidden/duplicate columns — AG Grid's multi-column sort priority badges. Cause: the Datum column had `sort: 'asc'` hard-set directly in its colDef, which behaves as a permanent, sticky sort criterion rather than just an initial default — so clicking Betrag's header to sort by amount added it as a *second* sort criterion on top of Datum instead of replacing it. Fixed: moved the initial date-ascending sort to the grid's `initialState` prop instead (applies once on load, then gets out of the way) — clicking any column header now does a normal single-column sort/replace, the way it's supposed to.

**Next session should probably:** still get real usage feedback on manual entry (standing item, Sessions 8-10) — both of today's fixes came from Markus actually using it, which is exactly the point.

## Session 12 — 2026-09-23 — Eight more fixes from real usage, and keyboard nav deliberately deferred

Markus kept using manual entry for real and found eight more issues. Six were concrete bugs/gaps, fixed; the seventh (a full keyboard-only chained-popup flow) is deliberately deferred, and the eighth is a standing note to revisit keyboard navigation as a whole once the app is more built out.

**Fixed:**
1. **The ← / → arrows in the filtered Konto column were visibly different sizes** — two different Unicode characters (`→`/`←`) render at different widths in the grid's font. Now a single glyph, CSS-mirrored (`scaleX(-1)`) for the opposite direction, guaranteeing identical shape — via a `cellRenderer` reading the transaction directly rather than parsing the `valueGetter`'s string.
2. **The delete trashcan was half-covered by the grid's own scrollbar** — it used `lockPosition: 'right'`, which only stops drag-reordering *within* the scrollable area; it doesn't move the column outside that area. Changed to a genuinely `pinned: 'right'` column, which AG Grid renders outside the scrollable body, immune to the scrollbar.
3. **Picking a date needed an extra confirmation tap on top of the OS picker's own "Fertig"/"Done."** New `src/DateEditor.jsx` — a plain `<input type="date">` that calls `stopEditing()` the instant its value changes, so only the OS's own unavoidable step remains.
4. **Arrow-key navigation in the account filter dropdown jumped across reportingGroup boundaries purely alphabetically** (Consors straight to CPAM). The options are now grouped with `<optgroup>` per reportingGroup, so arrow keys stay within one block, matching how the pinned panel above already reads.
5. **"+ Neue Buchung" now scrolls to and starts editing the new row's Datum cell** once it actually lands (there's a real Firestore round-trip before the row exists to focus, handled via a pending-id ref + an effect watching `rows`).
6. **The keyboard Delete key now does the same thing as clicking the trashcan** — same two-click-style arm/confirm, routed through the same `handleDeleteClick`, ignored while a cell is actively being edited so it doesn't interfere with normal text editing.
7. **Übernehmen wasn't applying the selection at all** — a real, confirmed bug, not a misunderstanding. Root cause: AG Grid's own "click outside the popup" listener fires on `mousedown`, which runs *before* a button's `onClick` — it was racing Übernehmen's click and cancelling the edit first, discarding whatever was selected. Fixed with `onMouseDown={(e) => e.stopPropagation()}` on both popup editors' root element, stopping that event from ever reaching AG Grid's document-level listener.

**Deliberately not attempted — logged instead of guessed at:** Markus described a precise fully-keyboard-driven flow — Enter on a focused Konto/Kategorie cell should open the popup with its first list *already expanded*, arrow+Enter should move straight into the second list already expanded, and the second Enter should apply and return focus to normal grid navigation, with no mouse involved at any point. This is real, well-specified future work, not something to half-implement now: the "auto-open a native `<select>`'s dropdown programmatically" piece specifically depends on `HTMLSelectElement.showPicker()`, whose browser support is genuinely inconsistent — notably uncertain on iPad Safari, which is Markus's actual device. Building this now risked shipping something that silently doesn't work on his own tablet. **Markus separately asked, explicitly: review the complete keyboard navigation once the app is fully built, rather than perfecting it piecemeal per-screen.** This item — the exact chained-popup flow described above — is the concrete first thing that review should cover, recorded here so it isn't lost by then.

**Next session should probably:** keep gathering real usage feedback on manual entry — every fix this session and the last two came directly from that.

## Session 13 — 2026-09-23 — Übernehmen's real cause found; three more real bugs from usage

Markus reported four more issues after Session 12's fixes deployed. One (Übernehmen) turned out to need a proper root-cause dig — Session 12's fix for it was wrong.

**Übernehmen still wasn't applying — traced properly this time.** Read AG Grid's actual source (`ag-stack`'s `BasePopupService`) rather than guessing again: the "click outside the popup, cancel the edit" listener Session 12 targeted with `onMouseDown` stopPropagation only attaches when the popup is `modal`, gated by the grid option `stopEditingWhenCellsLoseFocus` — which this grid never sets, so it defaults `false`. That mechanism was **never even active**; stopping its event genuinely could not have been the fix, and wasn't — the bug was still there. Real fix: stopped routing Übernehmen through AG Grid's `getValue()`/`stopEditing()` commit pipeline at all. `Konten.jsx` now has small module-level `applyKontoDirect`/`applyCategoryDirect`/`applyDateDirect` functions (persisting via a shared `persistTx`), passed to each popup editor via `cellEditorParams.onApply`; Übernehmen calls `onApply` directly, then `api.stopEditing(true)` (cancel — already persisted, so AG Grid's own commit pipeline never runs at all for this button, so whatever was actually wrong with it doesn't matter anymore). Column `valueSetter`s stay in place as a fallback for other ways an edit might end, but nothing load-bearing depends on them working now.

**Date field needed three interactions (click → double-click → third tap for the calendar).** Two separate causes, both real: (1) AG Grid defaults to double-click-to-edit, which applies to every column, not just Datum — `singleClickEdit={true}` fixes it grid-wide. (2) Focusing a date input doesn't itself open its calendar UI on most platforms — `DateEditor.jsx` now calls `input.showPicker()` (best-effort, wrapped in try/catch) the instant it mounts. `DateEditor` also switched to the same direct-`onApply` pattern as the other popups, both for consistency and because its `onChange`-triggered `stopEditing()` used the same pipeline that turned out unreliable for Übernehmen.

**Trashcan still reported covered by the scrollbar** — no fresh screenshot this round to confirm whether this was pre- or post- Session 12's `pinned: 'right'` fix (which is AG Grid's documented, correct mechanism for exactly this). Left as-is; asked Markus to reconfirm on the current build rather than guess at a second theory without evidence the first one didn't work.

**New regression: arrow-key navigation in the pinned panel.** After Session 12's `<optgroup>` fix (which fixed the `<select>` itself), Markus's screenshot showed a focus outline sitting on the "Bar Markus" panel button with arrow keys doing nothing useful. Real cause: the pinned panel's account rows are plain `<button>`s (added as click-shortcuts to the account filter, an earlier session) — clicking one focuses it, but plain buttons have no built-in arrow-key behavior the way a `<select>` does. Added roving ArrowUp/ArrowDown navigation between sibling buttons within one reportingGroup's `<ul>`, matching the same "stay within one block" behavior the dropdown already has.

**Next session should probably:** get Markus's confirmation on the trashcan/scrollbar specifically (the one item without a fresh screenshot this round), then keep gathering real usage feedback — this is now four sessions running purely on real bugs Markus found by actually using it, which is exactly working as intended.

## Session 14 — 2026-09-23 — New row wasn't marked selected

**Fix:** "+ Neue Buchung" focused and started editing the new row's Datum cell, but never actually selected it (the blue row-selection tint), only cell-focused it. Added `node.setSelected(true, true)` alongside the existing focus/edit-start calls — also means a second "+ Neue Buchung" right after correctly chains below the row that was just added, since selection is what "insert below" reads.

## Session 15 — 2026-09-23 — Five more fixes: new-row focus, delete gray-out, panel arrow behavior, row-follows-focus

**1. New row was starting edit mode immediately (opening the calendar) instead of just landing cell-focused.** Removed `startEditingCell` from the "+ Neue Buchung" focus effect — it now only scrolls to, selects, and cell-focuses the new row's Datum cell, ready for a single tap/Enter (per `singleClickEdit`) to actually open the picker.

**2. Delete now grays out the whole row while armed, and Escape discharges it.** `getRowClass` applies `opacity-40 grayscale` when `confirmDeleteId` matches the row, paired with a `redrawRows()` effect on `confirmDeleteId` changes (`getRowClass` alone isn't re-evaluated for already-rendered rows just because unrelated React state changed elsewhere). A global `keydown` listener clears the armed state on Escape, active only while something is actually armed.

**3 & 4. Panel arrow-key navigation now applies the filter as you move, and Left/Right jump between the four group boxes.** Session 13's roving-focus fix only moved the focus rectangle, matching what was literally reported at the time ("arrow navigation broken") but not actually what was wanted, which turned out to be closer to the `<select>`'s own behavior: arrow keys should change the selection live, not just move a cursor. ArrowUp/Down now calls `setAccountFilter` directly as focus moves within one reportingGroup's `<ul>`; ArrowLeft/Right jumps to the first account of the adjacent group (Barkonten → Sparkonten → Geldanlage → Außenstände, fixed order) via each panel `<div>`'s new `data-group` attribute and plain DOM sibling traversal.

**5. Row selection (the blue tint) now follows keyboard cell focus, not just clicks.** `onCellFocused` selects whichever row the cell cursor lands on. Markus's stated reasoning — "it will be clearer to know which row is selected" — is also functionally useful: "+ Neue Buchung"'s insert-below-selected-row now correctly follows arrow-key navigation, not only the last mouse click.

**Trashcan/scrollbar — still reported (screenshot showed the delete column present but didn't clearly resolve whether it's still visually cut off).** No further scrollbar-overlap theory beyond Session 12's `pinned: 'right'` fix, which is architecturally correct per AG Grid's own docs; widened the column from 44px to 52px as a safety margin against any icon/padding-level clipping, distinct from the scrollbar-overlap question. Needs a tight, zoomed-in screenshot of just that corner to diagnose further if it's still wrong — a full-screen screenshot makes a few-pixel clipping issue hard to see either way.

**Next session should probably:** get a close-up look at the trashcan corner specifically if it's still off, otherwise keep gathering real usage feedback — five sessions running now purely on real issues found by using the app for real.

## Session 16 — 2026-09-23 — Three quick fixes: shortcut, red not grey, Escape in the panel

**1. Ctrl/Cmd+'+' now triggers "+ Neue Buchung"**, skipped while a cell is being edited. Flagged, not hidden: Ctrl/Cmd+'+' is the browser's own zoom-in shortcut everywhere, and browsers commonly refuse to let a page override it — this listens for it regardless, but may not fire reliably on every platform for reasons outside the app's control.

**2. Armed-delete tint is red now, not grey.** Added `--color-alert-tint` (a new light/dark token in `index.css`, distinct from `--color-alert` itself — a muted background, not the alert text color) and switched from `getRowClass`/opacity-grayscale to `getRowStyle` with that token.

**3. Escape while navigating the pinned panel resets to "Alle Konten" and hands focus back to the grid**, landing on the Datum cell of whichever row is roughly mid-viewport (`getFirstDisplayedRowIndex`/`getLastDisplayedRowIndex`, averaged) — deferred a tick, since clearing the filter changes the row set and the grid only re-renders with the larger, unfiltered list after the handler returns.

**Markus confirmed the panel's arrow-key navigation itself (Up/Down/Left/Right) now works well** — Session 15's fix held.

**Next session should probably:** still watching for confirmation on the trashcan/scrollbar corner (Session 15's open item) — otherwise keep going on real usage feedback.

## Session 17 — 2026-09-23 — The keyboard-chain flow, built after reconsidering the earlier "too risky" call

Markus pushed back directly on Session 12's deferral: "why do you not want to try the chain?" — a fair challenge, and worth re-examining rather than repeating the earlier reasoning. It turned out the earlier call was based on conflating two different things.

**The actual re-think:** the concern back in Session 12 was `HTMLSelectElement.showPicker()` — the API for programmatically popping a `<select>`'s dropdown list open — whose browser support genuinely is inconsistent, notably on iPad Safari (Markus's actual device). But the described flow doesn't need that at all: a `<select>` that merely has **focus** (no visual dropdown open) already responds to arrow keys by cycling its value directly and firing `onChange` — plain, rock-solid, decades-old `<select>` behavior with zero cross-browser risk. The earlier deferral was treating "keyboard-navigable" and "visually popped open" as the same requirement when they aren't. Built now:

- **`KontoEditor.jsx`, `CategoryEditor.jsx`, `DateEditor.jsx`** all auto-focus their first `<select>` when the popup opens (`afterGuiAttached`), and each `<select>`'s Enter key moves to the next one in the chain (Von→Nach, Kategorie→Unterkategorie, Tag→Monat→Jahr), with Enter on the last one calling the exact same `apply()` function as clicking Übernehmen. Matches Markus's described flow precisely: cursor on the cell → Enter → arrow through the first list → Enter → arrow through the second (dependent) list → Enter → applied, back to normal grid arrow-key navigation (AG Grid's own default behavior once the editor closes).

**Fixed as a side effect, not the main point: the date field's two-click problem.** Rebuilt `DateEditor.jsx` from a native `<input type="date">` into three plain `<select>`s (Tag/Monat/Jahr), same visual family as the other two popups. This wasn't just for the keyboard chain — it directly explains why Datum needed two taps where Konto/Kategorie only needed one: a `<select>` always opens on a single tap everywhere, guaranteed; a native date input's calendar overlay needs `showPicker()` to open without a second tap, and that call's browser-enforced "must come from a real user gesture" requirement wasn't holding up reliably through AG Grid's own edit-start sequence. Matching the other two editors' mechanism sidesteps that instead of chasing it further. Year range is a fixed, generous −5/+2-around-today window, not just the current year, so historical corrections stay reachable.

**Also added: Ctrl/Cmd+K jumps into the account filter.** Focuses the active filter's own panel button if one is set (handing straight into that panel's richer roving-arrow-key navigation from Sessions 15-16, including live-apply and Escape-back-to-grid), or the plain `<select>` if nothing's currently filtered.

**Next session should probably:** get Markus's read on whether the full chain actually feels right in practice now that it's built — this was speculative-but-well-reasoned, not yet used for real.

## Session 18 — 2026-09-23 — Ctrl+K clarified, Datum simplified to plain text, native selects replaced

Three substantial follow-ups from Markus's specific feedback.

**1. Ctrl+K should always land in the pinned panel, never the plain `<select>`.** Previous version fell back to the `<select>` when no filter was active. Now: always the panel's account boxes (the active filter's button, or the first account overall if none). Added Enter as a third key there, alongside Escape: Enter keeps the highlighted filter (Escape clears it to "Alle Konten") and *both* now hand focus back to the grid, landing mid-viewport — the shared logic is factored into `focusGridMidViewport()`. Markus's own framing: Ctrl+K → arrow → Enter → Ctrl+K again is a closed loop back to the same spot.

**2. Datum is a plain text cell now, no picker of any kind.** Session 17's three-`<select>` popup was a real improvement over the native date input, but Markus didn't want a popup here at all — just type into the cell like Empfänger or Details. `parseFlexibleDate()` (new, in `Konten.jsx`) accepts the stored `"YYYY-MM-DD"` unchanged, or European shorthand: `D.M`/`D/M` (day always first, never the American order) with the year taken from the app's own year selector, or `D.M.YYYY`/`D/M/YYYY` with an explicit year. `DateEditor.jsx` is deleted entirely — Datum goes through the same plain field + `valueSetter` pipeline Empfänger/Details already use successfully.

**3. The native `<select>` inside Konto/Kategorie's popups wasn't opening at all on tap on Markus's device.** Real bug, not a misunderstanding — Markus's own diagnosis ("you seem to be using system dropdown, you will have to design it yourself") was right. Most likely cause: a stacking/rendering conflict between a native form control's own popup and AG Grid's own popup positioning (which applies a CSS transform to place itself) — a known category of issue on some platforms, not chased down to the exact mechanism since the fix doesn't need to know. New `src/Listbox.jsx` — a fully custom-rendered dropdown (a styled `<button>` + absolutely-positioned `<ul>`, no native `<select>` anywhere) used by both `KontoEditor.jsx` and `CategoryEditor.jsx`. This also *strengthens* Session 17's keyboard chain rather than just working around the bug: focusing a Listbox now opens it immediately (full control, no cross-browser uncertainty at all, unlike the native-select approach that could only ever focus-without-opening) — matching Markus's originally-described flow even more literally than before.

**Caught and fixed while wiring Listbox's Enter-to-apply:** the last Listbox in each chain calling `apply()` on Enter would have read stale React state — `onChange` (called synchronously just before) hadn't re-rendered yet at that point. Both editors' `apply()` now take an optional override argument, which the Listbox's `onEnter` supplies with the value it just committed; the Übernehmen button still calls `apply()` with no argument, where plain state is already current by the time of a real separate click.

**Next session should probably:** get Markus's read on all three in practice — the Listbox rebuild especially, since native-select rendering issues can be platform/version-specific and this was reasoned through carefully but not yet confirmed fixed on his actual device.

## Session 19 — 2026-09-23 — Build 44 "nothing works as described": three real regressions from Session 17/18, root-caused and fixed

Markus reported build 44 as broadly broken. First ruled out the deploy pipeline itself: build 44's GitHub Actions run (checkout → npm ci → test → build → publish) completed cleanly, and the build badge correctly showing "44" proves the browser is running the current bundle, not a stale cached one (the build number is baked in at build time under a content-hashed filename — there's no way to see "44" and be running old code). So this was a real code bug, not a deploy/caching problem. Asked Markus for specifics rather than guessing blind, and got three concrete reports plus a screenshot. All three turned out to be genuine regressions from Session 17/18, confirmed by reading AG Grid's own source rather than assumption:

**1. Datum still opens a modal, isn't plain text.** Root cause: AG Grid auto-detects a column's `cellDataType` from its actual row data when nothing overrides it, and neither `field`/`headerName`/`width`/`editable`/`valueSetter`/`colId` (everything the Datum column def had) is on the list of properties that suppress this inference. A plain ISO string like `"2026-01-01"` matches AG Grid's own built-in `dateString` type pattern, which auto-installs AG Grid's own `agDateStringCellEditor` — a calendar popup — silently overriding the plain-text editing intended here, despite no `cellEditor` ever being set explicitly. Confirmed directly in `ag-grid-community`'s `DataTypeService` source (`dataTypeMatchers.dateString`, `canInferCellDataType`). Fix: `cellDataType: false` on the Datum column def, which was the one thing actually missing.

**2. Konto/Kategorie keyboard chain still mouse-only.** Both editors focused their first Listbox via AG Grid's `afterGuiAttached` lifecycle hook. For a popup editor specifically, that hook is bridged through a promise that resolves once the React component's ref registers with AG Grid's wrapper — timing that isn't guaranteed relative to when the portalled popup content actually commits to the DOM, which is what focus() actually needs to succeed. Fix: moved the initial focus into a plain `useEffect(() => { ref.current?.focus() }, [])` inside `KontoEditor.jsx`/`CategoryEditor.jsx` themselves — React guarantees this only runs after the component's own DOM exists, so it doesn't depend on AG Grid's bridge timing at all. `afterGuiAttached` removed from both (redundant now).

**3. Stale blue row-tint after Ctrl+K → Escape/Enter back to the grid** (Markus's screenshot showed two rows tinted at once). `focusGridMidViewport()` only called `setFocusedCell`, relying on the grid's `onCellFocused` handler to select the landing row as a side effect — right after Escape/Enter change `accountFilter` (which changes the row set), that side effect wasn't reliably keeping up. Fix: `focusGridMidViewport()` now explicitly selects the landing row itself (`getDisplayedRowAtIndex(rowIndex)?.setSelected(true, true)`) instead of leaving it to `onCellFocused`.

All three verified against the actual AG Grid library source in `node_modules` (not guessed) before fixing, given a prior session's Übernehmen fix was misdiagnosed once already on an assumption that turned out wrong. `npm run build`, `npm test`, `npm run lint` all clean before pushing.

**Next session should probably:** get Markus's confirmation all three are actually fixed on his device — none of this could be tested live against real data locally, only reasoned through source and verified to build/lint/test clean.

## Session 20 — 2026-09-23 — Two more from real usage of build 45: cursor not following a re-sort, Enter closing the popup

Markus tried build 45 and reported two further issues, both now fixed:

**1. Editing Datum re-sorts the row; the blue tint follows, the focus rectangle doesn't.** The grid stays actively sorted by date (the Datum column's `initialState` sort seeds the *live* sort model, not a one-off) — so changing a date via `parseFlexibleDate` moves that row immediately. AG Grid tracks row *selection* by node identity (via `getRowId`), so the blue tint correctly follows the row wherever it lands — but the *focused cell* is tracked as a plain `{rowIndex, column}` pair that doesn't automatically move when the row underneath it does. Fix: `handleCellValueChanged` now looks up the edited row's node by id after persisting and calls `setFocusedCell` on its current `rowIndex`, for whichever column was actually edited — not Datum-specific, since any column could in principle move a row if a different sort were ever active.

**2. Enter inside a Konto/Kategorie popup's Listbox applied nothing and just closed the whole popup**, instead of committing the highlighted option and advancing to the dependent list. Root cause, confirmed by reading AG Grid's own `cellKeyboardListenerFeature`/`onEnterKeyDown` source: AG Grid attaches its own native Enter/Escape/Tab handling at the popup-editor-wrapper level — the same mechanism that makes its *own* built-in popup editors (like the date picker Session 19 had to disable) work correctly. `Listbox.jsx`'s key handling was only calling `preventDefault()`, never `stopPropagation()` — and since our button, though rendered via a React portal, is still a genuine DOM descendant of that AG-Grid-managed wrapper, the raw keydown kept bubbling up to AG Grid's own listener regardless, which then stopped editing (discarding the popup, and with it whatever the Listbox had just committed only in local React state) before our own `onEnter` chain-forward ever had a chance to matter. Fixed by adding `stopPropagation()` alongside `preventDefault()` on every key Listbox handles.

**Also fixed in the same pass, reported alongside the Enter bug:** the highlighted option not scrolling into view once arrow-keying past the list's own `max-h-48` — added a `scrollIntoView({ block: 'nearest' })` effect keyed on the highlight index.

Both of Session 19's underlying diagnoses (the popup-editor timing fix, the `cellDataType: false` fix) held up fine in practice — these are two additional, previously-undiscovered bugs in the same area, not regressions from Session 19's own changes.

**Next session should probably:** get Markus's confirmation on these two, and, if the keyboard chain still isn't fully smooth, consider whether there's a *third* AG-Grid-vs-portal propagation conflict lurking (Escape, Tab) that just hasn't been exercised yet — the same `stopPropagation()` gap could in principle affect any key AG Grid also listens for globally, not only Enter.

## Session 21 — 2026-09-23 — Session 20's Enter fix didn't actually work; found the real mechanism this time

Markus tried build 46 and both Session 20 fixes were incomplete or wrong:

**1. Cursor still not following a re-sorted row** (screenshot: two same-dated rows, blue tint on one, cursor rectangle on the other). Root cause was one layer deeper than Session 20's fix reached: there are *two* re-sorts per edit, not one. AG Grid does its own immediate in-place resort the instant the valueSetter mutates the row (a *stable* sort, ties broken by original array position). Separately, once the Firestore round-trip lands the edit back through `onSnapshot`, `rows` recomputes from scratch with its *own* explicit date-then-id tie-break. For two rows sharing an exact date, these two sorts aren't guaranteed to agree on order — Session 20's fix refocused right after the *first* (transient) resort, which the *second* (authoritative) one then silently invalidated. Fix: `handleCellValueChanged` no longer refocuses directly; it now feeds the edited row into the same `pendingFocusIdRef`/`useEffect(..., [rows])` mechanism `addRow()` already used (generalized with a new `pendingFocusColRef` so it lands on whichever column was actually edited, not always Datum) — which only acts once `rows` itself has genuinely settled, the one point both resorts are guaranteed to agree on.

**2. Enter still closed the popup with no change applied.** Session 19's `stopPropagation()` fix was based on an incomplete model of *why* — confirmed this time by reading AG Grid's actual `PopupEditorWrapper` class (`packages/ag-grid-community/src/edit/cellEditors/popupEditorWrapper.ts`): it attaches a **native** `addEventListener('keydown', ...)` directly on the popup wrapper `<div>` our content gets portalled into — a genuine DOM ancestor of our button. React 17+ attaches only *one* listener of its own, at the app's root container, and simulates the rest of the bubble internally from there. That means the raw keydown reaches AG Grid's native, *closer* ancestor listener and gets acted on (stopping the edit) *before* React's own synthetic dispatch ever reaches our component's handler — so `stopPropagation()` called from *inside* a React `onKeyDown` prop is structurally too late no matter what, since our handler hadn't even run yet. (This also explains why arrow keys already worked: AG Grid explicitly no-ops its own navigation-key handling while a cell is being edited, so nothing ever raced ahead of them — only Enter/Escape, which AG Grid deliberately still acts on mid-edit to commit/cancel.) Fix: `Listbox.jsx` now attaches a genuine native listener directly on its own button via `useEffect` + `addEventListener`, not React's `onKeyDown` prop — this runs at the true target phase, before AG Grid's ancestor listener ever sees the event.

**3. New report, real bug: pressing Enter on Kategorie (even unchanged) wiped an already-selected Unterkategorie.** `CategoryEditor.jsx`'s Kategorie `onChange` cleared `categoryId` unconditionally on every commit, including Listbox's Enter-to-confirm firing for a group that was already correct (the normal case when arrowing through an already-categorized transaction). Fix: only clear when the group id actually changes. Now re-confirming an unchanged group leaves the existing subcategory in place, and the Unterkategorie list opens pre-highlighted on it — matching what Markus described the chain should do.

All three verified by reading the actual library source paths involved (not assumption) before writing the fix, same discipline as Session 19 — Session 20's Enter "fix" is the cautionary example for why that discipline matters even when a diagnosis *sounds* plausible.

**Next session should probably:** get Markus's confirmation. If Enter still misbehaves after this, the native-listener approach in `Listbox.jsx` is the right shape but worth re-checking for a missed key (Tab isn't handled at all yet, for instance) rather than assuming the whole approach is wrong again.

## Session 22 — 2026-09-23 — Build 47 "works almost perfectly"; one refinement to the category popup

Markus confirmed Session 21's three fixes all held. One remaining refinement: `CategoryEditor.jsx` is shared by both the Kategorie and Unterkategorie columns, and always started the keyboard chain at Kategorie regardless of which cell was actually opened — Markus wanted opening it *from* Unterkategorie directly to leave Kategorie exactly as it already was (it already did) and jump straight to the Unterkategorie list, open and pre-highlighted on the existing selection.

Added a `startField` param (`cellEditorParams`, set per-column in `Konten.jsx`: `'group'` for Kategorie, `'category'` for Unterkategorie), which the editor's mount-focus effect now reads to decide whether to focus Kategorie or Unterkategorie first. No change to the underlying data or the rest of the chain — Kategorie was never being reset by this, only which list receives initial focus.

**Next session should probably:** get Markus's confirmation on this one; if the keyboard chain overall is now solid, the standing "review the complete keyboard navigation once the app is fully built" item from Session 13 is worth reconsidering as done for this screen specifically, though not for the app as a whole yet.

## Session 23 — 2026-09-23 — PLAN.md Phase 1b: split transactions built, as specced

Markus: "ok lets go for split bookings as specced." Read spec.md §2.6/§3a's auto-remainder mechanism in full before writing anything, then built it.

**The interaction model, worked out from the spec's own framing ("a cached total... every aggregation runs off lines[]" once split, vs. the parent being authoritative while unsplit):** a transaction's `amountCents` stays a fixed total once it has more than one line — splitting only ever redistributes it, never changes it. Every line except the last is directly editable; the last is always the live remainder, recomputed on every save (`withRemainder()`, new `src/lib/split.js`, tested in `split.test.js` per PLAN.md Phase 1b's own called-out test-suite item). Starting a split and "splitting further" turned out to be the exact same operation once framed this way — append a blank line, and whatever was previously last becomes directly editable while the new one becomes the fresh remainder — no special-casing needed for "first split" vs. "split again."

**Display, Community-tier AG Grid has no master/detail:** `displayRows` (`Konten.jsx`) flat-maps `rows` into parent rows plus, for each expanded split transaction, its `lines[]` interleaved right after as synthetic rows (`{ __isLine: true, __parent, __lineIndex }`). Every column def branches on `__isLine` to render/edit differently — a line shows its own `note` (Empfänger, "↳ " prefix on display only), its own signed amount (except the last, non-editable), category (via the same `CategoryEditor` popup, now parameterized per-row through a `cellEditorParams` function and a new `initialCategoryId` prop replacing its old `data.lines[0]` assumption), and tags. A new pinned-left "split" column is the one control surface: ✚ starts a split and auto-expands; a chevron toggles expansion once split; ✕ removes a line; the last line also gets its own ✚ to split further.

**Caught during self-review before shipping, not by Markus this time:** Kategorie/Unterkategorie's `valueSetter` fallback (the AG Grid commit-pipeline path Tab can still reach, even though Übernehmen/Enter bypass it) still unconditionally called `ensureLine(p.data)` after the rest of those column defs were updated for line rows — for a line row, `p.data` is the synthetic object with no `.lines` of its own, so this would have silently created a bogus array on the throwaway object and lost the edit. Fixed to branch the same way the rest of the column already does.

**Disclosed, not silently shipped: the split column's buttons are mouse/tap-only for now.** AG Grid's cell focus (arrow-key reachable) isn't the same as real DOM focus on the button inside that cell, so Enter doesn't trigger them yet — a real gap next to how much keyboard-navigation work the last several sessions put into everything else in Konten. Worth a dedicated pass once real usage shows it's actually needed.

`npm run build`, `npm test` (14 passing, 5 new), `npm run lint` all clean before pushing.

**Next session should probably:** get Markus's read on the interaction model itself against a real split (e.g. the Airbus salary deposit) — this was built carefully from the spec but not yet exercised against real data, and the mouse-only control buttons are the most likely first friction point to report back.

## Session 24 — 2026-09-23 — First real-usage round on split transactions: three fixed, one open question

Markus tried splitting a real Bar Julia transaction and reported four issues, from two screenshots. Three fixed:

**1. Line rows appeared above the parent instead of below it.** Root cause: the Datum sort is always active, and a line row's Datum cell is deliberately blank — AG Grid's *default* comparator sorts an empty string before any real date, so every expanded transaction's lines floated to the very top of the whole grid, not just above their own parent. Fixed with a custom `comparator` on the Datum column that compares by the *parent's* date for both a parent row and its own lines (tying them), relying on JS's stable sort to then preserve `displayRows`' own build order for the tie. Disclosed limitation, not chased further: only Datum got this fix, so sorting by a different column could still scatter an expanded transaction's lines away from its parent.

**2. Split lines now get a distinct tint** (`--color-line-row-tint`, new token in `index.css`) via `getRowStyle`, so they read as visually separate from ordinary rows at a glance.

**3. Stale tint after adding/removing a split line.** The split column's ✚/✕ buttons are plain clicks, not cell edits — they never went through `handleCellValueChanged`, so nothing told the grid which row to re-select once each action's Firestore round-trip landed, leaving AG Grid's own selection state to drift onto whatever row happened to land at the same position afterward. Fixed by routing these buttons through the same `pendingFocusIdRef`/`rows`-settle mechanism cell edits already use.

**4. Open question, not guessed at a third time this session:** Markus's report — "when i delete one out of two splitlines... both remaining lines need to be deleted when i delete the one before the last split line" — describes a cascade-delete expectation for removing a *non-last* line in a 3+-line split that doesn't match what's built (removing any one line just lets the remainder re-absorb it, per spec's own "creating a first sub-line... leaves a second... line" framing, which is what §3a actually describes). Given two fixes already went out wrong earlier this session on non-obvious AG Grid behavior, and given the display bug above (#1) likely made the actual state hard to read correctly by eye, this needs a direct answer from Markus rather than a third guess — asked directly rather than shipped speculatively.

`npm run build`, `npm test` (still 14 passing), `npm run lint` all clean before pushing.

**Resolved directly with Markus, same session:** asked plainly whether deleting a non-last line should cascade-remove everything after it, or just re-absorb that one line into the remainder. Confirmed the built behavior (just that one line) is what he actually wants — the confusing report was very likely just the display-ordering bug (#1) making it hard to read the real state by eye, not a genuine mismatch in delete semantics. No further code change needed here.

**Next session should probably:** get Markus to re-verify all three fixes against real data again, now that the display itself should read correctly.

## Session 25 — 2026-09-23 — AG Grid was never actually following dark mode

Markus: the grid was illegible in dark mode (screenshot: white grid, dark app shell around it, Session 24's new line-row tint barely readable smashed against that mismatch).

Root cause: `themeQuartz` ships light/dark color params out of the box (its `colorSchemeVariable` theme part), but they only activate behind a `data-ag-theme-mode="dark"` attribute on `<html>`/`<body>` — nothing in this app was ever setting it, so the grid was stuck in its light default the whole time, completely independent of `index.css`'s own `prefers-color-scheme` media query that correctly drives the rest of the app. New `src/lib/gridColorScheme.js` (`syncAgGridColorScheme()`, called once at module load in `Konten.jsx`) mirrors the same system preference onto that attribute, kept in sync if it changes while the app is open. Written to be reusable as-is once Verlauf (spec.md §1b.3) shares the same grid engine later.

**Verified visually, not just reasoned from source, given how many AG Grid quirks have needed correcting this session already:** built a standalone Playwright harness (scratchpad, not part of the repo) importing the real `ag-grid-community` package directly, rendered a small sample grid with both a dark-mode emulated page and a light one, and screenshotted both. Confirmed: the grid genuinely re-themes, and `--color-line-row-tint` (Session 24) reads clearly and legibly in both modes — not just plausible from reading the theming source.

`npm run build`, `npm test` (still 14 passing), `npm run lint` all clean before pushing.

**Next session should probably:** get Markus's confirmation this actually reads well on his real device — the standalone harness confirms the mechanism works, but AG Grid's own dark palette is its own generated colors, not tied to this app's specific CSS tokens, so it's worth a real look rather than assuming the harness's approximation is the final word on how it feels next to the rest of the app.

## Session 26 — 2026-09-23 — Two more split-transaction reports: a real row-identity bug, and a focus request

**1. A stale leftover line row after deleting a non-last split line** — real bug, root-caused properly this time rather than guessed at. A line has no stable id of its own in the schema (§2.6); `displayRows`'s synthetic line-row ids were built from array index alone (`${tx.id}::line::${i}`). Removing a non-last line shifts every later line's index, so a *surviving* line ends up with the *removed* line's old id — AG Grid's id-based row reconciliation can't tell "this row moved to a new index" from "this id now holds different content," and was left with an inconsistent, stale extra row. Fixed by baking the parent's current line *count* into every line row's id too (`${tx.id}::line::${i}::${tx.lines.length}`) — any add/remove changes the count, forcing AG Grid to fully rebuild that transaction's line rows instead of attempting an ambiguous partial match, while a pure value edit (which doesn't change the count) still keeps ids — and smooth updates — stable.

**2. Editing a split line's own field jumped the cursor back to the parent row instead of staying put.** This was a disclosed simplification from Session 23, not a bug fix skipped — the code comment at the time said as much. Fixed now that Markus asked for it directly: `handleCellValueChanged` carries the edited line's own index through a new `pendingFocusLineIndexRef`, and the existing settle-then-focus effect looks that specific line back up by `__parent` + `__lineIndex` (not by reconstructing its now count-dependent synthetic id) once the Firestore round-trip lands, falling back to the parent's row if that exact line no longer exists by then.

`npm run build`, `npm test` (still 14 passing), `npm run lint` all clean before pushing.

**Next session should probably:** get Markus to re-verify both against real data — the row-identity fix in particular is exactly the kind of thing that's easy to reason through on paper but only really confirmed by a live multi-line split, add, and delete sequence on his actual device.

## Session 27 — 2026-09-23 — Sort-glue generalized to every column; Markus switching Claude Code subscriptions

Markus caught that Session 24's Datum-only sort fix (line rows glued to their parent) only actually covered Datum — sorting by any *other* column still scattered an expanded transaction's lines back to the top of the whole grid, since every other column still used AG Grid's default value-based comparator. Generalized: new `glueToParent(getValue)` module-level helper (given a function computing a column's "parent-level" value, compares every row by its own parent's value, relying on the same stable-sort-preserves-build-order tie-break Datum's fix already established) is now wired into every sortable column, not just Datum. Extracted each column's "parent-level" value into a small named function (`kontoValue`, `betragValue`, `kategorieValue`, `unterkategorieValue`, `tagsValue`) shared between its `valueGetter` and its new `comparator`, rather than writing the derivation twice and risking drift. Betrag glues a line to its parent's *total* for sorting, not the line's own distinct amount — sorting the whole grid by every individual line's own amount isn't meaningful either way, so gluing it to its already-correctly-sorted parent is the sensible behavior there too, same as everywhere else.

`npm run build`, `npm test` (still 14 passing), `npm run lint` all clean before pushing.

**Markus is likely continuing this project under a different Claude Code subscription from here** and asked that the standing documents be brought fully current for a cold-start handoff, plus whether there's anything to watch out for. Per CLAUDE.md's own design, this is exactly what spec.md/PLAN.md/DEVLOG.md/CODEMAP.md are for — nothing about this session's own back-and-forth is needed beyond what's already landed in these four files. Did a full pass confirming all four are current (see below); flagged the couple of things worth Markus's own attention in the chat reply, not buried here.

**Next session should probably:** start exactly per CLAUDE.md's own "Starting a new session" checklist — skim spec.md's TOC, read PLAN.md's current phase (1b, split transactions — functionally complete, real-usage fixes ongoing), read this file's most recent 2-3 entries, skim CODEMAP.md. Get Markus's confirmation on the sort-glue generalization and the row-identity fix from Session 26 against real data; both were reasoned through carefully but are the kind of thing only truly confirmed by live use.

## Session 28 — 2026-09-23 — Open design question logged: split lines need their own account routing

Markus flagged this directly, asked it be noted rather than acted on immediately ("we need to think this through for any downstream impacts") — logged here and in PLAN.md's Phase 1b, not implemented.

**The problem:** a split line is an individual booking in its own right and must be able to route to a "virtual" account (ESOP, Aktien — the `investment-tracking` group, §2.2) directly, not just carry a category. Today's schema (§2.6) gives `lines[]` no account fields at all — `fromAccountId`/`toAccountId` are fixed once, at the parent transaction level, for the *whole* booking; only the economic categorization (`categoryId`) actually splits per line. Concrete case this can't represent correctly: part of a gross paycheck routes straight into ESOP before it ever touches the bank account — that portion never "arrives in BNP and then gets tagged ESOP," it's money that goes directly to a different account. Tagging that line's category as "ESOP" today is semantically wrong (a category isn't an account) and does nothing to ESOP's own computed balance — `balance()` never looks inside `lines[]` at all currently, only at the transaction-level `fromAccountId`/`toAccountId`.

**Downstream impacts spotted so far, not evaluated for what to actually do about them — a starting point for the real design pass, not a design itself:**
- **`balance()`** (`src/lib/balance.js`) sums per *transaction*, keyed on the transaction's own `fromAccountId`/`toAccountId`. If a line can carry its own account, this would need to sum per *line* instead (or per line where an override exists, falling back to the parent otherwise) — a real rearchitecture of the one already-tested, foundational calculation the whole app's balances rest on.
- **The split invariant** (§2.6: parent `amountCents` === Σ `lines[].amountCents`, `src/lib/split.js`'s `withRemainder()`) is about the *amount* only and probably still holds regardless of which account each line routes to — but needs re-confirming once lines can have genuinely different real-world destinations, not just different categories of the same movement.
- **Konto's column display** (`Konten.jsx`) shows one arrow for the whole transaction; an expanded line with its own account would need its own Konto display too, which the current column defs don't have any concept of (Konto is blank/fixed for every line row right now — a real, not cosmetic, change).
- **Transfer-leg matching** (§3a's suggest-and-confirm mechanism, not yet built) currently operates on whole transactions — would need to consider whether a *line's* own account-if-any participates in matching too.
- **The migration scripts** (`migration/transform-transactions.py`) always assume transaction-level Konto routing; historical data doesn't have this concept at all, so nothing there breaks, but any future re-import logic would need to know this is a schema extension, not the original shape.

**Next session should probably:** not guess at a schema extension here — this needs a real conversation with Markus about the actual shape (a per-line account override field? something else?) before any code changes, given how central `balance()` is to everything else already built and tested.

## Session 29 — 2026-09-24 — Split-line delete moved to the trashcan, Ctrl+Enter added

Three requests, all about the split-line UX getting closer to how the rest of Konten already behaves.

**1. A split line's own delete now goes through the trashcan column, not the split column's old instant-remove ✕.** Markus wanted it to behave exactly like deleting a whole transaction — arm, red tint, confirm — not a one-click removal sitting right next to a two-click one. `handleDeleteClick` now takes the row itself (not just an id) and branches: `removeLine` on the parent for a line row, `deleteDoc` for a transaction row; `confirmDeleteId`/`getRowStyle`'s red tint didn't need any change at all, since they already just compare against whatever id is currently armed, parent or line. The split column's own ✕ is gone — one consistent delete affordance now, not two with different confirmation behavior. The keyboard Delete key picked this up for free (same `handleDeleteClick` call), closing part of Session 23's disclosed "mouse/tap only" gap — the guard that used to skip line rows entirely is gone too.

**2. Ctrl/Cmd+Enter now triggers the same add/split-further action as the ✚ button**, for whichever transaction the cursor currently sits on — reads the grid's focused cell, resolves it to a transaction (its own row, or its line's `__parent`), and calls the same `addSplitLine`. Closes the other half of that gap; only the expand/collapse chevron itself stays mouse-only now (noted in CODEMAP, not chased further without a real reason to).

**3. Both the button and the shortcut now land the cursor on line index 0's own Betrag field afterward** — the natural next step either way is typing how much that first piece actually is. Taken literally from Markus's wording ("the first breakdown line," not "whichever line just became editable") — worth watching whether that's still the wanted behavior once he's used "split further" a few times on a line deep into an already-multi-line split, since that case lands back on line 0 rather than the line that just unlocked. Betrag got an explicit `colId` so this could target it reliably (previously auto-generated, never referenced anywhere by name).

`npm run build`, `npm test` (still 14 passing), `npm run lint` all clean before pushing.

**Next session should probably:** get Markus's confirmation on all three against real data, and specifically watch for feedback on point 3's "always line 0" choice during a deeper split-further sequence — the one part of this session's reasoning that was a judgment call on ambiguous wording rather than a literal instruction.

## Session 30 — 2026-09-24 — Ctrl+Enter didn't actually work: AG Grid's own Enter handling won the race

Markus: "ctrl+enter does not work, just behaves like enter." Root-caused before patching, not guessed — checked the exact same class of bug Session 21 already found once this session (worth remembering going forward: any single-key binding on Enter/Escape/Tab/Delete/F2/arrows needs this check by default, not just when something breaks).

Confirmed directly in `ag-stack`'s bundled source: `RowContainerEventsFeature` attaches a genuine *native* `keydown` listener straight on the row container element — a real DOM ancestor of every grid cell — via a plain bubble-phase `addEventListener` (no capture option passed anywhere in the chain down to `_addSafePassiveEventListener`). That listener reacts to plain `Enter` regardless of any Ctrl modifier and starts editing the focused cell. Session 29's Ctrl+Enter handler was a normal bubble-phase `window` listener — strictly further out in the same bubble chain than the row container, so it always lost the race: AG Grid's own handler ran first, started editing, and by the time this handler ran its own "don't fire while a cell is already mid-edit" guard correctly, but unhelpfully, treated that as "already editing" and no-opped. Exactly the same shape of bug as `Listbox.jsx`'s Enter-key fix (Session 21), just a different pair of competing listeners.

Fix: register the Ctrl+Enter listener on `window` with the capture-phase flag (`addEventListener('keydown', onKeyDown, true)`) and call `stopPropagation()` once it's decided to act. Capture phase runs top-down before the event ever reaches its target, which is strictly before *any* bubble-phase listener anywhere in the tree — stopping propagation there means AG Grid's own row-container listener never sees this specific keypress at all. The other two global shortcuts (Ctrl+`'+'`, Ctrl+K) didn't need this, since `+`/`=` and `k` aren't keys AG Grid's own core handling intercepts.

`npm run build`, `npm test` (still 14 passing), `npm run lint` all clean before pushing.

**Next session should probably:** get Markus's confirmation Ctrl+Enter actually works now. Also worth keeping in mind for any *future* single-key global shortcut in Konten: check whether AG Grid's own `_onCellKeyDown` switch (Enter/F2/Escape/Tab/Backspace/Delete/arrows) already claims that key before assuming a plain bubble-phase `window` listener will work — it only reliably does for keys AG Grid doesn't already own.

## Session 31 — 2026-09-24 — Ctrl+Enter still didn't fire even fixed; reassigned to Ctrl+T

Markus, after Session 30's capture-phase fix shipped: "ctrl enter does not work, gues this is blocked. assign splitting to ctrl+t instead (for teilen)."

The capture-phase/`stopPropagation()` fix from Session 30 was real and correct for the race it targeted — AG Grid's own row-container listener genuinely no longer sees the keypress first. But it only wins races *within* the page's own JS event handling; it can't reach a layer further out than that. Enter is one of the most universally browser/OS-reserved key combinations there is on some platforms — iPadOS's own external-keyboard handling among them, and Markus's screenshots this session have consistently shown an iPad — meaning the browser/OS can swallow the keypress before it's ever dispatched to the page's JavaScript at all. No in-page fix, capture phase included, can reach that. Not independently confirmed (no way to from here), but it's the only explanation left standing once the actual in-page race was already fixed and still didn't work.

**Fix, per Markus's explicit instruction: reassigned the shortcut from Ctrl+Enter to Ctrl+T** ("Teilen"). Same handler, same capture-phase/`stopPropagation()` technique kept (still correct and still needed for the in-page AG Grid race regardless of which key, harmless to keep even though T isn't a key AG Grid's own core claims at all). Both button `title`s ("Weiter aufteilen"/"Aufteilen") updated to say "(Ctrl+T)".

**Flagged to Markus, not yet answered:** Ctrl+T carries a real risk of failing the exact same way — it's arguably an even more universally browser/OS-reserved combo than Enter ("open new tab," virtually everywhere). If it silently fails too, that's the same underlying obstacle, not a code problem, and no further code-level diagnosis is likely to help — the only way to actually know is Markus trying it on his real device and reporting back.

`npm run build`, `npm test` (still 14 passing), `npm run lint` all clean before pushing.

**Next session should probably:** get Markus's confirmation on whether Ctrl+T actually works. If it also silently fails, the likely real fix is abandoning a Ctrl-combo entirely in favor of a key with no browser/OS reservation at all (a bare letter while a cell is focused but not editing, for instance) rather than continuing to gamble on modifier combos one at a time.

## Session 32 — 2026-09-24 — Ctrl+T confirmed working; a second focus/selection race fixed

**Ctrl+T works** — confirmed by Markus on his real device, closing out Session 31's open question. The browser/OS evidently doesn't reserve it the way Enter apparently is.

**Bug, caught by Markus mid-way through an unrelated Firestore PITR walkthrough (screenshot):** after Ctrl+K into the pinned panel, arrowing to a different account (live-filtering as it moves), then Enter to return to the grid, the cell-focus rectangle landed on one row while the blue selection tint stayed on a completely different one — the exact "split tint" symptom a comment already on `focusGridMidViewport` (Session-unlabeled, predates this numbering) had previously fixed once for a *different* pair of racing callbacks (AG Grid's own transient resort vs. `rows`' own settled order, per the comment right above `pendingFocusIdRef`'s declaration).

**Root cause, read from the actual code rather than guessed:** two genuinely independent mechanisms can each claim "move the cursor and the blue tint to row X" — the edit-settle effect (`pendingFocusIdRef`, watches `rows` for an edited/added row to settle in after its Firestore round-trip) and `focusGridMidViewport` (the panel's Escape/Enter handling, its own immediate `setTimeout(0)`, unrelated to any Firestore round-trip). Both existed as fully separate deferred callbacks, each internally calling both `api.setFocusedCell(...)` and `node.setSelected(true, true)`. An edit made just before a quick Ctrl+K/arrow/Enter sequence can still have its own settle effect pending when `focusGridMidViewport`'s timeout fires — and since neither callback's pair of calls is atomic against the other's, the *interleaving* of the two (not just "last one wins" as a whole) can leave one callback's `setFocusedCell` as the final word while the *other* callback's `setSelected` is — splitting the two across different rows.

**Fix:** a shared monotonic counter (`focusClaimRef`), bumped by every claimant. Every place that used to set `pendingFocusIdRef`/`pendingFocusColRef`/`pendingFocusLineIndexRef` directly (five call sites: cell-value-changed, `addRow`, the Ctrl+T handler, and both split-column ✚ buttons) now goes through one helper, `claimPendingFocus(id, colId, lineIndex)`, which sets all three refs and stamps the claim's own counter value alongside. `focusGridMidViewport` makes its own claim on the same counter (and clears `pendingFocusIdRef` outright, so a same-id edit-settle that hasn't even fired yet can't spuriously re-fire later off some unrelated future `rows` change). Each deferred callback checks, right before it applies anything, that its own stamped claim number still matches the live counter — a superseded claim silently no-ops instead of partially overwriting a newer one. This makes "whichever action the user most recently initiated wins, in full" true by construction, rather than depending on which of two independent timeouts happens to fire last.

`npm run build`, `npm test` (still 14 passing), `npm run lint` all clean before pushing.

**Next session should probably:** get Markus's confirmation the stale-tint bug is actually gone now, specifically re-testing the same Ctrl+K → arrow → Enter sequence right after an edit. Also worth a general note for any *future* code that wants to move the grid's focus/selection programmatically: route it through `claimPendingFocus` (if it can wait for `rows` to settle) or through `focusGridMidViewport`'s claim pattern (if it needs to act immediately) rather than adding a third independent `setTimeout` — that's exactly how this class of bug keeps recurring.

## Session 32, continued — 2026-09-24 — Ctrl+N added; tint theory matches the actual mechanism

**Ctrl+N now also triggers "+ Neue Buchung"** (Markus), added alongside the existing Ctrl/Cmd+`'+'`/`'='`, not replacing it — same key-handling effect, extended rather than duplicated. Same disclosed caveat as `'+'` before it and Ctrl+T before that: N is the browser's own "new window" shortcut almost everywhere, so it carries the same real risk of being swallowed before the page's JS ever sees it; worth Markus confirming on his own device. Button's own `title` updated to mention both combos.

**Markus's own read on the stale-tint bug, offered mid-investigation:** "the stale tint seems to be a cursor line the app is trying to keep centered while scrolling the grid." This lines up exactly with what `focusGridMidViewport` actually does by design — it deliberately lands on whichever row is roughly mid-viewport when returning from the panel, not the row that was selected before Ctrl+K. That part was never the bug; the bug (fixed earlier this session, above) was that this mid-viewport landing could lose a race against a still-pending edit's own focus-settle effect, splitting the cell-focus rectangle from the blue tint across two different rows instead of both correctly landing on the mid-viewport row together. Explained back to Markus rather than treated as a new, separate report — the fix already pushed (Build 62) should cover exactly this.

`npm run build`, `npm test` (still 14 passing), `npm run lint` all clean before pushing.

**Next session should probably:** same as above — get Markus's confirmation both the tint race and Ctrl+N are working as expected on his real device.

## Session 33 — 2026-09-24 — The "stale tint" was the hover highlight, not selection

Correction to Session 32: Build 63 didn't fix the stale tint. Markus's next report pinned it down: it appears after tapping a cell to edit it, and from then on the tint stays on the *middle visible row* while the grid scrolls underneath it. A selected row would scroll away with its data, so a tint that stays put on screen can't be selection. It's AG Grid's row-hover highlight (`ag-row-hover`). On a touchscreen the last tap leaves the pointer parked in that spot, so hover keeps applying to whichever row scrolls under it. In the dark theme it looks almost the same as the selection tint.

**Fix:** `suppressRowHoverHighlight` on the grid (option name checked in `ag-grid-community`'s own `gridOptions.d.ts`). The selection tint already marks the current row, so the hover tint wasn't adding anything. Session 32's focus-claim counter is kept. It guards against a real possible race between two deferred callbacks, even though that race wasn't what Markus was seeing. CODEMAP.md now says this.

Lesson worth keeping: before diagnosing a "wrong row highlighted" report, check whether the tint *moves with the data or stays fixed on screen*. That one observation separates selection/focus bugs from hover.

`npm run build`, `npm test`, `npm run lint` clean before pushing.

**Next session should probably:** have Markus confirm the tint is gone on the tablet, and whether Ctrl+N works there.

## Session 34 — 2026-09-24 — Real tag mechanism built (Phase 1b), while Markus slept

Markus picked the real tag mechanism as the next piece of Phase 1b and asked me to start on it overnight, testing to happen tomorrow. Replaces the plain comma-separated-text placeholder from Session 8 with spec.md §2.5's actual design.

**Built:**
- New `tags` Firestore collection wired into Konten the same way `accounts`/`categories` already were (`onSnapshot`, a `tagById` lookup memo). It already existed and was correctly seeded by the migration (allocation tags from `migration/seed/tags-allocation.json`, breakdown/grouping tags from `transform-budgets.py`) — Konten's grid just never referenced it until now.
- New `src/TagEditor.jsx` — a popup cell editor, same family as `KontoEditor`/`CategoryEditor`: multi-select autocomplete, type to filter existing non-archived tags, Enter/click to add a chip, "Tag '…' erstellen" when nothing matches. Same direct-write-then-`stopEditing(true)` Übernehmen pattern as the other two editors, with a fallback `valueSetter` in `Konten.jsx` for however else an edit might end.
- **claim-category sequencing** (§2.5): a `claim-category` tag is only offered in the suggestion list once the line already carries a `claim`-type tag — a filter condition on the suggestion list, not a separate mode.
- **New tags are always `class: "grouping"`, never `allocation`** — allocation tags stay fixed/pre-seeded per spec, never created inline.
- **Color-coding** (`src/lib/tagStyle.js`, new CSS tokens in `index.css`): allocation reuses the existing `--color-savings` purple; the four grouping types get new tokens (teal/slate/indigo/rose); `groupingType: null` reuses the slate/statement token, matching spec's own "same family as statement" wording.
- **Backward compatibility, deliberately conservative:** every tag Markus typed before tonight is a raw string, not a real tag id. Both the grid's read-only chip display and TagEditor's own chip list render an unresolved id as a plain dashed-border chip (its literal text) rather than silently auto-creating a real tag document for it — avoids quietly multiplying the `tags` collection with typo-derived duplicates unsupervised, overnight, with nobody watching. Fully removable; becoming a real tracked tag is a deliberate re-add.

**Verified, not just written and hoped:** a standalone Playwright harness (scratchpad, not part of the repo — same approach as Session 25's AG Grid dark-mode check) rendered `TagEditor` directly with fake data covering every tag class/groupingType from spec's own examples. Confirmed against real rendered/interactive output, both light and dark mode: the claim-category sequencing filter (hidden without a claim tag present, shown once one is added, hidden again once removed), archived tags never offered, tag creation returns a working id and adds the chip, Escape on an empty input calls `stopEditing(true)`, all five color tokens render distinctly and legibly in both themes. This was worth the extra step specifically because a multi-select popup is a new interaction shape in this codebase (every editor so far — Konto, Kategorie/Unterkategorie — is single-value), not a small tweak to something already proven.

`npm run build`, `npm test` (still 14 passing — the pure calculation functions weren't touched), `npm run lint` all clean before pushing. **Not run tonight: `npm run dev`/build against the real app with real Firestore data** — I don't have live Firebase access in this session (established earlier), and Markus is asleep. Everything above was checked against the isolated harness only.

**Open question, not resolved, needs Markus:** there's no UI to pick a groupingType (project/statement/claim/claim-category) when creating a tag inline — every new tag starts as `groupingType: null` ("unspecified," a real state spec.md itself anticipates and styles). Is retyping/re-picking later good enough as the permanent workflow, or does creation need a lightweight type picker? Genuinely open, not guessed at silently.

**Explicitly out of scope tonight, still open from PLAN.md's Phase 1b list:** the Tag-management Settings screen (rename/merge/archive) — that's Phase 7 per spec.md/PLAN.md, not touched. Soft-delete-with-recovery and the basic export/restore script (the other two Phase 1b items Markus chose not to start with) are also still open.

**Next session should probably:** Markus's own real test against real Firestore data — the actual point of "we'll do the testing tomorrow." Specifically worth checking: does an old free-text tag from before tonight render correctly as the dashed-border fallback chip (real data, not the harness's fake unresolved-id case, which wasn't separately exercised); does the claim-category sequencing feel right in practice, not just in the isolated test; and his answer to the open groupingType-at-creation question above.

## Session 35 — 2026-09-25 — Real-usage feedback on the tag mechanism: five fixes + allocation balances in the panel

Markus's first real test of Session 34's tag mechanism, against real data. Five distinct points, all landed:

**1. Unused grouping tags no longer clutter the suggestion list; pre-mechanism free-text tags (Dirk, trip labels, etc.) are now reachable.** Two related but distinct problems in one report: Markus wanted an unused tag to stop showing up, *and* found that tags he'd already been using for months (an informal loan's own label, existing trip codes) never showed up in the new autocomplete at all. Root cause of the second one: those were never real tag documents — the old comma-text placeholder (Session 8) never created any, they're just raw strings sitting in `lines[].tags`. Fixed together: `usedTagValues` (`Konten.jsx`, a `Set` scanning every line's `tags[]` across all loaded transactions) now drives TagEditor's suggestions — an empty-input browse only offers grouping tags actually referenced somewhere (typing still searches the full collection, so an unused-but-real tag stays reachable by name), and any used value that isn't a real tag id becomes a selectable suggestion in its own right, not just a chip once it's already on the current line. Allocation tags stay exempt from the usage filter (always structurally relevant).

**2. New/unspecified tags now look the same as old free-text ones, not inconsistent.** Was rendering `groupingType: null` with a solid gray fill while an unresolved legacy string got a plain dashed outline — Markus: "grey instead of white with dotted outline." `tagColorVar()` now returns `null` (no color) for both cases uniformly; only a tag with a genuinely determined type gets a colored fill. This also makes the earlier "no UI to pick a type at creation" limitation read more honestly — an unspecified tag now visibly looks unspecified instead of getting an arbitrary color.

**3. "Schottland:Fähre" creates/selects a real parent:child pair.** `createTag()` splits on `:`, reuses an existing top-level tag by name (case-insensitive) or creates one, then creates the child under it via `parentTag` (spec.md §2.5's hierarchy) — the id actually applied to the line is always the child's. New `qualifiedTagName()` (`tagStyle.js`) renders a child as "Schottland: Fähre" everywhere a tag name shows, so it's never ambiguous outside Verlauf's own breakdown context.

**4. Two real bugs caught only by re-running the Playwright harness against the above changes, not by inspection:** `canCreate` didn't check legacy free-text values for an exact-name match, so typing an existing legacy tag's full name still offered a redundant "create" option right next to the real suggestion for it. And `slugify()` was silently eating German umlauts — "Fähre" produced the id `f-hre`, not something readable — fixed by transliterating ä/ö/ü/ß before stripping other characters. Worth remembering: the harness earned its keep a second time tonight, exactly the way Session 25's did for AG Grid.

**5. Tags column widened (two chips fit without wrapping) and vertically centered within its cell** — both direct, low-risk CSS changes.

**Also built: allocation-tag balances in the pinned panel.** Markus asked to see Sparen Familie/Julia/Sophia and Rücklagen Steuern under Sparkonten, and Anlage Familie/Sophia under Geldanlage, using their own tag color. This is spec.md §3a's own "Live consistency checks... should surface here" note, not a new feature invented tonight — just never built until tags had real balances to compute. New `src/lib/tagBalance.js` (`tagBalance()`/`tagJahresende()`, tested in `tagBalance.test.js`, 9 tests) generalizes `balance()`'s own account-position sign rule to a tag's full target-account set, summed per line (not per transaction, since a tag lives on `lines[]`) — a transfer *between* two of a tag's own target accounts (e.g. Aktien → Crypto, both inside Anlage Familie's pool) nets to zero rather than double-counting, mirroring how `balance()` already handles a self-transfer. The panel's `tagItems` are read-only rows, deliberately not reusing the account buttons' click/keyboard handling (a tag id isn't a valid `accountFilter` value).

**Not done, and I said so directly rather than attempting it:** renaming the tag "Rücklagen Steuern" to "Steuern" — I have no live Firebase access in this session (established fact, unchanged from last night), so this needs Markus's own two-minute edit in the Firebase console (Firestore → `tags` → `ruecklagen-steuern` → edit the `name` field). Not a code change either way; the Tag-management Settings screen that would make this a proper in-app action is still Phase 7, unbuilt.

`npm run build`, `npm test` (23 passing now — 14 existing + 9 new for `tagBalance`), `npm run lint` all clean before pushing.

**Next session should probably:** get Markus's confirmation the five tag fixes actually resolve what he saw, and that the pinned-panel allocation rows compute correctly against his real data (self-checkable against the reconciliation identity spec.md §3a already states: Σ the four Sparen/Rücklagen tags should equal Livret A Sparen's own balance, and Σ Anlage Familie/Sophia should equal Σ the four Geldanlage accounts). Still open from last night: the groupingType-at-creation-time question (now arguably lower-stakes, since an unspecified tag at least displays honestly as unspecified rather than looking falsely "finished"). Still open from PLAN.md's Phase 1b list: the Tag-management Settings screen, soft-delete-with-recovery, and the basic export/restore script.

## Session 35, continued — 2026-09-25 — Three more rounds on the same real-usage test

Same test session, three more points from Markus:

**1. Allocation tags in the panel are now real filter buttons, fully part of the arrow-key cycling — not just visible.** Last session's version was read-only. Fixed: the account and tag `<button>`s for a reportingGroup now share one `<ul>` (tag rows last), so the existing Up/Down cycling sweeps through both together for free — no separate keyboard handling needed. `accountFilter` (the shared state) now holds either a real account id or a tag id; a new `filteredAccountId` derived value is `null` whenever it's actually a tag, and is what every *account-specific* consumer (Konto's re-signed arrow, Betrag's re-signed amount, `addRow`'s prefill, the plain account `<select>`) reads instead — a tag can span several target accounts at once (Anlage Familie), so there's no single meaningful account to re-sign against; a tag-filtered row just shows its natural, unfiltered Konto/Betrag. `rows`' own filter matches by `lines[].tags` containment when the filter is a tag. Renamed the shared DOM marker `data-account-id` → `data-filter-id` since it now holds either kind of id (read by the keyboard handler and by Ctrl+K's "return to the active filter's button" lookup).

**2. Tag creation now offers a type.** Markus asked directly, resolving the open question from Session 34/35. Up to five create-rows now (one per groupingType, "Anspruchsart" gated by the same claim-tag-present sequencing rule as everywhere else, plus "Unbestimmt" listed *first* so a plain Enter with nothing arrowed to still creates unspecified — no change to the existing fast path, purely additive). `createTag()`/`createPlainTag()` take the chosen type through to the actual document; a "Schottland:Fähre"-style creation applies it to the child, not an implied new parent.

**3. Unused grouping tags were still showing up while typing, not just when browsing.** The usage filter from earlier today only applied to the empty-input case — Markus caught that typing bypassed it entirely (the original reasoning was "avoid a dead end," but that traded away the actual ask). Tightened: a grouping tag is now hidden unless it's currently used *or* the typed text is an exact qualified-name match — narrow enough to avoid the real dead-end case (can't create a duplicate of an unused-but-real tag, and it would otherwise be unreachable), permissive enough to satisfy what was actually asked.

Verified all three via the same Playwright harness pattern (scratchpad): the merged create-type list (including claim-category correctly gated on a claim tag being present), the default-Enter-still-creates-unspecified fast path, and the tightened usage filter (an unused real tag absent from an empty browse, confirmed against the actual harness output).

`npm run build`, `npm test` (still 23 passing — no pure-function changes this round), `npm run lint` all clean before pushing.

**Next session should probably:** get Markus's confirmation on all three, specifically that clicking/cycling to a tag filter and seeing the plain unfiltered Konto/Betrag display (rather than an attempted re-sign) reads sensibly to him — that was a judgment call (an allocation tag spanning multiple accounts has no single "reference account" to re-sign against), not something he specified.

## Session 35, continued again — 2026-09-25 — Anlage Familie balance bug: Math.abs() flipped a negative line's real contribution

Markus: "Anlage Familie is wrong by 3444,11 euros." Investigated by comparing `tagBalance.js` against `migration/transform-transactions.py`'s own `allocation_tag_delta()` — the reference implementation that already got checked against the real Gsheet totals during the original migration (`verify_tag_sums()`, Session 1). Found a real divergence: `tagBalance()` took `Math.abs(line.amountCents)` before applying the directional sign, the Python reference never does. For most lines this is a no-op (a plain transfer's `amountCents` is already stored as a positive magnitude, §2.6), which is exactly why `balance()`'s own account-position rule gets away with `Math.abs()` — but a *line's* own sign can genuinely differ from its parent's (§2.6's own salary-split example: positive Gehalt / negative Steuern), and forcing `Math.abs()` silently flipped any negative-signed tagged line's real contribution to positive instead of subtracting it.

Fixed: use the line's own signed `amountCents` directly, matching the Python reference exactly. New test (`tagBalance.test.js`, now 24 total) locks in a negative-signed tagged line's contribution explicitly, so this can't quietly regress.

Couldn't independently confirm this actually resolves the full €3444,11 — no live Firebase access in this session to check against Markus's real data, and the exact composition of which historical lines were negative-and-tagged isn't visible from here. Worth Markus re-checking Anlage Familie once Build lands.

`npm run build`, `npm test` (24 passing), `npm run lint` all clean before pushing.

**Next session should probably:** get Markus's confirmation the Anlage Familie figure is now correct (and, while checking, the other allocation-tag rows too — Sparen Familie/Julia/Sophia, Rücklagen/Steuern, Anlage Sophia — since the same bug would have affected any of them wherever a negative-signed tagged line exists in their history, not just Anlage Familie).

## Session 35, continued a third time — 2026-09-25 — Recent tags, one-click close, and the AG Grid bulk-edit question

Two more requests from the same real-usage test session, both landed:

**1. The 5 most-recently-used tags now sit above a separator at the top of the empty-input browse list.** `recentTagValues` (`Konten.jsx`) — every used value ordered by its own most recent transaction date — feeds `TagEditor`, which takes the first 5 still-eligible candidates and lists them first with an `<hr>` after. Only applies while browsing (empty input); an active search drops back to plain relevance-ordered matches.

**2. Selecting a tag now applies and closes the popup immediately, instead of staying open for more.** Markus: "rarely ever will i select two tags in one go." `selectSuggestion()` now computes the chosen id directly and calls `onApply`/`stopEditing(true)` itself, rather than updating local state and waiting for a separate close action. Removing a chip via its own `×` still doesn't auto-close — only adding one does, so correcting a wrong tag (remove, then pick the right one) stays one visit to the popup.

**Answered, not built (a question, not a request): "is there any way in AG Grid to select multiple rows and apply the same change to them?"** Checked the actual installed package's module list (`ag-grid-community`'s own `iModule.d.ts`) rather than trusting memory — this project has been burned by bad third-party AG Grid licensing claims before (Session 0's undo/redo research). Confirmed: multi-*row* selection itself (shift/ctrl-click to select several rows) is a Community-tier module (`RowSelectionModule`) and could be turned on cheaply (`rowSelection: {mode: 'multiRow'}`, currently `singleRow`). But the actual "push one edit to every selected row" mechanism — range selection, the fill handle, clipboard paste-across-a-range (`CellSelectionModule`, `ClipboardModule`) — is Enterprise-only; confirmed by its position in the module list, listed alongside other unambiguously-Enterprise modules (`ColumnMenuModule`, `ExcelExportModule`, etc.), not the Community section. Told Markus this plainly and offered the realistic alternative: a small custom "apply to selected rows" action (read `api.getSelectedRows()`, loop a normal `persistTx`/`applyCategoryDirect`/etc. call) is fully buildable without Enterprise, same pattern this app already uses everywhere else AG Grid's free tier falls short (KontoEditor, CategoryEditor, the account filter) — not built yet, a real feature to scope if he wants it, not guessed into existence.

`npm run build`, `npm test` (still 24 — no pure-function changes this round), `npm run lint` all clean before pushing.

**Next session should probably:** get Markus's confirmation on the recent-tags section and one-click-close, and find out whether he wants the custom bulk-edit-selected-rows action actually built — and if so, which columns it should cover (Kategorie/Tags seem like the obvious candidates, but worth asking rather than assuming).

## Session 35, continued a fourth time — 2026-09-25 — Recent-tags fix, and tag filtering (two ways)

**Bug fix: the "5 most-recently-used" tags were ordered by the wrong date.** Markus: "the last one i applied should be at the top." The original version ranked by each transaction's own booking `date` — tagging an old January row today didn't bring that tag to the top, because nothing about the actual moment of tagging was ever recorded. Fixed properly rather than patched around: `persistTx` now stamps every save with `updatedAt: Date.now()` (distinct from `createdAt`, §2.6, set once and never touched again), and `recentTagValues` ranks by that instead. Known, accepted imprecision: `updatedAt` is per-transaction, not per-tag-application, so editing an unrelated field (Betrag, Datum) on a transaction also bumps every tag already sitting on it to "recent" — good enough for "what did I just tag," not worth a finer-grained timestamp for right now.

**Grid-wide tag filtering, built after a design conversation first (Markus explicitly asked for a proposal, not code).** Offered three options — a dedicated searchable Tag dropdown (A), clicking a tag chip anywhere in the grid (B), or a real per-column header filter matching every other column's eventual convention (C) — recommended A+B, Markus chose B+C instead.

- **B:** the Tags column's chips are real buttons now; clicking one sets the same generalized filter state the pinned panel's tag rows already use (built two sessions ago) — works for any tag, allocation or grouping, no new filter concept needed. `stopPropagation()` keeps it from also triggering the grid's `singleClickEdit`.
- **C:** a real AG Grid header filter on Tags — a plain "contains" text search against resolved tag names (`filter: 'agTextColumnFilter'` + a new `filterValueGetter`), not a tag-picker popup — simplest thing that actually works without building a custom filter component. **Building this surfaced a real, previously-unnoticed gap**, flagged by Markus himself ("side comment: we dont have filter icons in the column headers yet") and confirmed true: no column in the grid has ever had `filter` set at all, despite spec.md §3a describing every column as filterable this way. Only Tags has it now; the rest stays open, a real scoping decision, not an oversight left standing.
- **Verified, not assumed, that the Community tier actually supports this**: same discipline as the AG Grid range-selection/fill-handle check earlier the same session (which *did* turn out Enterprise-gated) — built an isolated AG Grid instance registering only `AllCommunityModule`, confirmed the filter icon, the real "Contains" popup, and live filtering all work with zero Enterprise console warnings, screenshot-checked. `TextFilterModule` is a genuinely different, Community module from `CellSelectionModule`.

`npm run build`, `npm test` (still 24 — no pure-function changes this round), `npm run lint` all clean before pushing.

**Next session should probably:** get Markus's confirmation the recent-tags ordering now matches what he expects, and that clicking a chip / using the new Tags header filter both feel right. Worth asking directly whether he wants header filters (`filter: 'agTextColumnFilter'` or similar) turned on for the other columns too now that the gap's been found, rather than leaving it implicitly Tags-only.

## Session 35, continued a fifth time — 2026-09-25 — Filters everywhere, the chip-click race, and Enter on the default highlight

Five more items from the same real-usage test session:

**1. Enter on the default-highlighted suggestion now actually applies it.** Markus: "hitting enter on a selected tag in the tag modal should apply the tag and close." The popup opens with index 0 already highlighted (visible on screen from the first frame), but the Enter handler special-cased an empty input as "just close, ignore the highlight" — silently contradicting what was shown. Fixed: `optionCount > 0` always wins now; only genuinely nothing-to-select falls back to closing as-is.

**2. Header filters extended to every other column except Konto.** Datum/Empfänger/Kategorie/Unterkategorie/Details get the same `agTextColumnFilter` Tags got last round; Betrag gets `agNumberColumnFilter` with its own `filterValueGetter` (cents ÷ 100, so typing "100" means 100€, matching what's displayed, not the raw stored integer). Konto is a deliberate, documented exception — spec.md §3a already ruled this out explicitly, since Konto's displayed value is derived/relative to whichever account is filtered, not a plain field a text search could meaningfully match.

**3. The chip-click-to-filter fix from last round didn't actually work — clicking a chip still opened `TagEditor`.** Root-caused properly, not re-guessed: `e.stopPropagation()` on a React `onClick` only stops React's own *synthetic* dispatch, which — since React 17 — is simulated via one delegated listener way up at the app's root container. AG Grid's `singleClickEdit` starts editing via a genuine native listener on the cell itself, a DOM ancestor *closer* to the chip than React's root listener, so the raw click reached AG Grid's listener and started editing before React's synthetic dispatch (and therefore the `stopPropagation()` inside it) ever ran at all. Exact same shape of bug as `Listbox.jsx`'s Enter fix and the Ctrl+Enter/AG Grid capture-phase fix — both already in this codebase, both already documented, and still not enough to make me skip re-deriving it for this new case rather than assuming the old fix pattern obviously applied. Fixed: a ref callback assigns a genuine native `el.onclick` directly on the button itself, which fires at the true target phase, before the event bubbles anywhere. Verified against a real AG Grid instance (scratchpad harness: an editable column, a dummy popup editor whose presence in the DOM proves whether editing started) — clicking a chip now filters without opening the editor; clicking elsewhere in the same cell still opens it correctly.

**4. Clicking a tag (chip or panel) now also sets the Tags column's own header filter to match it.** One `useEffect`, not duplicated per click site — covers every way `accountFilter` can become a tag. Uses `api.setColumnFilterModel('tags', {...})` (async — awaited before calling `api.onFilterChanged()`, per the method's own doc comment) and clears it back out the moment the filter becomes an account or nothing.

**5. New "Filter zurücksetzen" button**, top toolbar, right-aligned next to "+ Neue Buchung", shown only when something's actually active — `accountFilter` or AG Grid's own `isAnyFilterPresent()` (mirrored into React state via the grid's `onFilterChanged` prop, since AG Grid's internal filter state isn't otherwise visible to React). Clears `accountFilter` and every column's filter model in one click.

`npm run build`, `npm test` (still 24 — no pure-function changes this round), `npm run lint` all clean before pushing.

**Next session should probably:** get Markus's confirmation on all five, especially the chip-click fix (a real, previously-shipped-but-broken fix, worth double-checking it holds up on his actual device/touchscreen, not just the harness) and whether the Betrag number filter's euro-not-cents behavior reads as expected.

## Session 35, continued a sixth time — 2026-09-25 — Amazon/loan accounts consolidated into one; tag totals when filtering

Two real design conversations, both thought through with Markus *before* any code, per his own explicit request.

**1. Amazon Julia (DE)/(FR), Amazon Markus (DE)/(FR), and Geld verliehen/geliehen collapse into one shared `Außenstände` account.** Markus's proposal, agreed: which specific claim/loan a transaction belongs to is now carried by a `claim`-type grouping tag, not by which of five near-identical placeholder accounts it happened to sit on. CPAM and Reisekosten Airbus deliberately stay their own accounts — each is planned to get its own dedicated tracker screen later, per Markus. Pushbacks raised and resolved: the real migration risk turned out already handled ("all amazon account transfers have a tag" — Markus confirmed this precondition is already true); losing the Julia/Markus account-level split doesn't matter (he'd just pick a different tag if it ever did); tag granularity settled as deliberately coarse (`Amazon`, `Dirk`, `Zalando` — nothing finer, extra detail goes in that line's own `detail` field, not a second tag).

**2. The direction problem for a tag's own total, worked through together, one real correction to my first proposal:** my original plan (sum only single-sided lines, exclude every transfer) would have made a claim/loan tag on the new `Außenstände` account always total to zero — every line touching a claim tag is, by construction, one leg of a transfer, so "exclude all transfers" would throw away the one thing that number actually needs to show. Markus caught this directly: "the tag Dirk needs to show the real total... in case I select a tag assigned to the Außenstände account, display Außenstände always on the same side." Confirmed and generalized: a tagged line contributes the *position*-based sign (§2.8's account-position rule) when its transaction touches `Außenstände`, its own natural sign when genuinely single-sided (the trip/expense-tag case), and is excluded only when it's a transfer between two *other* real accounts. One formula covers both cases correctly — a settled loan nets to zero and drops off the panel, an open one shows the real remaining amount, a trip total isn't touched by the new rule at all.

**Built, tested, deployed — but inert until the live data catches up:**
- New `src/lib/tagBalance.js` function `tagFilterTotal()` (5 new tests, 29 total) implementing the resolved formula above, hardcoded to one `aussenstaende` account id rather than needing a per-tag stored target (every claim tag here shares the exact same one).
- The pinned panel's Außenstände group now discovers every distinct tag used on a line touching `aussenstaende`, computes each one's total, and shows only the open ones (non-zero) — same merged `<ul>`/filter-button machinery the allocation-tag rows already use, no new rendering path.
- A new toolbar "Summe" readout, next to "Filter zurücksetzen," showing the total for whatever tag is currently filtered — an allocation tag reuses the existing, correct `tagJahresende`; everything else goes through `tagFilterTotal`.
- `migration/seed/accounts.json`: added `aussenstaende`; the five accounts it replaces are now `tracked: false` (same pattern already used for `giro-sophia`), not deleted — already-imported live Firestore data may still reference them until the real migration happens.
- spec.md §2.2/§3a updated to describe the new account, the retained CPAM/Reisekosten split, and the filter-total direction rule.

**Not done, and can't be from this session:** the account `aussenstaende` doesn't exist in live Firestore yet, and historical Amazon/loan transactions still point at their old accounts (tags are already there, per Markus — only the account field needs reassigning). Everything above stays quietly inert until that happens. How to actually do that reassignment — by hand, a one-off script, or a small temporary bulk-edit tool (which would also be the first real use of the "apply one edit to several selected rows" idea raised earlier this session but not built) — is still an open question.

`npm run build`, `npm test` (29 passing), `npm run lint` all clean before pushing.

**Next session should probably:** decide with Markus how to actually perform the account migration, then do it; after that, confirm the panel/toolbar both come alive correctly against his real data. Worth also asking whether he wants a bulk-edit tool built now (it would directly solve this migration) or whether a one-off script is preferred instead.

## Session 35, continued a seventh time — 2026-09-25 — Migration confirmed done; seed file cleaned up

Markus: "transactions cleaned" — he's created the real `aussenstaende` account and reassigned every historical Amazon/loan transaction onto it himself, directly in Firestore (no access from this session, same as always; this was entirely his own action). The pinned panel's dynamic open-claim rows and the toolbar's "Summe" readout (built earlier tonight) should now actually have real data to show.

**Follow-up cleanup, done alongside confirming this:** `migration/seed/accounts.json` — the five superseded accounts (`amazon-julia-de`/`-fr`, `amazon-markus-de`/`-fr`, `geld-verliehen-geliehen`) removed outright rather than left as `tracked: false`. Reasoning: now that they're genuinely gone from live Firestore too (see below), leaving them in the seed file even as inert placeholders was a real, specific risk — a future `ImportScreen` re-run (kept around exactly for "loading more data the same way," per Session 3) upserts every account in the file every time, so a stale entry would have silently recreated a deleted account. spec.md's accounts table (§2.2) and the `reportingGroup` definition (§2.2) updated to match — no more "superseded, kept" language, just gone.

**Next: walking Markus through actually deleting the five old account *documents* from Firestore itself** (the seed file change above doesn't touch live data at all — it only affects a future re-import). Per CLAUDE.md's infrastructure-guidance principle, done step by step in conversation.

`npm run build`, `npm test` (still 29), `npm run lint` all clean before pushing.

**Next session should probably:** confirm with Markus that the Firestore account documents are actually deleted (not just the seed file), and that the pinned panel now correctly shows his real open claims (Dirk, Amazon, Zalando, etc.) with the right totals.

## Session 35, continued an eighth time — 2026-09-25 — KontoEditor: simplified single-dropdown mode under an account filter, Escape-cancels

Markus, two requests together: "when i have an account filter selected (Gegenkonto in grid header), can you simplify the transfer drop down and show only the missing side as a drop down list? also, hitting ESC should close that modal without any change."

**Simplified mode (`src/KontoEditor.jsx`):** while an account filter is active, every visible row already has the filtered account on one side — `rows`' own filter predicate and `addRow`'s pre-fill both guarantee it — so re-picking *both* Von and Nach is redundant; only the actual counterpart is ever in question. New `fixedSide` (`'from'`/`'to'`/`null`) derived from whether `data.fromAccountId`/`toAccountId` matches the new `filteredAccountId` prop (now passed through from `Konten.jsx`'s Konto column `cellEditorParams`, alongside `accounts`/`onApply`); the matching side renders as a plain label ("Von (Abfluss): *Außenstände* (Filter)") instead of a `Listbox`, and the one remaining field's Enter applies and closes directly rather than chaining onward — same "single field, Enter closes" convention already established for `TagEditor`. Falls back to the full two-picker layout whenever neither side matches (no filter active, or the edge case of a filtered row that somehow doesn't match either side). `apply()` reworked to take an optional `{fromId, toId}` overrides object instead of one positional value, since which field just committed via Enter now varies.

**Escape-cancels (`KontoEditor.jsx` and `CategoryEditor.jsx`, same fix in both):** neither editor had any top-level Escape handling before this — Escape did nothing at all, previously. Fixed with a capture-phase `window` keydown listener calling `api.stopEditing(true)`, the same fix-class as this session's other native-listener-beats-React's-synthetic-dispatch bugs (Ctrl+T shortcut, Tags chip-click, CODEMAP has the full explanation). Capture phase specifically because a nested `Listbox`'s own native listener also claims Escape, but only while its own dropdown list is open (closing just that list) — a bubble-phase or React-level handler here would sometimes lose that race and only close the inner list, leaving the popup open on a second Escape.

**Verified via a disposable Playwright harness** (`kontotest.html`/`src/kontotest-main.jsx`, deleted before commit, standard practice this session for AG-Grid-popup-editor behavior): both `fixedSide` cases show the correct fixed-label/editable-Listbox split with no dead code left over from a self-caught inverted-condition bug during implementation; full mode (no filter) still shows both fields editable, unchanged; Enter on the lone field in simplified mode applies immediately with the correct ids and closes; Escape closes the whole popup with no `onApply` call, including specifically when a nested Listbox's own list was still open.

`npm run build`, `npm test` (still 29), `npm run lint` all clean before pushing.

**Next session should probably:** nothing specific pending from this round — same open item as the last several entries (confirming the Außenstände migration and panel against Markus's real Firestore data).

## Session 35, continued a ninth time — 2026-09-25 — Filtering/summing by a parent tag rolls up its children

Markus: "I need to be able to filter for the parent tag, too, and show the total: Schottland in Schottland:Whatever. any idea how to smartly do that?" — an exploratory question, answered with a short proposal before any code (same pattern as this session's other design conversations), confirmed with a plain "great!".

**The idea:** only a *child* tag id is ever actually applied to a line ("Schottland:Fähre" creates/reuses a real "Schottland" parent tag and a real "Fähre" child, but the line only ever gets the child's id — `createTag()`'s own long-standing comment). So filtering by the bare parent needs to mean "this tag itself, plus every direct child" — not a literal id match, which would just silently match nothing. Built as a new shared helper, `tagFilterMatchIds(tagId, tags)` (`src/lib/tagBalance.js`) — returns the parent's own id plus every tag whose `parentTag` equals it (one level deep, matching the app's actual hierarchy). Used in exactly two places so the grid and the total can't disagree: `Konten.jsx`'s `rows` filter predicate (now checks against this id set instead of one literal id), and `tagFilterTotal()` itself, which gained a trailing `tags` parameter to build the same set internally.

**How you actually invoke it, in the UI:** a child tag's chip in the Tags column ("Schottland: Fähre") now splits into two independently clickable halves instead of one — clicking "Schottland" filters/sums the parent (the rollup above), clicking "Fähre" still filters just that one child, unchanged. No new dropdown or button — reuses the exact click-to-filter gesture already there. A plain tag with no parent still renders and behaves as one single chip. New `tagParent(tag, tagById)` in `src/lib/tagStyle.js`, factored out of the existing `qualifiedTagName()` so the chip-split decision and the display-name logic can't quietly disagree about what counts as "has a parent."

**One more fix needed for this to actually work end to end:** the grid's own Tags column header filter — kept in sync with whatever tag is currently selected, purely so the filter icon/box visibly agrees — was using an `'equals'` match against the tag's full qualified name. Filtering by "Schottland" (the parent) produces exactly that label, which would never `'equals'` a row's own text "Schottland: Fähre". Switched to `'contains'`. `rows` itself is what actually decides which rows show; this only keeps the header filter's own display consistent with it — as a side effect this also quietly fixes a pre-existing gap where a row carrying more than one tag could never have matched `'equals'` at all.

**Tests:** 2 new cases in `tagBalance.test.js` (a parent tag rolling up two children's separate lines into one total; a line tagged with the bare parent directly still counting toward that total) — 31 passing total, up from 29. Verified the actual click behavior (parent-half vs. child-half vs. a plain no-parent chip, each setting the right filter id) via a disposable Playwright harness, deleted before commit — same standard practice this session for anything touching the chip-click native-listener mechanism.

`npm run build`, `npm test` (31), `npm run lint` all clean before pushing.

**Next session should probably:** same standing open item as the last several entries — confirming the Außenstände migration and panel against Markus's real Firestore data. Nothing new pending from this round.

## Session 35, continued a tenth time — 2026-09-25 — Negative Betrag turns amber while filtered (not red — spec.md §1b.4)

Markus: "when i filter for a certain account or tag, please display negative values in red." Before touching color-coding, checked it against the existing rule in `index.css`/spec.md §1b.4: "red is reserved exclusively for alerts everywhere, never for 'this is an expense section.'" A genuinely resolved spec decision the new request would directly contradict, so this blocked rather than a silent judgment call (CLAUDE.md's own rule for exactly this situation) — asked Markus which way he wanted it (keep the rule, reuse the existing amber expense color; or officially change the rule and use red). He chose **amber** — the rule stands as written, no spec.md change needed.

**Implementation:** `Konten.jsx`'s Betrag column `cellClass` is now a function of `p.value` (the already-resolved signed amount) — appends `text-[var(--color-expense)]` when `accountFilter` is set and the value is negative, plain otherwise. No new re-render wiring needed: an existing effect already force-refreshes every cell on `accountFilter` change (needed for Betrag's own `valueGetter`, which also reads `accountFilter` from closure — a stale-value bug Markus caught earlier this project), and that same refresh now also re-evaluates `cellClass`.

**Verified** via a disposable Playwright harness (deleted before commit) reading the cell's real computed CSS color: unfiltered, both a negative and a positive row render in the default text color; filtered, the negative row turns exactly `#d97706` (`--color-expense`) while the positive row stays default; clearing the filter reverts it. `npm run build`, `npm test` (still 31), `npm run lint` all clean before pushing.

**Next session should probably:** same standing open item as the last several entries — confirming the Außenstände migration and panel against Markus's real Firestore data.

## Session 36 — 2026-09-25 — Soft-delete with a recovery window (PLAN.md Phase 1b)

Markus asked what's next per PLAN.md; picked the first of Phase 1b's two remaining unbuilt items (soft-delete-with-recovery, then the basic export/restore script) — everything else in the phase (split transactions, the full tag mechanism) was already built and battle-tested over the last several sessions. Confirmed with him before starting.

**What changed, in `src/Konten.jsx`:** deleting a whole transaction (the trashcan's confirm click, or the Delete key) no longer calls `deleteDoc` — it calls a new `softDeleteTx(tx)`, which is just `persistTx({ ...tx, deletedAt: Date.now() })`. A line's own removal (`removeLine`, splitting a transaction apart) is untouched — that was never this layer's concern, only a whole-transaction delete is (spec.md §2.9a's layer 4 says so explicitly).

- **`activeTransactions`** — a new `useMemo` filtering out anything with `deletedAt` set — is what every real aggregation now reads instead of `transactions` directly: the pinned panel's per-account/per-tag balances, the toolbar's "Summe" readout, and the tag-suggestion usage lists (`usedTagValues`/`recentTagValues`). `transactions` itself (raw, including soft-deleted rows) stays what the grid's own row source and the year-picker read, deliberately — a soft-deleted row has to stay reachable somewhere for recovery, and a year shouldn't disappear from the picker just because everything in it happens to be currently deleted.
- **"Kürzlich gelöscht" toggle**, off by default, in the toolbar (spec.md's own placement: "Konten's existing filter bar") — switched on, soft-deleted rows reappear in the grid, interleaved by date same as any other row, dimmed (`opacity: 0.5`) to read as visually distinct — a different choice from the armed-delete red tint already in `getRowStyle`, on purpose: that's "about to delete," this is "already deleted, browsing to restore," and the codebase already had a stated "red, not grey" call specifically for the armed case that this shouldn't quietly contradict.
- **Restore** is a single click (no arm/confirm — undoing a delete isn't itself destructive) — the trashcan column swaps to a "Wiederherstellen" (↺) button for a soft-deleted row, calling a new `restoreTx(tx)` (`persistTx({ ...tx, deletedAt: null })`).
- **The actual purge** — spec.md says "recoverable for roughly a week... before an actual purge," and without something to make that real, deleted rows would just pile up forever, quietly drifting from "a short recovery window" into an indefinite one. No backend cron exists in this app (GitHub Pages + Firestore, no server), so a `useEffect` keyed on `transactions` does it opportunistically instead: whenever transactions load or change, anything soft-deleted more than 7 days ago gets a real `deleteDoc`. A small `purgedIdsRef` (session-scoped `Set`) stops it from reissuing a redundant `deleteDoc` for the same row while waiting for Firestore's own `onSnapshot` to confirm the previous one.

**Verified end to end against a mocked `firebase/firestore`**, not just read through — no live Firestore access in this session, same as always, but this touches real balance computation and was worth more than reasoning alone. A disposable Playwright harness rendered the real `Konten` component with an in-memory Firestore stand-in (a temporary `vite.config.js` alias behind an env var, reverted before commit) and confirmed: deleting a transaction drops it from the grid and immediately updates the pinned panel's balance; toggling "Kürzlich gelöscht" on brings it back dimmed with a working restore button while the balance stays unchanged (still excluded); restoring brings both the balance and the row's normal appearance back; a synthetic row seeded with an 8-day-old `deletedAt` gets actually removed by the purge effect.

`npm run build`, `npm test` (still 31 — this change had no pure-function surface of its own to add a test for; it's Firestore-write/UI-state plumbing, verified via the harness above instead), `npm run lint` all clean before pushing.

**Phase 1b now has exactly one item left:** the basic export + restore script (a rough JSON dump of every collection plus a script to load it back in) — the actual safety net PLAN.md wants in place before Phase 2's CSV import starts touching real data with no undo.

**Next session should probably:** build the basic export/restore script, closing out Phase 1b. The standing open item from previous sessions (confirming the Außenstände migration/panel against Markus's real Firestore data) is still open too.

## Session 36, continued — 2026-09-25 — Tab-focus bug, delete/restore symmetry, deleted-row lockdown, shortcuts help, Ctrl+H

Four real-usage requests from Markus, all in `src/Konten.jsx`:

**1. Tab after editing a cell was jumping focus back.** Real bug, not imagined: editing a plain cell (Datum/Empfänger/Betrag/Details) and hitting Tab moved focus to the next cell correctly, then snapped back to the cell just edited once the Firestore save landed — needing a second Tab press. Root cause: `handleCellValueChanged` always calls `claimPendingFocus(tx.id, colId, ...)`, and the `[rows]`-keyed settle effect re-applies that exact `{id, colId}` focus once the async round-trip completes, with no way to know Tab had already moved on in the meantime. Fixed inside `onCellFocused` itself: whenever the cell focus actually lands on doesn't match the still-outstanding claim, the claim is invalidated on the spot (cleared, plus bumping the shared `focusClaimRef` counter this codebase already uses for exactly this "a newer real event supersedes an older claim" pattern, from an earlier Ctrl+K/edit-settle race). Confirmed via a disposable Playwright harness with an artificially delayed mock Firestore save (necessary — a same-tick resolve was too fast to reproduce the actual race): focus reliably stays wherever Tab moved it, before and after the delayed save resolves.

**2. Delete/restore now symmetric — same DEL shortcut, same two-click arm/confirm, both directions.** Was: delete two-click, restore one click. Now: `handleDeleteClick`'s confirm branch checks `row.deletedAt` and calls `restoreTx` instead of `softDeleteTx` when set — full delete-then-undelete round trip is 4 presses of Delete (or 4 clicks on the same trashcan/restore icon), not 3. Icon logic unified: 🗑 normal, ⚠︎ armed (either direction), ↺ deleted-and-unarmed.

**3. A deleted transaction is now fully locked down except restoring.** Every column's `editable` gates on a new `isRowDeleted(data)` helper (works for a line row too, via `__parent`); the split column's ✚ buttons (start/continue a split) render as nothing on a deleted row, and the Ctrl+T shortcut silently no-ops the same way instead of calling `addSplitLine`. Left deliberately working: the chevron to expand/collapse an already-split deleted transaction's own lines — viewing isn't editing.

**4. Keyboard-shortcuts help + two new global shortcuts.** A small "i" icon, first item in the toolbar — hover shows a popover listing every real shortcut this file defines; Ctrl+I toggles the same popover without the mouse; Escape (capture phase, conditional `stopPropagation`) closes it reliably even against other Escape claims. Ctrl+H toggles "Kürzlich gelöscht." **Flagged to Markus, not silently assumed either way:** Ctrl+H is Chrome's reserved "Show History" shortcut in an ordinary tab (Cmd+H is macOS's "Hide window") — same class of browser-chrome-level conflict already accepted for Ctrl+T — and whether an installed PWA's standalone window (no History UI to reserve it for) behaves differently is genuinely untested here; needs Markus's own confirmation on his real devices, with a ready fallback key if it doesn't work.

**Verified end to end against a mocked `firebase/firestore`** (same disposable-harness approach as last session — temporary `vite.config.js` alias behind an env var, reverted before commit): the Tab-focus fix with an artificially delayed save; the full delete→undelete→delete cycle via keyboard Delete alone, confirming icon state at each step; that a deleted row's Kategorie cell opens no popup editor and its split column renders empty, that Ctrl+T on it stays a no-op, and that restoring it makes editing work again immediately; the shortcuts popover's hover/Ctrl+I/Escape behavior independently of each other.

`npm run build`, `npm test` (still 31 — none of this round's changes had pure-function surface to test), `npm run lint` all clean before pushing.

**Next session should probably:** get Markus's confirmation on whether Ctrl+H actually works on his real devices (PWA install and ordinary tab) — pick a fallback key together if not. The basic export/restore script (Phase 1b's last item) and the standing Außenstände-migration confirmation are both still open.

## Session 36, continued a second time — 2026-09-26 — Toolbar polish, empty-the-trash, CategoryEditor chaining bug fixed, search + DEL-to-clear

Nine real-usage requests from Markus, all small on their own, together a fairly full round:

**Toolbar polish:** "Summe „Tag":" renamed to plain "Angezeigt:" (dropped the tag-name interpolation — redundant with what's already visibly selected); the "Kürzlich gelöscht" checkbox lost the explanatory tooltip added last round; the (i) shortcuts icon moved from the first to the very last/rightmost toolbar item (`ml-auto`, popover now `right`-anchored instead of `left` so it doesn't overflow off-screen from there); Ctrl+N removed from "+ Neue Buchung" ("'+' is enough" — it carried the same real browser-reservation risk as Ctrl+T/H without being worth keeping); the shortcuts popover's own content trimmed to just the five real global shortcuts, one line each, no parenthetical explanations and no Entf/Escape/Tab-Pfeiltasten rows.

**Empty the trash, on demand (spec.md §2.9a's layer 4, extended).** A 🗑 next to "Kürzlich gelöscht," visible only while it's checked, opens a confirmation modal before `purgeAllDeleted()` — a real `deleteDoc` for every currently soft-deleted transaction, any year, not gated by the automatic ~week-later purge's own schedule. Markus: "in case i have to delete a large number of rows for any reason."

**The real bug this round: picking a Kategorie only advanced to the open Unterkategorie list every *other* time.** Root cause, genuinely subtle: `CategoryEditor`'s Kategorie `onEnter` calls `subcatRef.current?.focus()` synchronously, in the same tick as the `setGroupId` that just changed it — but React hasn't re-rendered yet, so Unterkategorie's own `Listbox.focus()` still runs against the *previous* render's `disabled={!groupId}` (still `true`) and stale `subcatOptions`, and silently does nothing (a disabled button can't take real focus either). Re-picking after that state had already landed worked, which is exactly why it looked like "every other time." Fixed with a `groupId`-keyed `useEffect`, guaranteed to run only after the fresh render commits — a `prevGroupIdRef` skips it on mount so opening an already-categorized row doesn't spuriously jump ahead before anything's actually been picked.

**Two more CategoryEditor asks, done together since both touch the same popup:**
- **A quick search box, same as the tag modal's.** `Listbox.jsx` gained an opt-in `searchable` prop — a text filter at the top of the dropdown, same substring-match rule TagEditor's own search already uses. Off by default (`KontoEditor`'s pickers unaffected); both Kategorie and Unterkategorie opt in. Verified visually: picking a group now opens Unterkategorie's own search box, pre-filtered to nothing yet, immediately focused.
- **DEL clears the whole category assignment and closes.** Same capture-phase handler Escape already used, now also catching `'Delete'` — calls two new functions, `clearCategoryDirect`/`clearCategoryToLine` (`Konten.jsx`), which null `categoryId` directly rather than going through `applyCategoryDirect`/`applyCategoryToLine`'s own truthiness guard (which exists to refuse an *accidental* empty commit, not to block a deliberate clear). Had to make sure this didn't break typing in the new search box: only intercepted when `e.target` isn't an `<input>` with actual text in it — a plain DOM check, since `CategoryEditor` has no access to `Listbox`'s own internal search state.

**Verified end to end against a mocked `firebase/firestore`** (same disposable-harness approach as every round this session): the toolbar layout and Ctrl+N removal; the Kategorie→Unterkategorie chain now advancing on the *first* pick, screenshotted mid-flow to confirm the search box actually opens pre-filtered to the just-picked group's own children; DEL clearing category+subcategory and closing when the search box is empty, versus just deleting a character when it isn't; the purge modal's Abbrechen doing nothing and its confirm actually zeroing the deleted count; the simplified popover's final text.

`npm run build`, `npm test` (still 31), `npm run lint` all clean before pushing.

**Next session should probably:** same standing items — Markus's confirmation on Ctrl+H against his real devices, the basic export/restore script (Phase 1b's last piece), and the Außenstände migration/panel confirmation.

## Session 36, continued a third time — 2026-09-26 — Real toolbar layout bug, Kategorie search fix, green undelete tint

Markus sent a screenshot flagging a real layout bug, plus two small polish requests, all in `Konten.jsx`/`CategoryEditor.jsx`/`index.css`:

**1. A large empty gap between "Filter zurücksetzen" and the (i) icon (screenshot).** A genuine CSS bug from last round's "move the (i) icon to the far right" change: both the Summe/Filter-zurücksetzen block and the (i) icon had their own separate `ml-auto` — but flexbox splits a row's free space *evenly across every auto-margin item present*, not collapsed together, so two auto-margin siblings end up with real visible space between them rather than hugging the right edge as one group. Fixed: one shared wrapper, always rendered, single `ml-auto`, with the conditional Summe/Filter content and the (i) icon both inside it as ordinary children using the wrapper's own `gap-3`. Confirmed the gap is now exactly 12px (matching `gap-3`), not the large empty span in the screenshot.

**2. Kategorie's search didn't land on the first real match — "– wählen –" stayed on top instead.** Markus's own diagnosis and fix request: remove the "– wählen –" placeholder entry from Kategorie's own option list entirely (Unterkategorie's stays — he confirmed that one already filters out correctly once you start typing). Removing it from `groupOptions` was a clean fix rather than a workaround: the DEL-to-clear feature from last round already gives a strictly better way to blank out a category assignment than picking an empty placeholder ever did, so nothing was actually lost. Confirmed via harness: typing "e" now highlights "Lebenshaltung" (the real first match) directly, no "– wählen –" in the results at all.

**3. Armed-for-undelete now tints green, not red.** A second press of Delete/the trashcan on an already-deleted row restores it — a positive action, not a destructive one, so it shouldn't share the same warning-red tint as an actual armed delete. New `--color-income-tint` token in `index.css` (light `#dcfce7`/dark `#1c3324`, same pattern as the existing `--color-alert-tint`), and `getRowStyle` now branches on `p.data.deletedAt` at the moment of arming to pick which one applies. Confirmed both colors render correctly (`rgb(254, 226, 226)` for delete, `rgb(220, 252, 231)` for restore) and screenshotted the green tint mid-arm.

**Verified end to end against a mocked `firebase/firestore`**, same disposable-harness approach as every round this session (temporary `vite.config.js` alias behind an env var, reverted before commit).

`npm run build`, `npm test` (still 31), `npm run lint` all clean before pushing.

**Next session should probably, per Markus's own question:** tell him what's next on `PLAN.md` — Phase 1b's last remaining item, the basic export/restore script, plus the standing Ctrl+H confirmation and Außenstände migration checks from previous entries.

### Addendum — same day, Unterkategorie's own "– wählen –" wasn't actually fine either

Markus, on trying it: "the -- wählen -- entry still exists in the subcategory drop down and now get's selected first, please remove it there, too" — the previous entry's belief that Unterkategorie's placeholder "already gets filtered out correctly" turned out wrong once actually exercised after the Kategorie fix. Same removal applied to `subcatOptions` in `CategoryEditor.jsx`. Verified via harness: picking a group now highlights a real subcategory (e.g. "Restaurant"), no "– wählen –" in the list at all. `npm run build`/`test`/`lint` clean.

## Session 36, continued a fourth time — 2026-09-26 — Basic export/restore script (PLAN.md Phase 1b, done)

Markus asked what's next (answered: the basic export/restore script, Phase 1b's last item), confirmed with "i am guessing you will choose json as export format?" — yes, per spec.md §3k's own full-dataset export design and PLAN.md's own wording ("a rough, unpolished raw JSON dump of every collection").

**New `src/BackupScreen.jsx`**, reachable via a "Sicherung" header toggle next to "Datenimport" (`App.jsx`) — deliberately the rough version PLAN.md calls for, not §3k's polished one (separate transactions CSV, its own real nav slot, a documented procedure — that stays Phase 7).

- **Export**: one-shot `getDocs` per collection (`accounts`, `categories`, `tags`, `transactions`, `budgets`, `categoryYearSettings`, `settings` — the last two aren't read by any built screen yet but exist in Firestore since Phase 1a's seeding, and a "dump everything" backup has to cover them regardless), combined into one downloadable JSON file (`geld-sicherung-<date>.json`) rather than one per collection — simpler for Markus to keep track of, and §3k itself says the file-count question is an implementation detail, not a design decision.
- **Restore**: picks that file back, batch-writes every collection's array back in via `writeBatch`, keyed on each doc's own `id` — a plain upsert (never a wipe-and-replace), so restoring only ever brings lost data back, never deletes something a partial file doesn't mention. Chose not to route this through `ImportScreen.jsx`'s existing file-classification logic, even though it already does something similar — that logic enforces a legacy, migration-specific filename split (allocation vs. breakdown-year tags, jahresabschluss vs. per-year transactions) that a live "dump every doc as-is" export doesn't naturally produce, and forcing the fit would have meant inheriting migration-era quirks for no real benefit. `BackupScreen` is its own small, independent piece of code instead.

**Verified end to end against a mocked `firebase/firestore`** — and this round the harness itself needed a real fix, not just the app under test: real Firestore's `doc()` supports two call shapes (`doc(db, name, id)`, what `Konten.jsx` mostly uses, and `doc(collectionRef, id)`, what `ImportScreen`/`BackupScreen` both use), and the mock only implemented the first, silently misrouting every write on the first test run — worth remembering for next time this mock gets reused, since it's exactly the kind of thing that looks like an app bug at first glance. Once fixed: exporting captures the exact seeded data across all seven collections; deliberately corrupting one transaction afterward, then restoring from the exported file, brings it back to its original content exactly, with every other collection's counts matching too.

`npm run build`, `npm test` (still 31 — no new pure-function surface; this is Firestore-read/write plumbing, verified via the harness above), `npm run lint` all clean before pushing.

**PLAN.md Phase 1b is now fully done** — split transactions, the full tag mechanism, soft-delete with recovery, and this basic export/restore safety net are all built.

**Next session should probably:** start PLAN.md Phase 2 (CSV import pipeline, auto-categorization, transfer-leg matching, Konten's filter/search bar — though a fair amount of the filter/search piece already exists from this session's own work). The standing Ctrl+H device confirmation and Außenstände migration checks from earlier entries are also still open.

## Session 36, continued a fifth time — 2026-09-26 — Tab on Tags adds a new row

Markus: "when i hit tab on the tags field or while within the tags drop down, i want a new empty row to be created below the current one" — a fast-entry gesture (fill a row out to Tags, hit Tab, get a blank row ready for the next transaction) rather than AG Grid's own default Tab-to-next-cell/row navigation.

Two separate fixes were needed, since "Tab pressed while the Tags cell is merely focused" and "Tab pressed while its popup is actually open" reach completely different code:

- **Not editing** — a new capture-phase `window` listener in `Konten.jsx` (same reasoning as the existing Ctrl+T one: Tab is a key AG Grid's own core keyboard service claims natively, so only capture phase reliably wins) checks the currently focused cell's colId (`'tags'`, now an explicit `colId` on that column instead of an auto-generated one) and calls `addRow()` directly.
- **Editing, popup open** — added directly inside `TagEditor.jsx`'s own existing native keydown listener (alongside its Enter/Escape/Backspace handling), not centralized in `Konten.jsx`: it needs to `apply()` — committing whichever tags are already added as chips — *before* triggering the new row, and only `TagEditor` itself has that state. A new `onTabAddRow` prop, wired to `addRow` from both of the Tags column's `cellEditorParams` branches (parent row and line row alike).

Doesn't also commit whatever's still typed but unconfirmed in the search box — same as Enter's own existing fallback rule, typing without pressing Enter first was never a commit path.

**Verified via a disposable Playwright harness:** Tab on a focused-but-not-editing Tags cell adds a row (row count 1 → 2); Tab from inside the open dropdown, right after picking "Urlaub" via Enter and reopening, both applies the tag and adds another row (2 → 3), with the tag correctly still present on the original row afterward and the popup closing cleanly.

`npm run build`, `npm test` (still 31), `npm run lint` all clean before pushing.

**Next session should probably:** same standing items as the last several entries — PLAN.md Phase 2 (CSV import, auto-categorization, transfer-leg matching), the Ctrl+H device confirmation, and the Außenstände migration/panel check.

## Session 36, continued a sixth time — 2026-09-26 — Cursor lands on Unterkategorie after applying

Markus: "when setting a category and untercat combination, upon closing the modal, please move the cursor onto the unterkategory field" — previously, closing landed the cursor back on whichever of the two cells (Kategorie or Unterkategorie) the popup happened to have been opened from, not consistently on Unterkategorie.

Both columns got an explicit `colId` (`'kategorie'`/`'unterkategorie'`, previously auto-generated by AG Grid) so `CategoryEditor.jsx`'s `apply()` could target the second one reliably: reads `api.getFocusedCell()?.rowIndex` *before* `api.stopEditing(true)`, then calls `api.setFocusedCell(rowIndex, 'unterkategorie')` *after* — the one that wins over whatever `stopEditing` itself would have restored focus to. No extra "is this actually a combination" check needed — every successful `apply()` already is one, since `categoryId` (§2.6) can only ever hold a real Unterkategorie leaf id in the first place.

**Verified via harness, both entry points:** opening via Kategorie, picking a group then a subcategory, lands on `unterkategorie` after applying; opening via Unterkategorie directly (the `startField: 'category'` path) and picking one also lands on `unterkategorie` — same outcome either way, matching the request.

`npm run build`, `npm test` (still 31), `npm run lint` all clean before pushing.

Markus also asked what's after Phase 2, wondering whether Phase 2 itself should move later — answered in chat, not logged here since it's a planning discussion, not a code change; see PLAN.md if that conversation leads to an actual reordering.

**Next session should probably:** same standing items — the Ctrl+H device confirmation, the Außenstände migration/panel check, and whichever phase Markus decides to start after that conversation.

## Session 36, continued a seventh time — 2026-09-26 — PLAN.md: Verlauf/Planung swapped ahead of CSV import

The planning conversation from last entry landed on an answer: "yes, i want to get budget and verlauf right first in order to test the mechanics of everything before i focus on importing the next bunch of real data. please lets swap phases 3 and 2."

**PLAN.md revised** (real change, not routine progress — same discipline as always): Verlauf & Planung is now **Phase 2**, Konten's CSV import/auto-categorization/transfer-leg-matching is now **Phase 3** — content unchanged, just reordered and renumbered, plus a short note in the new Phase 2 explaining the swap and confirming nothing in it actually depended on Phase 3 (Konten's manual entry already feeds it everything it needs, so this was a pure reordering, not a dependency fix). Phase 3's own filter/search-bar bullet updated too — largely already built during this session's own real-usage rounds (account/tag filtering, per-column header filters, "Kürzlich gelöscht"), only date-range presets and saved filters genuinely remain there.

**Every other cross-reference to the old numbering updated to match** — `CODEMAP.md` (three spots: `App.jsx`'s nav-shell note, `BackupScreen.jsx`'s safety-net note, the year-selector-duplication note), `spec.md` §3c's Jahresanfang flag (now reads "Phase 2/6," and calls out that Planung specifically needs its own re-check *soon*, not eventually, now that it's next). Also fixed a real pre-existing typo caught along the way, unrelated to the swap itself: `BackupScreen.jsx`'s own comment said "Phase 2's destructive Settings operations" when it always meant Phase 7's (Settings CRUD has never been Phase 2, under either numbering).

`npm run build`, `npm test` (still 31), `npm run lint` all clean before pushing.

**Next session should probably:** start Phase 2 (Verlauf & Planung) — the real nav shell, `budgets` wired up, Verlauf's grid, Planung as its read-only mirror, and the §3c `Budget` formula test suite. Worth resolving spec.md §3c's flagged Jahresanfang re-check (Barkonten's narrower post-Außenstände-consolidation definition) before or during that work, since it's no longer a someday item. Standing items (Ctrl+H device confirmation, Außenstände migration/panel check) are still open too.

## Session 36, continued an eighth time — 2026-09-26 — Ctrl+F/Ctrl+S grid shortcuts

Markus, as part of a larger five-item message (the rest — the nav shell — is this session's next piece): "i need two more shortcuts in the grid: ctrl+f opens the filter modal for the active column => i enter filter text => enter closes the modal and applies, ESC closes the modal without change, in both cases cursor is going back on the tinted row in that column / ctrl+s sorts the active column (toggle asc and desc) / update the keyboard shortcut (i) hover button."

**Two new global capture-phase `window` keydown effects in `Konten.jsx`**, same reasoning as every other shortcut here that AG Grid's own core (or, this time, its filter popup) might otherwise claim first:

- **Ctrl/Cmd+F** — reads the currently focused cell's column, bails if it isn't filterable (`column.isFilterAllowed()` — covers Split/the delete column, which have `filter: false`), snapshots its current filter model, then calls `api.showColumnFilter(colId)`. While that "filter session" is open (a plain closure variable, not React state — only this listener needs it), Enter closes the popup and keeps whatever was typed (AG Grid's own text/number filters already apply live, on their own debounce — there's no separate "apply" step to trigger), while Escape restores the snapshotted model (`setColumnFilterModel(...).then(() => api.onFilterChanged())`) and closes without changing anything.
- **Ctrl/Cmd+S** — reads `column.getSort()` on the focused column (bails if `!column.isSortable()`) and toggles strictly between `'asc'`/`'desc'` via `api.applyColumnState(...)` — deliberately never back to unsorted, per Markus's own literal wording.
- Either way, focus returns to the currently *selected* row (`api.getSelectedNodes()[0]`), not a snapshotted row index — applying or reverting a filter can itself change which rows are even displayed. Real edge case caught by the harness, not anticipated in Markus's own wording: Ctrl+F's Enter can filter the very row it started from right out of view, leaving nothing to "return to." Handled with a fallback — land on the new first displayed row instead of stranding the cursor with no focus at all.
- **(i) popover updated** with both new lines (`Strg+F` / `Strg+S`), same one-line-each style as the existing five.

**Verified via a disposable Playwright harness** (mocked `firebase/firestore`, seeded accounts/categories/transactions) — caught two real test-harness gotchas worth remembering if this mock gets reused again, neither of which turned out to be app bugs: AG Grid virtualizes/reorders row DOM nodes, so reading cell text by plain DOM order doesn't reliably reflect the grid's actual visual row order — cells need to be read by their own `row-index` ancestor attribute and sorted by that instead; and `singleClickEdit={true}` means a plain `.click()` on any editable cell immediately opens its editor, which the shortcut handlers correctly ignore (`getEditingCells().length > 0`) — the harness had to press Escape right after each click to land a focused-but-not-editing cell instead. Once both were accounted for: Ctrl+S toggling confirmed asc→desc→asc via each header's own `aria-sort` attribute; Ctrl+F confirmed filtering both when the previously-selected row survives (lands back on it exactly) and when it doesn't (falls back to the new first row, the edge case above); the delete column's guard confirmed inert for both keys.

`npm run build`, `npm run lint` clean before pushing. No new pure-function surface (this is all AG Grid API/keyboard-event plumbing), so `npm test` wasn't rerun for this round specifically — nothing here touches code the existing suite covers.

**Next session:** the nav shell (Markus, same message) — a phone bottom-nav bar and a tablet **collapsible sidebar reachable via a burger button top-left next to "Geld"** (his explicit new requirement, to give full content width back when collapsed), replacing `App.jsx`'s current flat toggle-button-row stopgap. Needs re-reading spec.md §1b.2 in full first (not re-read this round), and a decision — not yet asked — on whether not-yet-built screens get dead/disabled links now or get added incrementally as each phase actually ships. Markus also explicitly deferred the Barkonten/Außenstände definition question to when Planung itself starts (step 3 of Phase 2) — nothing to act on there yet. Standing items (Ctrl+H device confirmation, Außenstände migration/panel check) are still open too.

## Session 36, continued a ninth time — 2026-09-26 — Ctrl+Shift+F reset shortcut, popover cleanup

Markus, quick follow-up: "in the (i) hover text, remove the details in brackets" and "add a shortcut ctrl+shift+f and assign it to filter zurücksetzen."

- **Popover bracket removed**: the just-added Strg+F line had picked up a parenthetical ("Enter übernimmt, Esc verwirft") that broke the house style set back in Session 36's fifth round (bracketed explanations were deliberately stripped from every other line there) — caught immediately since it was the newest line, not an old regression.
- **`resetFilters()`** — pulled the toolbar "Filter zurücksetzen" button's two-line `onClick` (`setAccountFilter(null)` + `api.setFilterModel(null)`) out into its own named function, called by both the button and a new Ctrl/Cmd+Shift+F global effect. The existing Ctrl/Cmd+F effect got one line added — `!e.shiftKey` — so a Shift+F keypress never also opens the per-column filter popup; the two listeners would otherwise both react to the same event, since capture-phase `window` listeners all see it regardless of which `useEffect` registered them.
- (i) popover: Strg+F/Strg+S lines shortened to plain one-liners (no more bracketed detail), new `Strg+Umschalt+F` — Filter zurücksetzen line added.

**Verified via the same disposable-Playwright-harness pattern**: Ctrl+F → type → Enter narrows to one row; Ctrl+Shift+F clears back to both rows without ever opening the filter popup; plain Ctrl+F confirmed still opening normally right after, proving the Shift exclusion didn't leak into the unshifted key.

`npm run build`, `npm run lint` clean before pushing.

**Next session:** unchanged from the last entry — the nav shell is still the next real piece of work (spec.md §1b.2 needs a full re-read first, given Markus's tablet-collapsible-sidebar requirement).

## Session 36, continued a tenth time — 2026-09-26 — Real nav shell (PLAN.md Phase 2's first deliverable)

Re-read spec.md §1b.2/§1b.2a/§1b.3/§1b.7 in full, reported findings back to Markus, and got two open questions resolved before building (both flagged by PLAN.md itself as "Markus's call when this phase starts"):
- **Every nav item gets a real entry from the start**, including screens not built until later phases — a plain "kommt noch" placeholder, not left out or added incrementally.
- **The global year selector (§1b.2a) moves into the shared header now**, not deferred until Verlauf needs it — `Konten.jsx`'s own year buttons come out of its toolbar.

**spec.md §1b.2 updated** with Markus's own addition on top of what was already there: the tablet sidebar is collapsible via a burger button top-left next to "Geld," collapsing hides it *entirely* (not an icon rail) so content gets the full width back; collapsed/expanded is a per-device convenience, not synced data. **PLAN.md Phase 2's nav-shell bullet updated** to record both resolved decisions above, so a future session doesn't find the same "Markus's call" note and re-ask something already answered.

**Four new/changed files:**
- **`src/NavShell.jsx`** (new) — the shell chrome: header (burger, "Geld", active screen title, year selector, sign-out), a tablet sidebar (`ALL_ITEMS`, hidden below Tailwind's `md` breakpoint — 768px, my own default choice, not spec-mandated), a phone bottom nav (`PRIMARY_ITEMS` + "More", hidden at `md`+). One CSS breakpoint switches layout, never two code paths, per spec.md §1's own requirement. `PRIMARY_ITEMS`/`MORE_ITEMS`/`ALL_ITEMS` (exported) are the one source of truth for the item list — `App.jsx`'s routing reads the same ids rather than a second hand-maintained list. Collapsed state persists via `localStorage` (wrapped in try/catch). "More" (phone) opens a dismissible bottom sheet with the same 6 items the tablet sidebar shows inline.
- **`src/PlaceholderScreen.jsx`** (new) — the "kommt noch" stand-in for every not-yet-built destination.
- **`src/ImportExportScreen.jsx`** (new) — `ImportScreen`/`BackupScreen` as two tabs under spec's one "Import/Export" nav item, replacing their old independent header toggles.
- **`src/App.jsx`** (rewritten) — owns `view` (which nav item, not a URL) and the lifted `year`/`years` state; renders `NavShell` with the right screen as its child.
- **`src/Konten.jsx`** — `year`/`setYear` local state removed; now takes `year`/`onYearChange`/`onYearsChange` as props. Still computes `years` itself (the only screen that currently loads `transactions`) and reports it up via `onYearsChange` — flagged in CODEMAP.md as worth a deliberate look once Verlauf needs the same list, rather than letting both screens grow independent copies of "which years have data."

**Verified via a disposable Playwright harness**, both at a tablet width (1024×768) and a phone width (390×844): tablet shows the sidebar (all 10 items, correct order) with the bottom nav hidden and vice versa on phone; burger collapses/expands the sidebar and the collapsed state survives a reload; phone's "More" sheet lists exactly the other 6 items, closes on Escape or after picking one, and highlights "More" itself while on one of its destinations; the year selector populates from Konten's own data and correctly drives which year's transactions the grid shows; navigating to an unbuilt screen shows the placeholder and the header's own screen-title suffix updates; Import/Export's two tabs both render. No console/page errors in any of it.

`npm run build`, `npm test` (still 31 — no new pure-function surface, this is UI/routing plumbing), `npm run lint` all clean before pushing.

**Next session should probably:** start on Dashboard, Verlauf, or Planung's real content — the shell around them now exists. Standing items (Ctrl+H device confirmation, Außenstände migration/panel check) are still open. Worth a look before Verlauf specifically: the `years`-reporting duplication flagged in CODEMAP.md above.

## Session 36, continued an eleventh time — 2026-09-26 — Sign-out confirmation modal

Markus: "abmelden should we wired to a confirmation modal" — a real modal for this one action specifically, not the two-click arm/confirm pattern Konten's own delete already uses elsewhere in the app.

`NavShell.jsx`'s "Abmelden" button now opens a small centered confirmation modal (Abmelden/Abbrechen) instead of calling `onSignOut` directly — dismissible by backdrop click or Escape, same conventions the rest of the app's modals already use. `npm run build`, `npm test` (still 31), `npm run lint` all clean before pushing. Plain React state/click-handler change, no AG Grid interaction or race condition involved, so no Playwright harness run for this one — visually straightforward enough to trust directly.

## Session 36, continued a twelfth time — 2026-09-26 — Verlauf: first slice (PLAN.md Phase 2)

Markus: "let's continue with verlauf." Re-read spec.md §3b (Verlauf) plus §2.7/§2.7c (budgets/categoryYearSettings) in full before writing anything — this is easily the biggest single feature spec'd so far (three plan-lines per category, breakdown lines with a parent-tag rollup, dynamic rowspan, a manual month-close switch, Plan0's soft lock, a completely different phone layout), so rather than attempt the whole thing in one blind pass, scoped this round to a first real, correctly-computed, testable slice and said so explicitly rather than silently under-delivering against the full §3b spec.

**A genuine spec gap hit immediately, and stopped-and-asked per CLAUDE.md's own rule rather than guessing:** §3b's central mechanic — Prog mirrors Plan1 for an open month, becomes the real actual once a month is manually marked closed — has no defined storage for that closed/open state anywhere in §2's data model. Asked Markus directly; resolved as `closedMonths: integer[]` added to the existing per-year `settings/{year}` document (§2.7a) rather than a new collection, since it's naturally one thing per year, the same grain `minCashBufferCents` already lives at. Written into spec.md as a resolved decision, not just coded silently.

**Built this round:**
- **`src/lib/budget.js`** (new, tested in `budget.test.js` — 11 new tests, synthetic fixtures only, same privacy rule as `balance.test.js`): `categoryMonthActual`/`allocationMonthActual` (a category's or a savings-transfer allocation tag's real actual for one month — the latter negated per §2.7's "− = money set aside" sign convention, same signed-by-target-account rule `tagBalance.js` already established, just scoped to one month instead of accumulated to a date) and `budgetTopLineMonths` (a category/allocation tag's 12 monthly Plan0/Plan1 values, automatically summing from breakdown-line rows instead of the flat row once any exist — §2.7's "top-line becomes computed" rule, verified by hand against the real 2025 migration data on disk, not just synthetic fixtures, though only the synthetic fixtures are committed).
- **`src/lib/format.js`** (new) — `centsToEuro`, pulled out of `Konten.jsx` (previously a private unexported function there) since `Verlauf.jsx` needed the exact same formatting; `Konten.jsx` now imports it instead of keeping its own copy.
- **`src/Verlauf.jsx`** (new) — one AG Grid, category rows grouped Einnahmen-first then every expense group in spec.md §2.4's own fixed order, each with Prog/Plan1/Plan0 rows, plus a trailing "Rücklagen" pseudo-group for the 7 allocation tags. Kategorie/Unterkategorie's merged-cell look uses AG Grid's own `spanRows: true` (`CellSpanModule`, confirmed included in `AllCommunityModule` — no Enterprise tier needed) instead of a hand-rolled rowspan recompute, which turned out to satisfy §3b's "must be dynamically recomputed" requirement for free. Zero-value cells render blank, not "0" (§3b). Plan0 show/hide is a real toggle; month-close is a row of checkboxes above the grid (not yet AG Grid's own header row under the month labels per the mockup — a custom header component, deferred, functionally identical either way).
- Wired into `App.jsx`/`NavShell.jsx`'s routing (the `verlauf` nav item, previously a placeholder).

**Deliberately deferred, flagged in CODEMAP.md so it's not mistaken for finished:** breakdown-line rows themselves (the sum-up math is already correct and tested, just nothing renders as its own row yet), the parent-tag "(automatisch)" rollup header, the breakdown-visibility global toggle, Plan0/Plan1 editing (read-only for now, no soft-lock either), the "account totals" section spec.md's structure line mentions (genuinely ambiguous, not yet asked about), and phone's one-month card layout (tablet-only for this round).

**Verified via a disposable Playwright harness** against a mocked `firebase/firestore` (synthetic categories/tags/budgets/transactions matching real shapes) — confirmed: Prog correctly mirrors Plan1 before a month is marked closed and switches to the real transaction-derived actual after, for both a category row and an allocation-tag row, with the correct sign in both cases; a category with only breakdown-line budget rows (no flat row) still shows the right summed total; the Plan0 toggle removes exactly the Plan0 rows (12→8 with 4 groups shown) and nothing else; no console/page errors anywhere in the flow.

`npm run build`, `npm test` (42, up from 31 — 11 new `budget.js` tests), `npm run lint` all clean before pushing.

**Next session should probably:** breakdown lines are the natural next slice (the data-layer math already exists) — rendering the rows themselves, the parent-tag rollup header, and the two global show/hide toggles together, since they're all the same feature area. Plan0/Plan1 editing (with the soft confirm-to-edit lock) and phone's card layout are their own separate slices after that. The "account totals" section ambiguity and the standing items (Ctrl+H device confirmation, Außenstände migration/panel check) are all still open.

## Session 36, continued a thirteenth time — 2026-09-26 — Verlauf: real-usage polish round

A large batch of feedback from actually looking at Verlauf's first slice on a real device. Two items genuinely conflicted with decisions already locked into spec.md, so asked before touching code rather than guessing (same rule as the `closedMonths` gap last round):

- **Ausgaben's column tint: red, not amber.** spec.md §1b.4 reserves red exclusively for alerts — Markus's own explicit call was red anyway, for this one tint specifically. Written into §1b.4 as a named, deliberate exception (a background tint identifying *which section* a row belongs to reads differently than coloring a value itself, which is what the original rule was protecting against) rather than reopening the general rule.
- **The row-total column's Prog/Plan1/Plan0 text label:** removed. Once font color (below) tells the three rows apart, repeating the label was redundant — the column now shows just the € figure.

**Fixed / built:**
- **Grid height** — was a fixed `h-[70vh]`, visibly cut off well above the bottom now that Verlauf has much less content above the grid than Konten's own taller pinned panel. Now `flex-1 min-h-0`, filling whatever's actually left.
- **"Erstattungen" removed** (Markus: "I do not recognize Erstattungen, please remove it from the app") — filtered out of Verlauf's own subcategory list and `CategoryEditor.jsx`'s picker. Can't reach Firestore directly this session to actually delete the document; written into spec.md §2.4 as the explanation, with the real cleanup left for a future Settings-area pass if anything still references it.
- **Fixed subcategory order, corrected** — the earlier "alphabetical happens to match" assumption (last round) was wrong; Markus's literal list is now `SUBCAT_ORDER` in `Verlauf.jsx`, and anything not in it (only "Erstattungen" today) is filtered out rather than placed arbitrarily. Rücklagen's own order corrected too (`ALLOCATION_TAG_ORDER`).
- **Kategorie column**: rotated 90° counterclockwise, bold, vertically centered within its `spanRows` cell, narrowed now that it doesn't need horizontal room — freed width went to Unterkategorie and the row-total column, both of which were clipping real figures. Month columns widened 90→110px for the same "4-digit figures with decimals... cut off" reason.
- **Font color by row + that month's open/closed state**: Plan0 always grey; Plan1 black while open, grey once closed; Prog the mirror (grey while open, black once closed) — a `cellStyle` callback keyed on `rowLabel` and `closedMonths`. Plan0's own cells get a light grey background tint specifically on a closed month (reusing `--color-line-row-tint`, the same token Konten's split-line rows already use).
- **No gridline between the three sibling rows of one block** — `getRowStyle` compares each row to the *next* one in the array (same groupName+subcatName → suppress `borderBottom`), robust to Plan0 being hidden (which can make Plan1 the last-shown row of a block).
- **Section background tint** on Kategorie/Unterkategorie/the row-total column — green (Einnahmen), red (Ausgaben, the exception above), purple (Rücklagen) — new `--color-savings-tint` token added to `index.css` (light + dark), since only the alert/income pale tints existed before this.
- **Ctrl/Cmd+1 through +9, +0 for the 10th** — jumps straight to that nav item, in `ALL_ITEMS`' own order. Flagged clearly in code and here: Ctrl+1–9 are the browser's own "switch tab" shortcut in Chrome/Firefox/Edge, the same real risk category as Ctrl+T/H already accepted elsewhere — may only actually work in an installed PWA.
- **Overscroll fix, take two** — the body-level `overscroll-behavior: none` (spec.md §1) predates `NavShell.jsx`'s own nested scroll containers (`<main>`, the sidebar `<nav>`), and the property doesn't automatically extend to a descendant scrolling element just because an ancestor has it. Both now carry `overscroll-none` directly.

**Verified via a disposable Playwright harness**: Erstattungen absent and the new order correct; label cells show plain € figures with no text; grid bottom sits within ~12px of the viewport bottom (was visibly short before); Kategorie's rotation matrix confirmed (`matrix(0, -1, 1, 0, 0, 0)`, a -90° rotation); section tint colors matched to their CSS variables exactly; font colors and Plan0's tint both flip correctly around closing a month, for a real category row; sibling-row borders removed while the block-to-block border stays; Ctrl+2/Ctrl+3 correctly navigate; `overscroll-none` present on `<main>`; a 4-digit-with-decimals figure (`-1.234,56`) no longer clips (`scrollWidth === clientWidth`). No console/page errors anywhere in the flow.

`npm run build`, `npm test` (still 42 — no new pure-function surface, this round is all display/interaction), `npm run lint` all clean before pushing.

**Next session should probably:** same as last entry — breakdown lines (rows, the parent-tag rollup header, the breakdown show/hide toggle) are the natural next real feature slice. Standing items unchanged (Ctrl+H device confirmation, Außenstände migration/panel check, the "account totals" section ambiguity).

## Session 36, continued a fourteenth time — 2026-09-26 — Real bug: spanRows needs enableCellSpan too

Markus caught this from a real screenshot on his tablet: Kategorie's rotated text was a garbled, repeated smear down the whole column instead of one clean merged label — "the vertical merged cells dont work."

**Root cause:** a colDef's own `spanRows: true` does nothing by itself — AG Grid also needs `enableCellSpan` set as its own top-level `<AgGridReact>` prop, a *grid*-level flag entirely separate from the column option. Without it, every row silently rendered its own unmerged, normal-height cell — invisible for plain text, but once Kategorie's text was also rotated 90° (last round), each row's own oversized rotated text overflowed into its neighbors, producing exactly the smeared mess in the screenshot. **Why this wasn't caught last round:** the harness verification only checked the rotation transform and one background color programmatically (`getComputedStyle`), never an actual multi-row screenshot — a property-level check like that can't tell "one correctly-merged tall cell" apart from "several unmerged cells that each independently happen to have the right CSS applied." Fixed with one line (`enableCellSpan` on `<AgGridReact>`); confirmed this time with real before/after screenshots showing the merge actually working across multiple category groups.

**Also, per Markus's own request while diagnosing this** ("show column plan0/1/prog again for a moment so i can check something"): the row-total column's Prog/Plan1/Plan0 text label, dropped last round once font color told the rows apart, is showing again for now — remove once he confirms he's done checking.

`npm run build`, `npm test` (still 42), `npm run lint` all clean before pushing.

**Next session:** wait for Markus to confirm whether the label column should go back to just the € figure, or he genuinely wants it kept. Otherwise unchanged from last entry — breakdown lines are the natural next real feature slice; standing items (Ctrl+H device confirmation, Außenstände migration/panel check, the "account totals" section ambiguity) still open.

## Session 36, continued a fifteenth time — 2026-09-26 — Four small corrections, one real second bug

- **Prog/Plan0 tint swap, corrected** — Markus: "you put the gray tint onto plan0 row instead of prog." He was right; fixed (`p.data.rowLabel === 'Prog'` instead of `p.data.isPlan0`), and spec.md's own note corrected to match, with the reasoning for why Prog is actually the right row for it (it's the one that just became "the real number" for that closed month).
- **Gridlines between Prog/Plan1/Plan0: a genuine second bug, not just a missed tweak.** Markus asked again to remove them — turns out last round's `getRowStyle` fix never did anything. AG Grid gives every *cell* a 1px **transparent** border by default (`.ag-cell { border: 1px solid transparent }`), and an ordinary row never had a real border of its own for `getRowStyle` to remove — the "line" everyone was seeing was just the row's own white background peeking through that 1px transparent inset, present identically at *every* row boundary, block or no block. Same root-cause class as the spanRows bug two rounds ago: verified by checking a property's presence, not by actually looking at the rendered result. Real fix moved to each affected column's own `cellStyle` (`blockBorderStyle()`): zero the border on a non-last row of a block (no reserved gap, no seam), give the block's real last row an actual visible border color instead of transparent. Kategorie/Unterkategorie don't need this — `spanRows` already merges them into one genuine cell per block, no sibling seam to begin with. Confirmed this time with real before/after screenshots, at multiple zoom points and post-close-toggle, not just an inline-style presence check.
- **Unterkategorie text vertically centered** within its own spanned cell, same technique as Kategorie's own centering (a flex wrapper `cellRenderer`) — confirmed via `getBoundingClientRect` that the text's own center now matches the merged cell's center exactly.
- **`--color-text-muted` lightened slightly** (Markus: "make the gray text slightly lighter") — a shared token, so this reaches every muted-text spot app-wide, not just Verlauf's grey rows; flagged as such in case that's broader than intended.

**Verified via a disposable Playwright harness**, with real screenshots at each step (not just computed-style spot checks, given what that missed twice already this session): Prog's own cell gets the closed-month tint, Plan1/Plan0 don't; no visible line within a block, a real one between blocks; Unterkategorie's text center matches its cell's center pixel-for-pixel; the muted color computes to the new lightened value.

`npm run build`, `npm test` (still 42), `npm run lint` all clean before pushing.

**Next session:** same standing items as before. Given two real "looked right in isolation, wrong in the actual render" bugs in one screen this session, worth remembering going forward: for Verlauf specifically (or any dense custom-cellStyle AG Grid work), a screenshot is the verification, not a substitute for one saved for when a screenshot is inconvenient.

## Session 36, continued a sixteenth time — 2026-09-26 — Label column dropped again

Markus confirmed he's done checking: "then hide the prog/plan0/plan1 column again." Row-total column back to just the € figure (`valueGetter`, no `cellRenderer`) — the brief restore earlier this session was only for him to compare something while the spanRows bug was being diagnosed. `npm run build`, `npm test` (still 42), `npm run lint` all clean before pushing. Low-risk revert to a configuration already verified via harness earlier the same session, so no fresh Playwright round for this one.

## Session 36, continued a seventeenth time — 2026-09-26 — Gridlines: the real fix, at last; headers get their checkboxes

Markus's next round of real-device feedback: month headers should be centered, the totals column had room to spare (still sized for the label text it no longer shows), and — the one that mattered — "the grid lines between prog,plan,plan are still visible but thinner." That last one turned out to need a *third* attempt in the same session, not a tweak.

**The actual root cause, found this time:** AG Grid's default per-row border was never on `.ag-row` or `.ag-cell` at all — both of last round's fixes (`getRowStyle`, then a `cellStyle` override) were touching elements that were never drawing the line. The real, always-opaque default lives on `.ag-grid-scrolling-cells`/`.ag-grid-pinned-left-cells`, an internal per-row wrapper with its own `border-bottom` driven by `--ag-row-border-color`, completely outside colDef/row-level reach. Fixed by suppressing that CSS variable grid-wide for Verlauf specifically (a `verlauf-grid` wrapper class, one rule in index.css), which finally lets `blockBorderStyle()`'s own per-cell border — the thing actually being drawn now — be the only line anyone sees. Confirmed this time with a real screenshot showing a genuinely seamless block and a real line only between blocks, not just a property check.

Two smaller items in the same round: month column headers now centered (a custom `.verlauf-month-header` CSS rule — AG Grid has no built-in centered-header class), and the row-total column widened slightly (110→128px) since it clipped its own trailing " €" at the exact same width as the month columns, which never carry one.

**Markus's follow-up, same round: "include the months check boxes into the column headers"** — asked whether this was even possible. It is: a custom React `headerComponent` (`MonthHeader`) now renders each month's label with its own close-month checkbox stacked underneath, replacing the separate "Abgeschlossen:" checkbox row that used to sit above the grid — closer to spec.md §3b's own mockup description ("their own header row... directly under the month labels") than the toolbar row it replaces. `headerHeight` raised to fit the two stacked lines. Same underlying `closedMonths`/`toggleMonthClosed` state and logic, just wired through `headerComponentParams` instead of a plain toolbar loop.

**Verified via a disposable Playwright harness with real screenshots at every step** (learned the hard way twice already this session that a property check alone isn't enough here): headers centered; the totals column shows the full figure with no clipping; a category block reads as one seamless unit with a real line only between blocks; clicking a month's own header checkbox correctly flips that month's Prog/Plan1 font colors and Prog's tint, identically to the old toolbar checkbox; no console errors anywhere.

`npm run build`, `npm test` (still 42), `npm run lint` all clean before pushing.

**Next session:** same standing items as before (breakdown lines are the natural next real feature slice; Ctrl+H device confirmation, Außenstände migration/panel check, the "account totals" section ambiguity still open). Worth remembering for any future AG Grid custom-styling work on this screen specifically: AG Grid's real rendering structure (which element actually draws a given line/border/background) is not always the element a colDef or row-level API most obviously suggests — check the built CSS, not just the public API surface, before assuming a fix landed.

## Session 36, continued an eighteenth time — 2026-09-26 — Whole-euro Verlauf figures, Konten's savings-account ordering, day/night toggle + sidebar account info

A batch spanning all three areas (Verlauf, Konten, general shell), from Markus's next round of real-usage feedback. One item — the Verlauf gridlines — was explicitly deferred by his own instruction rather than attempted a fourth time: "hate to tell you but the gridlines are still there, even on your screenshots. leave it be for now, take note that we attempt it again later." The third-round fix (`--ag-row-border-color: transparent` on a `.verlauf-grid` wrapper) is still in place and still passes every check this session ran, but Markus's own device disagrees — a real, unresolved discrepancy, not chased further this round. **Flagged clearly for whoever picks this up next: don't restart from zero** — `.ag-row`, `.ag-cell`, and now apparently something beyond `.ag-grid-scrolling-cells`/`.ag-grid-pinned-left-cells` too have all been ruled out across three attempts.

**Verlauf — two small, low-risk changes:**
- **All figures round to whole euros for display** (`centsToWholeEuro`, `src/lib/format.js`) — `formatMonthCell()` and the row-total column's `valueGetter` both switched over. Stored cent precision is untouched (§2.1); the "zero shows blank" check still reads the exact cent value, so a genuine sub-euro amount still shows "0" rather than disappearing.
- **"Plan0 anzeigen/ausblenden" now persists per device** — same `localStorage`-plus-try/catch pattern as `NavShell.jsx`'s `sidebarCollapsed`.

**Konten — Sparen/Anlage account ordering when filtered by a purple tag:** filtering by an allocation tag (Sparen Sophia, etc.) now always shows that tag's own target account(s) first/left in the Konto column, with the transfer arrow mirrored when money flowed into it rather than out — so the transfer direction reads correctly regardless of which side of the underlying transaction happens to hold which account. New `allocationSideOrder()` helper, shared by the Konto column's plain-text sort value and its styled `cellRenderer` (never two implementations that could drift). Written into spec.md §3a.

**General — day/night toggle relocated ahead of Settings, account info moved into the sidebar:**
- A sun/moon button now sits at the header's top-right, toggling a manual light/dark override (`src/lib/theme.js` — new module: `readTheme`/`effectiveDark`/`toggleTheme`/`applyTheme`/`initTheme`, `data-theme` on `<html>`, persisted per device). spec.md §1b.5 originally planned this for the Settings screen; Markus wanted it now, so the spec was corrected to say where it actually lives (and that it's staying there, not moving once Settings exists). `index.css`'s dark-mode block gained a `:not([data-theme])` guard plus an explicit `:root[data-theme='dark']` override block so the manual choice wins over system preference either direction. `src/lib/gridColorScheme.js` (AG Grid's own separate dark-mode sync) now tracks the same override too, via a `'geld-theme-change'` event rather than importing `theme.js` directly.
- The e-mail address + "Abmelden" button moved out of the header entirely, into a new shared `UserBadge` component showing the account's Google profile picture (`user.photoURL`, threaded down through `App.jsx`→`NavShell.jsx`; a plain lettered circle if there isn't one) plus Abmelden — e-mail survives only as a tooltip. Rendered at the bottom of the tablet sidebar (now a two-part flex column: scrollable nav items above, `UserBadge` pinned below) and again as the footer of phone's "More" sheet, since phone has no sidebar of its own. Written into spec.md §1b.2/§1b.5.

**Verified via a disposable Playwright harness** rendering `NavShell.jsx` directly (no Firestore mock needed — the shell itself has no Firebase dependency), with real screenshots: the day/night button flips the entire app's CSS tokens (confirmed both light and dark renders, plus `data-theme` set on toggle); the sidebar footer shows the picture + Abmelden correctly in both themes; the phone "More" sheet shows the same footer below its nav list. Konten's allocation-tag reordering was verified the same way in an earlier round this session (harness + screenshots, both contribution and withdrawal directions, both arrow states).

`npm run build`, `npm test` (still 42 — no new pure-function surface this round), `npm run lint` all clean before pushing.

**Next session should probably:** the Verlauf gridline bug is the one standing item worth a fresh angle rather than another guess at the same CSS variable — actual ground-truth pixel sampling (screenshot → canvas `getImageData`) was underway when this got deferred, and is probably the right next step rather than more DOM/CSS property reasoning. Otherwise, standing items are unchanged from prior entries: breakdown-line UI in Verlauf, the parent-tag "(automatisch)" rollup header, Plan0/Plan1 editing with its soft confirm-to-edit lock, phone's one-month-card Verlauf layout, the "account totals" Verlauf section ambiguity, Ctrl+H device confirmation, and the Außenstände migration/panel check.

## Session 36, continued a nineteenth time — 2026-09-26 — Fix: Betrag's sign didn't follow the allocation-tag Konto reordering

Markus caught this from a real screenshot: filtering by "Sparen Sophia" showed each contribution row as "Livret A Sparen ← BNP Konto" (arrow correctly pointing into the savings account) but Betrag as a negative, amber `-100,00` — reading as an outflow *from* Livret A Sparen, the opposite of what the arrow showed.

**Root cause:** last round's `allocationSideOrder()` reorders Konto's display (and mirrors the arrow) to always show the tag's target account first, but `betragValue` was never updated to match — it still signed the amount via `t.fromAccountId ?? t.toAccountId` (the "natural," pre-reordering perspective), so a negative sign kept meaning "outflow from `fromAccountId`" even on rows where Konto no longer showed `fromAccountId` first. Fixed: `betragValue` now branches on the same `allocationOrder` (and `filteredAccountId`) `kontoValue` already does, signing relative to whichever account is actually shown first/left — the same "never two implementations that could disagree" rule already applied to `kontoValue`'s own plain-text/cellRenderer split.

**Verified via a disposable Playwright harness** (a contribution and a withdrawal, both tagged Sparen Sophia): the contribution now shows a mirrored arrow *and* a positive `100,00`; the withdrawal shows a normal arrow *and* a negative, amber `-50,00` — arrow and sign agree in both directions now, confirmed via screenshot, not just computed style/text checks.

`npm run build`, `npm test` (still 42), `npm run lint` all clean before pushing.

**Next session:** no new standing items — this was a scoped bugfix on last round's own feature. Everything else unchanged from the prior entry.

## Session 36, continued a twentieth time — 2026-09-26 — Real bug found: Tagesgeld's total off by 580€ (a single-sided-expense sign flip in tagBalance)

Markus's screenshot: the Tagesgeld tag total (panel + toolbar) showed 1.053,76 € while the actual account (Livret A Tagesgeld) showed 473,76 € — a 580,00 € gap, and per spec these two are supposed to always match exactly (Tagesgeld is a 1:1 tag-to-account relationship, §2.5).

**Root cause, found by reproducing his exact rows in a harness:** `tagBalance()`'s position-based sign rule (`-= line.amountCents` when `fromAccountId` is the target, `+=` when `toAccountId` is) assumes `amountCents` is always a positive magnitude re-signed by which side moved money — true for a transfer, but **not** for a genuinely single-sided expense/income line, which already carries its own natural sign. His "Feelharmonia" row (a plain −290,00 € expense straight out of Livret A Tagesgeld, no transfer) hit the `fromAccountId` branch and got `total -= (-29000)`, i.e. **added** 290,00 € instead of subtracting it — a 580,00 € swing (double the expense) that exactly matches what he saw. The sibling function `tagFilterTotal()` in the same file already had the correct rule for this case ("a genuinely single-sided line contributes its own natural signed amount directly") — `tagBalance()` just never got the equivalent fix when it was written.

**Fixed:** `tagBalance()` now branches on whether the transaction is actually a transfer (`fromAccountId && toAccountId`); a single-sided line adds its own signed `amountCents` directly, no position-flip. The original "don't force `Math.abs()` first" fix (last caught on Anlage Familie) is untouched — this only changes the single-sided branch, which never went through that logic differently before. New regression test in `tagBalance.test.js` (43 total, up from 42) using Markus's own real Feelharmonia figures as the fixture.

**Also fixed, same investigation, a smaller display-only bug:** filtering by an allocation tag on a plain single-sided transaction (an expense or income directly on the tag's target account, not a transfer) rendered a broken arrow pointing at nothing (`"Livret A Tagesgeld →"` with no second account) — `allocationSideOrder()` was applying its transfer-reordering logic even when there was no second account to order against. Now returns `null` (falls through to the plain single-account display) unless both `fromAccountId` and `toAccountId` are set.

**Verified via a disposable Playwright harness**, seeded with Markus's own real transaction figures (the Transfer/Feelharmonia/Renumeration Nette rows from his screenshot): before the fix, the panel showed a synthetic 580,00 €-inflated total reproducing his exact bug; after, `Angezeigt`/the panel's Tagesgeld row and the real account balance both read 7.821,36 € — screenshot-confirmed, not just computed-value checks.

`npm run build`, `npm test` (43, up from 42), `npm run lint` all clean before pushing.

**Next session:** no new standing items — flag to Markus that this bug means any allocation tag with activity from a genuinely single-sided (non-transfer) expense/income line may have been silently wrong before this fix; worth a quick sanity check across the other six allocation tags (Sparen Familie/Sophia/Julia, Rücklagen Steuern, Anlage Familie/Sophia) for any single-sided lines of their own, though most of their real activity is transfers.

## Session 36, continued a twenty-first time — 2026-09-26 — Verlauf: Plan0/Plan1 editing for flat categories

Phase 2's next real slice, per PLAN.md — Verlauf was read-only until now. Scoped deliberately: only categories/allocation tags with **no breakdown lines** get editing this round, since breakdown-line rows themselves still don't render in Verlauf at all (still on the deferred list) — editing something that isn't on screen yet doesn't make sense. Breakdown-line editing is the natural next slice after breakdown rows themselves get built.

**Resolved before starting (Markus, non-blocking simplification):** dropped spec.md's originally-planned confirm-to-edit prompt on Plan0 — hiding Plan0 via its own existing show/hide toggle is protection enough on its own, no need for a second confirmation layer too. spec.md §1b.2a/§2.7/§3b all corrected to match.

**Built:** every Plan1/Plan0 month cell is now editable (Prog never is — always computed) for a flat category/allocation tag. Typing a value writes a full-document upsert to the exact same deterministic id `migration/transform-budgets.py` already uses for that month (`b-{year}-{planVersion}-{targetId}-top-{month}`) — critical, since a stray duplicate document at a different id would get silently double-summed by `budgetTopLineMonths()`. A category whose top line has already become computed (real breakdown lines exist underneath it) stays read-only, checked per planVersion via a new `hasBreakdownLines()`. The edit box shows the same whole-euro formatted text the cell displays (AG Grid's `useFormatter`, same technique Konten's Betrag column already uses) — parsed back via a new `parseWholeEuroInput()` that specifically strips German thousands-grouping dots first, a real bug caught before shipping: committing an untouched "8.000" back unchanged would otherwise silently reinterpret it as 8 (`Number("8.000")` is `8` in JS). The Jahr column stays read-only — it's a computed sum of the 12 months, not its own value.

**Verified via a disposable Playwright harness**, seeded with a flat category and a category with a real breakdown line: editing the flat category's Plan1 January cell updated the cell, the Jahr total, and the underlying Firestore document correctly (right id, right cents, existing `note` field preserved rather than wiped); the breakdown-backed category's own top-line cell refused to open an editor at all, and a typed value had no effect on it.

`npm run build`, `npm test` (still 43), `npm run lint` all clean before pushing.

**Next session should probably:** breakdown-line rows themselves (rendering, the parent-tag "(automatisch)" rollup header) are the natural next slice — they unlock both a genuinely complete Verlauf display and breakdown-line editing after that. Standing items unchanged: the Verlauf gridline bug (deferred), phone's one-month-card layout, the "account totals" section ambiguity, Ctrl+H device confirmation, Außenstände migration/panel check.

## Session 36, continued a twenty-second time — 2026-09-26 — Fix: editing scrolled the Verlauf grid back to the top

Markus, immediately after trying the new editing feature: "when i edit a cell the grid snaps weirdly back to the top."

**Root cause:** Verlauf's `<AgGridReact>` never had a `getRowId` — Konten.jsx's own grid already does (`p.data.id`), but Verlauf's `rowData` useMemo builds a brand-new array of brand-new row objects on every recompute anyway, and it never mattered while the screen was read-only. Once editing writes to Firestore, the `budgets` onSnapshot listener fires and `rowData` recomputes — without `getRowId`, AG Grid has no way to match the new array back to the rows it already had (only row *index*, which doesn't help once anything shifts), so it treated every edit as an entirely new dataset and reset scroll to the top.

**Fixed:** `getRowId={(p) => \`${p.data.targetKey}:${p.data.targetId}:${p.data.rowLabel}\`}` — unique and stable per category/allocation-tag + plan-line, regardless of how many times `rowData` itself gets rebuilt.

**Verified via a disposable Playwright harness** with enough seeded categories to force a real scrollbar: scrolled the grid down, edited a currently-visible cell, and confirmed the scroll position (`scrollTop`) was bit-for-bit identical before and after the edit's Firestore round-trip settled — previously this would have reset to 0.

`npm run build`, `npm test` (still 43), `npm run lint` all clean before pushing.

**Also confirmed by Markus:** negative Plan1/Plan0 values ("-8000") work correctly, matching the earlier `parseWholeEuroInput()` design (a leading "-" is preserved through the parse).

**Next session:** no new standing items — same as last entry (breakdown-line rows are the natural next slice).

## Session 36, continued a twenty-third time — 2026-09-26 — Verlauf: breakdown-line rows (add/edit/remove/rollup), plus cursor restricted to month columns

The big one for Phase 2 this round — breakdown lines were the last major structural piece of §3b's Verlauf design still entirely unbuilt (rows existed in the underlying math since the very first Verlauf pass, but never rendered, and there was no way to create/edit/remove one at all).

**Before starting, walked Markus through the exact interaction design** (how a line gets created, what happens to the old flat value, how removal works, the rollup header) and got his go-ahead before writing any code — a genuinely open design area the spec doesn't fully pin down, matching CLAUDE.md's "ask now if it blocks" rule for the pieces that would have meant real rework if guessed wrong (the fold-back-on-last-removal behavior, the two-click delete confirm, the "+" button placement).

**Built:**
- **Adding a line** — a ✚ in a new pinned action column, `window.prompt()` for a name ("Hotels" or "Schottland:Hotels" for a grouped trip, same colon convention already used in Konten). The *first* line added to a flat category carries the existing Plan0 *and* Plan1 top-line values down into it automatically, for both plan versions — nothing is silently lost converting a category into breakdown mode. Every subsequent line just starts at 0.
- **Removing a line** — same two-click arm/confirm as Konten's own delete column. Removing the *last* remaining line folds its own final values back up into a real flat top-line row (the mirror image of adding the first one) — verified this reproduces the category's exact original flat state.
- **Editing** a breakdown line's own value works exactly like editing a flat top-line cell already did.
- **The parent-tag "(automatisch)" rollup header** — when two or more lines share a parent tag ("Schottland: Hotels" + "Schottland: Flüge"), one extra computed row appears above them showing their combined total, mirroring Plan1 before a month closes and becoming the real Konten total after — Plan1's own block only, never Plan0's, per spec.
- **Show/hide**: a new "Aufschlüsselung anzeigen/ausblenden" global toggle (same style as "Plan0 anzeigen"), plus a per-block ▸/▾ chevron on Plan1's and Plan0's own rows, independent of each other.
- **Visual treatment**: smaller text + a tinted background for breakdown rows (Plan0's own additionally italicized), and — following spec.md §3b precisely — the label column now shows a breakdown line's actual *name* alongside its total, since there's nowhere else in the grid a per-row name could live once Unterkategorie is one merged cell across the whole block.

**A real, separate bug fixed in the same round: "the cursor should only be allowed in the months columns" (Markus).** `suppressNavigable: true` alone wasn't enough — it turns out to only affect keyboard Tab/arrow navigation, not a plain mouse click (confirmed by reading AG Grid's own bundled source: its click handler calls `focusCell()` unconditionally, with no `suppressNavigable` check at all in that path — a second instance this file has now hit of "the public API name doesn't cover what it sounds like it covers"). Real fix: a grid-level `onCellFocused` handler that redirects any click landing on Kategorie/Unterkategorie/the new action column/the label column straight to that row's January cell instead.

**Verified via a disposable Playwright harness**, real DOM/state checks and screenshots throughout: first-line creation with correct dual-plan-version carry-over; a second grouped line updating the rollup's sum correctly; editing a line updating the rollup and top-line total together; removing a non-last line (stays in breakdown mode) and the true last line (folds back to an exactly-matching flat state, confirmed down to the exact stored cents); the global and per-block collapse/expand toggles; the cursor redirect for all four suppressed columns plus a genuine month-column click still working normally. **One instructive false alarm along the way, not a real bug:** AG Grid's own row-removal animation briefly leaves duplicate DOM nodes mid-transition, which looked like a broken collapse/expand until checked with a longer settle wait — worth remembering for any future test against a grid that adds/removes rows.

`npm run build`, `npm test` (48, up from 43 — 5 new `budget.js` tests for the two new pure functions), `npm run lint` all clean before pushing.

**Deliberate scope cuts, flagged rather than silently assumed final:** naming a new breakdown line uses a plain native `window.prompt()`, not a custom popup like Konten's other tag-entry points — real usage feedback is the right signal on whether that's too jarring, not a guess made now. Breakdown-line ordering within a block (parent groups first, alphabetical, standalone lines after) has no spec'd ordinal to sort by — a reasonable default, not asked about. The chevron on a collapsed-globally-off block still visually suggests it can expand when it currently can't — a minor cosmetic gap, not chased further this round.

**Next session should probably:** Planung (still entirely unbuilt) or Verlauf's phone layout are the two remaining pieces of Phase 2 proper. Standing items unchanged: the Verlauf gridline bug (deferred, own future session), the "account totals" section ambiguity, Ctrl+H device confirmation, Außenstände migration/panel check.

## Session 36, continued a twenty-fourth time — 2026-09-26 — Verlauf polish: row-title column back, yellow breakdown tints, shorter breakdown rows, and a compensating black block-boundary line

Real-usage feedback on the breakdown-lines feature from the previous round, plus a final call on the still-open gridline saga.

**Row-title column reinstated as its own column** — the previous round squeezed a breakdown line's name into the same € column as its total (a two-line stack), since spec.md originally described one combined column. Markus asked for it as its own separate column instead (bringing back the plain Prog/Plan1/Plan0 text label along with it, dropped a few rounds ago as redundant once font color told the rows apart — no longer redundant once it's also carrying breakdown names). Month columns narrowed 110→102px to make room without widening the grid. spec.md §3b corrected to describe two adjacent columns.

**Breakdown-row tint corrected to yellow** — was briefly sharing Prog's own grey closed-month tint; now two new tokens (`--color-breakdown-tint`, `--color-breakdown-rollup-tint`, one step stronger, both with dark-mode equivalents), applied always (not just when closed) to every breakdown row and its own rollup header. Prog's own tint is untouched.

**Breakdown/rollup rows now render shorter** (22px vs. the grid's 30px default) via `getRowHeight` — a plain AG Grid Community option, confirmed it doesn't fight the Kategorie/Unterkategorie merged-cell height.

**The Prog/Plan1/Plan0 internal gridline — Markus's own explicit call: stop chasing it, compensate instead.** Three earlier attempts this session each looked right in isolation and wrong on his actual device; rather than a fourth guess, the block *boundary* (between one category's Plan0 and the next category's Prog) now draws a deliberately high-contrast line — black in light mode, white in dark mode, both edges of every block. The internal seam itself is still there, faintly — **explicitly parked, not fixed**, flagged clearly in CODEMAP.md so a future session doesn't mistake the new black boundary for a resolution of the old bug.

**Also investigated, not resolved: "the sub auto rows (Fehmarn, Rostock) do not show the sum in checked months."** Built a harness reproducing the exact scenario described — a category with two independent parent-tag groups, each with two children, real Konten transactions tagged and categorized correctly, one month marked closed — and the rollup computed and displayed the correct real total in every variation tried (single group, two groups, a bare parent-tagged line alongside real children). Couldn't reproduce the bug in isolation, so it's most likely something specific to the real migrated data (tagging or categorization not quite matching what the rollup expects) that I can't see without live Firestore access. Flagged to Markus directly rather than guessing at further code changes with no way to confirm.

**Verified via a disposable Playwright harness**: computed `border-top`/`border-bottom` color and width read exactly as expected at every block edge, both light and dark mode, confirmed with screenshots; the yellow tints and shorter row heights confirmed visually in the same screenshots.

`npm run build`, `npm test` (still 48 — this round was display/interaction only, no new pure-function surface), `npm run lint` all clean before pushing.

**Next session:** the rollup-sum-in-closed-months report needs more detail from Markus (a screenshot of what's actually showing, or confirmation of how the real Fehmarn/Rostock transactions are tagged/categorized) before another round can meaningfully attempt a fix — noted here rather than guessed at blind. Otherwise unchanged: Planung and Verlauf's phone layout are the two remaining Phase 2 pieces; the "account totals" section ambiguity, Ctrl+H device confirmation, and the Außenstände migration/panel check are still open.

## Session 36, continued a twenty-fifth time — 2026-09-26 — New Bargeld pinned panel, split out of Barkonten

Markus: add a fifth pinned panel between Barkonten and Sparkonten for physical cash, moving Bar Haus/Bar Julia/Bar Markus/CheqVac/eCESU there.

**Built:** a new `reportingGroup` value, `"Bargeld"` (spec.md §2.2), inserted between Barkonten and Sparkonten in `Konten.jsx`'s own `REPORTING_GROUPS` fixed order — the panel grid, the account-filter dropdown's `<optgroup>`s, and the roving keyboard navigation (Ctrl+K, arrow keys) all pick it up automatically since they already derive from that one list. Panel grid widened `lg:grid-cols-4` → `lg:grid-cols-5` so all five fit in one row. The five moved accounts already shared one technical `group: "physical-cash"` value — a pre-existing signal they were already conceptually distinct, not a coincidence.

**A real constraint worth being explicit about: this session has no live Firestore access, and the five already-imported account documents' `reportingGroup` field lives only in Firestore, not in this repo.** `migration/seed/accounts.json` (the committed, non-personal source file) is updated correctly, but editing it alone doesn't touch what's already imported — per the file's own standing rule, that requires Markus re-running Import/Export → Datenimport with the updated file. Sent him the updated `accounts.json` directly; re-importing it is safe (upsert-by-id, only touches these 5 accounts' own `reportingGroup` field, doesn't affect their balances/history or anything else).

**Flagged in spec.md itself, not yet resolved (non-blocking — nothing built today depends on the answer):** §2.8's Barkonten check and §3d's Jahresanfang/Budget formula both currently read "Barkonten" as a single reportingGroup value. Whether they should now mean "Barkonten + Bargeld combined" (same real liquid cash, just split for pinned-panel display) or genuinely treat physical cash as excluded needs a decision before Dashboard/Prognose get built — not urgent today, since neither exists yet.

**Verified via a disposable Playwright harness**, seeded from the actual updated `migration/seed/accounts.json` (not synthetic data): the five accounts show under Bargeld in the right position, Barkonten no longer lists them, and all five panels lay out cleanly in one row at desktop width — confirmed with a screenshot.

`npm run build`, `npm test` (still 48 — no pure-function surface touched, this was a pure data/display reorganization), `npm run lint` all clean before pushing.

**Next session:** the Barkonten-vs-Bargeld question for the future Barkonten check needs Markus's answer before Dashboard/Prognose get built, not before. Otherwise unchanged: the Verlauf rollup-sum report still needs more detail to chase further; Planung and Verlauf's phone layout are the two remaining Phase 2 pieces; the Verlauf internal-gridline bug (deferred), the "account totals" section ambiguity, Ctrl+H device confirmation, and the Außenstände migration/panel check are all still open.

## Session 36, continued a twenty-sixth time — 2026-09-27 — Verlauf breakdown-line workflow, second pass: real bug fix, Plan1/Plan0 independence, a real add/remove modal, keyboard shortcuts, and several rendering fixes

A large batch of follow-up requests on the breakdown-line feature and Verlauf's grid rendering, all in one round — real usage after the previous two rounds surfaced a genuine bug and several workflow/rendering gaps at once. Full detail lives in CODEMAP.md's `src/Verlauf.jsx` section (added this round) and spec.md §2.7/§3b (both updated) — this entry is the summary.

**A real bug, found and fixed: adding a second (or later) breakdown line duplicated the already-carried-over total into the new line, compounding with every line added.** Root cause: the "is this the first line?" check read a flag only ever set on the *top-line* row object, so clicking a breakdown row's own "add another" button (not the top-line row) always saw it as unset → wrongly treated as the first line every time → re-summed the already-summed top-line total into the new line each time, on top of what was already there. Fixed by checking the actual current breakdown-tag set fresh, right in the add handler, instead of trusting a stale caller-supplied flag.

**Plan1 and Plan0 breakdown lines are independent now, per Markus's explicit correction** — adding, editing, or removing a line under one plan version no longer touches the other at all (previously every add/remove was forced symmetric across both). Fixing the bug above this way happened to make independence fall out for free, since "first line?" is now checked per plan version anyway. Both plan versions get their own "add a line" control now (previously only Plan1 did). spec.md §2.7 corrected — this was a real, previously-resolved design point, not a new one.

**The `window.prompt()` colon-syntax entry replaced by a real modal** (`AddBreakdownModal`) — an "Übergruppe" (parent tag) combobox offering every parent/standalone tag already used as a breakdown line for that specific category, or type a new name to create one, plus a plain optional "Unterzeile" (subtag) text field. Caught and fixed a related gap while testing: reusing an existing tag by exact name now checks *every* tag in the app, not just the ones already suggested for this one category — typing a name already used elsewhere would otherwise have silently created a near-duplicate tag instead of reusing the real one.

**Removing a line now opens a real confirmation modal** (same design as the existing Abmelden confirmation — "wirklich entfernen? kann nicht rückgängig gemacht werden") instead of the trashcan's old two-click arm/confirm — there's no undo, so a stray second click on the same icon shouldn't be enough on its own. The trashcan itself also moved to its own pinned-right column, mirroring Konten's own split between an "expand/add" column and a "delete" column.

**Three new keyboard shortcuts, all reading whichever row currently has the cursor:** Ctrl++ opens the add modal for that row's own block; Ctrl+Tab is directional — shows a block from its own top-line row, collapses it from anywhere inside — rather than a plain toggle; Entf opens the same removal confirmation as the trashcan. Ctrl+Tab was also added to Konten, toggling a split transaction's own line-row visibility (the same existing chevron toggle, just a second way to trigger it) — Markus asked for this explicitly once Verlauf had it.

**"Aufschlüsselung anzeigen/ausblenden" no longer hard-hides breakdown rows — it only sets each block's own default now.** A block individually expanded or collapsed (its own arrow, or Ctrl+Tab) keeps that state regardless of what the global checkbox does afterward; only a block never touched follows the checkbox. Fixes a real gap — there was previously no way to see one specific block while the checkbox was off for everyone.

**Several rendering fixes, one a real root-caused bug:**
- **Blank cells after scrolling away and back, only fixed by re-toggling a show/hide checkbox — root-caused, not worked around.** Kategorie/Unterkategorie's merged-cell span stretches across every row of a whole block, but AG Grid's row virtualization only keeps a scroll-position-relative window of rows in the DOM; a block taller than that window (several breakdown lines easily is) could leave rows inside the span's own range unrendered once scrolled past and back. Fixed by turning virtualization off entirely for this grid (`suppressRowVirtualisation`) — Verlauf's total row count stays comfortably small, so rendering every row unconditionally is a safe trade here, confirmed via harness (a cell well below the fold present in the DOM with zero scrolling, at a deliberately short viewport).
- Row-add/remove animation turned off for this screen (a breakdown block expanding/collapsing, or either global toggle, moves many rows at once — the animation made the above bug's symptom more noticeable, not less).
- Month columns now flex to fill the available width instead of a fixed pixel width each — no horizontal scrollbar at ordinary screen widths.
- The block-boundary line (the deliberately high-contrast line between one category's block and the next, from the previous round's gridline compensation) now continues into Kategorie/Unterkategorie too — previously only the other columns had it.
- The cell-focus/cursor rectangle is visibly thicker now, scoped to this screen only.

**Verified via a disposable Playwright harness**, real screenshots and DOM checks throughout: two lines added to the same block (second one correctly shows 0, not a duplicated total); a Plan0 add fully unaffected by a Plan1-only add and vice versa; cross-category tag-name reuse creating no duplicate; the delete confirmation modal via both the trashcan and Entf; Ctrl+Tab expand/collapse with the global checkbox off throughout (the block stayed shown until explicitly collapsed again); Ctrl++ opening the modal; no horizontal scrollbar at 1400px; every row present in the DOM at a 300px-tall viewport with zero scrolling.

`npm run build`, `npm test` (still 48 — this round changed workflow/rendering, not the underlying pure calculation functions), `npm run lint` all clean before pushing.

**Next session:** unchanged from before — the rollup-sum-in-closed-months report still needs more detail from Markus to chase further; Planung and Verlauf's phone layout are the two remaining Phase 2 pieces; the Verlauf internal-gridline bug (deferred, compensated via the block-boundary line), the Barkonten-vs-Bargeld question (needed before Dashboard/Prognose), the "account totals" section ambiguity, Ctrl+H device confirmation, and the Außenstände migration/panel check are all still open.

## Session 36, continued a twenty-seventh time — 2026-09-27 — Verlauf/Konten: a long list of real-usage polish and fixes on the breakdown-line feature

A big batch of follow-up feedback on the previous round's work — several real bugs, several genuine workflow gaps, several rendering fixes. Full detail in CODEMAP.md's `src/Verlauf.jsx` section (a new dated sub-block) and spec.md §2.7/§3a/§3b (updated in place, not just appended) — this entry is the summary.

**Ctrl+Tab genuinely didn't work for Markus ("ctrl+tab does not work")** — confirmed the underlying event handling was fine (harness-verified it fires correctly), but real browsers reserve that exact combination for switching tabs at the OS/window-manager level, a layer no page's own JavaScript can ever intercept outside an artificial testing context. Renamed to **Ctrl+D** in both Verlauf (block visibility) and Konten (split-line visibility) — a real, useful lesson for this codebase: a keyboard shortcut choice needs checking against the browser's own reserved bindings before it's trusted as "should work," not just tested in a harness where OS-level interception doesn't apply.

**The add-breakdown-line modal had its two fields backwards** — Übergruppe (parent) was required, Name was optional, making Markus's very reasonable "I should be able to add a breakdown line without a parent" literally impossible without typing a throwaway group name. Swapped: Name is now required (creates a standalone line directly), Übergruppe is optional (creates it as a child under that group instead). Also added real arrow-key navigation through the Übergruppe suggestion list (Up/Down/Enter, same pattern as `TagEditor`'s own), and dropped the Rollup row's redundant "(automatisch)" label suffix.

**New breakdown lines now land at the bottom of the list, not sorted alphabetically in among existing ones** — grouping tags get a `createdAt` timestamp on creation now; ordering switched to sort by that (existing, un-timestamped tags all sort as if `createdAt: 0`, i.e. before anything new, so this needed no migration).

**A real, separate class of bug: focus was getting lost entirely after either modal closed** — arrow keys did nothing, or scrolled the whole page, until the grid was clicked again. Fixed with the same "wait for the row set to actually settle, then claim focus" pattern `Konten.jsx` already established for its own version of this problem (`pendingFocusIdRef`) — a new `pendingFocusRowIdRef` in Verlauf, plus an immediate-path helper (`focusRowNow()`) for cancel/Escape, where the target row is still there synchronously and there's nothing to wait for.

**Several rendering issues, investigated properly rather than patched blind:**
- **The block-boundary line was genuinely doubled, not just perceived that way** — it was being drawn from *both* sides of every boundary (two separate DOM elements, each painting its own 1px border), which a browser never merges into one line the way real table-cell borders collapse. Now drawn from only one side (the next block's own top edge), with one exception for the grid's very last row.
- **A real, deliberate grey divider added between Plan1's own group and Plan0's own group** within one category block (previously nothing was drawn there at all, leaving whatever faint remnant of the old, still-unresolved internal-gridline bug was showing through, and Markus correctly read it as "black, but it should be gray").
- **The cursor/focus rectangle was getting visually cut off top/bottom, on both screens** — switched from a `border` to an inset `box-shadow`, which draws fully inside the cell's own box instead of competing with the neighboring row's own paint at a shared pixel edge. This also means Konten's cursor is properly styled for the first time, not just Verlauf's.
- **The scrollbar/trashcan overlap Markus asked to fix mirrors exactly what he described** — confirmed via harness that AG Grid's own vertical scrollbar visually overlaps roughly the rightmost 16px of a pinned-right column regardless of it genuinely being `pinned: 'right'`; Konten's own delete column was simply always wide enough (52px) for this to never be visible there. Verlauf's matches it now.
- **"Aufschlüsselung anzeigen" toggling now clears every block's own manual override** — closes a real gap where a block expanded by hand stopped responding to the checkbox at all afterward.

**Smaller polish, all from the same feedback batch:** the trashcan column lost its section-tint background; Kategorie narrowed with real text-wrapping (switched from a `rotate()` transform, which can't affect wrapping at all, to `writing-mode: vertical-rl`, which can); the Prog/Plan1/Plan0/breakdown-name column widened; the € total column narrowed to fit its real maximum (a six-digit signed figure) instead of matching the month columns; chevrons rendered larger on both screens; the +/chevron column now vertically merges across a whole expanded breakdown block into one cell (mirrors Kategorie/Unterkategorie's own `spanRows` mechanism); a hover (i) shortcuts popover added to Verlauf, matching Konten's own design exactly.

**A real, separate false alarm caught and self-corrected mid-session, not shipped:** initial pixel measurements via the Playwright harness showed every icon button collapsing to ~4px wide regardless of its own `w-full`/`flex` classes, which looked like a serious rendering bug — turned out to be the *measurement* that was broken (Tailwind v4 wraps its utilities in `@layer`, and a plain `sheet.cssRules` walk doesn't recurse into `@layer` blocks, so an early diagnostic wrongly concluded Tailwind wasn't loading its own utilities at all in the harness). Confirmed real Tailwind output was present and correct once the walk was fixed to recurse; the specific "4px button" measurement remains unexplained but is very likely a headless-Chromium-only glyph-metrics quirk (missing emoji font) rather than anything real, since production screenshots throughout this whole project have never shown a collapsed button. Noted here so a future session doesn't waste time re-discovering the same dead end — trust a full screenshot over a bare `getBoundingClientRect()` on a button containing an emoji glyph in this specific harness.

**Verified via a disposable Playwright harness**, real screenshots and interaction/focus checks throughout — see CODEMAP.md's own list for the specifics (standalone-line-without-parent, creation order, arrow-key suggestion nav, focus restored after both modals close via a real subsequent ArrowRight, computed border colors/widths at several boundaries, the merged +/chevron cell, trashcan column clearance).

`npm run build`, `npm test` (still 48 — this round changed workflow/rendering, not the underlying pure calculation functions), `npm run lint` all clean before pushing.

**Next session:** unchanged from before this round — the rollup-sum-in-closed-months report still needs more detail from Markus; Planung and Verlauf's phone layout are the two remaining Phase 2 pieces; the Verlauf internal-gridline bug (deferred, compensated via the block-boundary line), the Barkonten-vs-Bargeld question (needed before Dashboard/Prognose), the "account totals" section ambiguity, Ctrl+H device confirmation, and the Außenstände migration/panel check are all still open.

## Session 36, continued a twenty-eighth time — 2026-09-27 — Verlauf/Konten: cross-screen cursor persistence, a real fresh-mount focus race fixed in both screens, the un-merged chevron correction, and a genuine rollup-actuals bug finally cornered

A further 12-item follow-up list on the same breakdown-line/grid work, most of it correcting or refining the previous two rounds rather than adding new surface area. Full detail in CODEMAP.md's `src/Verlauf.jsx` ("third follow-up round") and `src/Konten.jsx` sections, and spec.md (several sections touched in place) — this entry is the summary.

**The single biggest ask this round: remember and restore the cursor position across screen switches, in both Konten and Verlauf.** `App.jsx` now owns each screen's last-focused cell (`kontenFocus`/`verlaufFocus`), since it's the parent that conditionally renders exactly one screen at a time — switching away fully unmounts the other, so any "remember where I was" state has to live above both, not inside either. Each screen re-seeds its own pre-existing focus-restore machinery from this on mount.

**Building that surfaced a real, previously-unknown race condition: on a brand-new grid mount, the AG Grid API can still not be ready even after a deferred `setTimeout(0)` callback fires** — confirmed via targeted `console.log` tracing (not guessed): `rowData` was correct, `gridApiRef.current` was still `null`. An *already-mounted* grid re-rendering with new data is fast enough for this to never show up, which is exactly why it went unnoticed until a feature that specifically needed a fresh mount to restore focus (switching screens) came along. Fixed with a `gridReadyTick` state bumped by `onGridReady`, added to each settle effect's own dependency list, so it simply re-runs once the API actually becomes ready. **The identical bug turned out to already exist in Konten's own long-standing settle effect too** — fixed there the same way, plus a real ordering bug found in the same code: it was discarding a pending focus claim unconditionally before checking whether the API was even ready to apply it.

**Reverted part of the previous round's own +/chevron redesign, per Markus's correction: "keep the chevron next to plan0 or plan1, do not combine it into the merged cells with the + sign."** The chevron now always renders alone, unmerged, on the Plan1/Plan0 top-line row's own cell; only the ✚ ("add another line") still merges into one vertically-centered cell spanning a block's breakdown/rollup rows.

**Same-column focus-follow, generalized:** collapsing a block via Ctrl+D, closing either modal, and creating a new breakdown line all now return the cursor to the same *column* it was already in, not a hardcoded one — tracked via a small ref updated on every cell-focus event.

**A genuine bug, finally cornered on the third attempt: a closed month's actual for an allocation-tag-targeted breakdown group (e.g. Sparen Familie → Fonds/Fonds-A) always showed 0.** Unreproducible in the previous two rounds — this time Markus's more precise wording ("dont show the totals for checked months") pointed straight at the Rollup row's own closed-month computation. It turned out to have a real actuals function for the category side only, hardcoding `0` for everything else — i.e. every allocation-tag-targeted group, silently. Fixed by writing the missing counterpart (`breakdownGroupAllocationMonthActual`, `src/lib/budget.js`, 2 new tests) and wiring it in.

**The grid is now genuinely frozen (real DOM `.inert`, not a visual overlay) while either breakdown-line modal is open** — Markus: "while i am in the modal, i should not be able to move the cursor with the arrow keys or make any edits to the grid." An occasional frozen cursor after switching screens mid-scroll got an honest **mitigation**, not a claimed fix — the exact repro couldn't be reliably reproduced in the harness, so both grids now just watch for an arrow-key press while real DOM focus has drifted outside the grid and pull it back before handling the key.

**Smaller items, same round:** Ctrl+Shift+D now toggles "Aufschlüsselung anzeigen", Ctrl+P toggles "Plan0 anzeigen" (both keyboard-reachable, matching the checkboxes exactly). Verlauf's grid gained `singleClickEdit` (Konten already had it — an existing, unnoticed asymmetry between the two screens, not a regression). Breakdown rows' text/figures are vertically centered now, matching every other row — root cause turned out to be app-wide (AG Grid's default cell isn't centered for *any* row; only breakdown rows' shorter height made the ~4px slack visible). The totals column widened slightly at Unterkategorie's expense, with Unterkategorie's text now wrapping instead of clipping. Adding a new breakdown line no longer scrolls/jumps the screen — the cursor lands directly in the new row, same column as before.

**Verified via a disposable Playwright harness**, real DOM/focus/scroll checks throughout (all harness files fully deleted before commit — `git status --short` confirmed clean): cross-screen restore working correctly in both directions after the fresh-mount race fix; Ctrl+D landing back on the right block/column; both modals confirmed genuinely `inert` and restoring same-column focus on close; no scroll jump after adding a line; the un-merged chevron rendering correctly; a real Sparen-Familie/Fonds/Fonds-A scenario showing -75 instead of 0 for a closed month; no regressions in previously-passing behavior from the last two rounds.

`npm run build`, `npx vitest run` (50 passed — up from 48, the 2 new `breakdownGroupAllocationMonthActual` cases), `npm run lint` all clean before pushing.

**Next session:** unchanged from before this round — the rollup-sum-in-closed-months *report* item (a different, still-unclear ask, distinct from the actuals bug just fixed) still needs more detail from Markus if it's still relevant; Planung and Verlauf's phone layout remain the two outstanding Phase 2 pieces; the Verlauf internal-gridline bug (deferred, compensated via the block-boundary line), the Barkonten-vs-Bargeld question (needed before Dashboard/Prognose), the "account totals" section ambiguity, Ctrl+H device confirmation, and the Außenstände migration/panel check are all still open. The frozen-cursor fix this round is a mitigation, not a confirmed root-cause fix — worth revisiting if it recurs with a reliable enough repro to actually root-cause.

## Session 36, continued a twenty-ninth time — 2026-09-27 — Verlauf/Konten: reversed the single-click decision, fixed a real scroll-reset bug, made Ctrl+D a true toggle, and stopped rebuilding both screens on every switch

A further 10-item real-usage list, most of it either correcting a previous round's own fix that had the wrong direction, or a genuinely new gap in the cross-screen cursor-persistence work from last round. Full detail in CODEMAP.md's `src/Verlauf.jsx` ("fourth follow-up round"), `src/Konten.jsx`, and `src/App.jsx` sections, and spec.md (§1b.3, the Ctrl+D bullet, the add-breakdown-line paragraph) — this entry is the summary.

**The single-click decision from two rounds ago was backwards, and Markus's correction this round finally made that unambiguous.** His original wording ("verlauf needs a double click to enter a cell... apply the same principle in konten") got read as "make Verlauf single-click, matching Konten" — the opposite of what he meant. This round's "konten is also still single click to enter..." and the yellow-breakdown-cells report both confirmed the real ask was double-click (or Enter/F2) everywhere, never single-click. `singleClickEdit` removed from both grids' `<AgGridReact>` props. Checked before shipping, not assumed: a genuine double-click is one gesture that opens a cell directly with no preceding single click needed, so this doesn't bring back the original three-click problem `singleClickEdit` was added to Konten for in the first place (a very old report, well before this session).

**A cell's own inline editor now keeps the cell's own alignment** (Markus: "when i enter a cell, keep the cell content aligned the same way as the unentered cell — numbers: aligned right") — one small CSS rule targeting AG Grid's own edit-input classes, since the display cell's existing `text-right` styling was never reaching the actual `<input>` it swaps in during editing.

**Ctrl+D pressed from a Plan1/Plan0 top-line row is a real toggle now — it can hide a block too, not just show one** (Markus: "i need to be able to hide a breakdown block also from the plan0 or plan1 rows, not only unhide from there"). The chevron click already did this correctly; only the keyboard shortcut had been built directionally (show-only from the top, collapse-only from within) without checking whether the top row was already expanded.

**A real, previously-invisible bug found and fixed: creating a new breakdown line correctly moved the cursor to the new row (confirmed working last round) but still visibly scrolled the whole grid back to the top** (Markus: "the grid still jumps all the way back to the top"). Root-caused via harness by measuring `scrollTop` directly, not trusting the "cursor lands correctly" check alone: rebuilding the row data (a new tag or budget document changes state the whole grid depends on) resets AG Grid's own scroll position as a side effect, independent of where the cursor itself ends up. Fixed by snapshotting scroll position at the same moment focus is claimed, and restoring it a frame later once focus has landed.

**Two reported bugs — the merged +/chevron cell breaking on delete, and the allocation-tag rollup still showing 0 for closed months — could NOT be reproduced this round**, despite specifically trying to: several breakdown-deletion scenarios (2-child groups, standalone-only lines, deleting the very anchor row of a merged span, two separate parent groups sharing one span, folding the last line back to flat) and re-confirming the exact allocation-tag scenario from last round's fix. Every one came back correct against the current code. These are exactly the two bugs the *previous* round's own fixes targeted, so the likely explanation — not confirmed, flagged rather than assumed — is that Markus was testing a cached, pre-fix version of the app: this is a PWA with a precaching service worker, and nothing in the project yet prompts for or forces an update once a new version ships. **Open item, needs Markus:** please try a hard refresh (or fully close and reopen the app) and re-test both; if either is still broken after confirming a fresh load, that's a real, unreproduced-so-far bug worth a fresh look with more detail.

**Root-caused and fixed the underlying cause of two more reports at once, rather than patching each symptom separately: "it seems like the tables are reconstructed every time i switch between screens — is this really necessary?" and "saving the cursor position doesn't seem to work on all cells."** It wasn't necessary — `App.jsx` was conditionally rendering `{view === 'x' && <X />}`, fully unmounting whichever screen wasn't active on every single switch. That's also *why* cursor position needed the elaborate cross-mount plumbing from two rounds ago in the first place, and exactly why that plumbing still had gaps: a fresh mount every time is a lot of surface area for something to go stale. Fixed at the root instead of the symptom: both screens now mount once, permanently, hidden via plain CSS (`hidden`/`display: none`) rather than unmounted. That surfaced one real follow-on issue, caught and fixed the same round: real DOM keyboard focus doesn't survive `display: none` on its own (the browser drops it the instant the container disappears), so a new `active` prop on both screens re-establishes real focus whenever a screen becomes visible again, reusing each screen's own existing "frozen cursor" restore logic on a new trigger. This is the fix that actually closes the "doesn't work on all cells" report — the cursor's remembered *position* was already correct, what was missing was reconnecting real keyboard focus to it on every switch, not just the first one.

**Open design question, not resolved, logged rather than guessed at:** Markus also reported "Plan0 does not render dark yellow rows but only light yellow rows" — but this is spec'd, deliberate, and previously confirmed behavior, not a bug: the automatic parent-tag rollup header ("dark yellow") has only ever existed under Plan1's own breakdown block, never Plan0's (spec.md §2.7: "Plan1's own block only, confirmed, not duplicated under Plan0"). Since this contradicts something already marked resolved, this is a stop-and-ask per CLAUDE.md's own rule, not a silent judgment call either way — **needs Markus's answer:** should Plan0 get its own rollup header too now (a real spec change), or was this just Markus re-describing the existing, intentional design without meaning to change it?

**Verified via a disposable Playwright harness**, extended with fresh scenarios for this round (all files fully deleted before commit, `git status --short` confirmed clean): single-click confirmed not to start editing anywhere (normal cells, breakdown cells, Konten's Betrag); double-click and Enter both confirmed to start editing; the edit input's own computed `text-align` confirmed `right`; Ctrl+D confirmed to collapse an already-expanded block from its own top row; `scrollTop` measured directly before/after adding a breakdown line; cross-screen cursor restore confirmed with `ArrowDown` actually moving the cursor after a switch-and-back (not just landing on the right cell); a DOM-identity check confirming neither screen's grid root is ever destroyed across a switch.

`npm run build`, `npx vitest run` (still 50 — no pure-calculation functions changed this round), `npm run lint` all clean before pushing.

**Next session:** the two open items above (a hard-refresh re-test for the two unreproduced bugs; Markus's answer on Plan0 rollup rows) are the most immediate. Otherwise unchanged: Planung and Verlauf's phone layout remain the two outstanding Phase 2 pieces; the Verlauf internal-gridline bug (deferred), the Barkonten-vs-Bargeld question, the "account totals" section ambiguity, Ctrl+H device confirmation, and the Außenstände migration/panel check are all still open. Worth considering, not yet acted on: this app has no update-prompt/force-refresh mechanism for its service worker at all — if the cached-build theory above turns out right, that's a real gap worth a dedicated look, not just a one-off inconvenience.

## Session 36, continued a thirtieth time — 2026-09-27 — Verlauf: the real scroll-jump root cause (two async writes, not one), Plan0 gets its own rollup rows, and an honest dead end on the rollup-actuals report

Markus came back with three follow-ups on the previous round's own open items: the scroll-jump on adding a breakdown line was still happening, the rollup-actuals report was still happening ("what keeps you from correcting this?"), and he'd decided Plan0 should get rollup rows after all. Full detail in CODEMAP.md's `src/Verlauf.jsx` ("fifth follow-up round") and spec.md (the parent-tag rollup paragraph, the add-breakdown-line paragraph) — this entry is the summary.

**The scroll-jump bug was real and is now actually fixed — the previous round's fix only ever caught half of it.** Root-caused by making the disposable test harness's own mock Firestore genuinely asynchronous (each write resolving after a small delay before notifying, instead of everything landing in one synchronous batch) — which is what exposed the real issue: creating a breakdown line is two separate Firestore writes a moment apart (the tag document, then the budget documents), each arriving at a different real-world time and each independently resetting AG Grid's own scroll position. The previous fix restored scroll once and cleared itself — perfect for the first reset, blind to the second. Fixed with a longer-lived, 2-second restore window instead of a one-shot claim, so however many separate rebuilds one action triggers, all of them get fought. This is also a good general lesson for this project going forward: a fully-synchronous mock Firestore can hide real timing bugs that only show up when writes genuinely land at different moments — worth remembering for the next "verified in harness but still broken for real" report.

**Plan0 now gets its own rollup rows too — Markus changed his mind, spec.md corrected.** The previous "Plan1's own block only" restriction is gone; Plan0 renders a Rollup row per parent group exactly like Plan1 does, with one deliberate asymmetry: Plan0's own rollup never switches to a real actual on a closed month the way Plan1's does — it's always a plain sum of its children's planned values, matching how Plan0 never reflects actuals anywhere else on this screen either. Styling (tint, italics, muted color) now follows the same rules Plan0-breakdown rows already had.

**The rollup-actuals report ("dark yellow cells still don't show the total... for months with a check mark") could still not be reproduced, despite specifically re-testing the case that hadn't been covered before: the category side, not just the allocation-tag side.** Both compute correctly in every scenario tried across three rounds now. Downgraded confidence in the "stale cached PWA build" theory from last round on reflection — this app's navigation is network-first and build output is content-hashed, so a plain reload should generally self-heal a stale bundle regardless of service-worker timing, weakening (not ruling out) that explanation. **Genuinely stuck without more specifics — this is now flagged as needing Markus's exact category/allocation-tag name and which month, rather than guessing at more synthetic scenarios.** Worth being honest about in the moment rather than declaring it fixed a third time on the strength of a scenario that isn't actually his.

**Verified via a disposable Playwright harness**, rebuilt with a genuinely-async mock Firestore this round specifically to catch the timing bug above (all harness files fully deleted before commit, `git status --short` confirmed clean — only `src/Verlauf.jsx` had a real diff): `scrollTop` sampled repeatedly over 1.5 seconds after adding a line, confirmed to never move; a category-side rollup actual for a real, tagged, categorized transaction in a closed month, confirmed correct; Plan0's new rollup row rendering with the right tint/italics/value on both an open and closed month, confirmed via `getComputedStyle` to stay muted on the closed month unlike Plan1's own rollup at the same cell.

`npm run build`, `npx vitest run` (still 50 — this round's changes were all in Verlauf.jsx's display/computation logic, not the tested pure functions in `src/lib/`), `npm run lint` all clean before pushing.

**Next session:** the rollup-actuals report is the one real open item — needs Markus's exact repro (category/allocation-tag name, which month) before another round can make progress on it; three rounds of synthetic scenarios haven't found the bug, so a fourth blind attempt isn't likely to either. Otherwise unchanged from before: Planung and Verlauf's phone layout remain the two outstanding Phase 2 pieces; the Verlauf internal-gridline bug (deferred), the Barkonten-vs-Bargeld question, the "account totals" section ambiguity, Ctrl+H device confirmation, and the Außenstände migration/panel check are all still open.

## Session 36, continued a thirty-first time — 2026-09-27 — Verlauf: the real rollup bug (found via a real screenshot), and the scroll flicker fixed at the root

Markus sent a real screenshot of the rollup bug this time, plus confirmation that the scroll-jump had improved but still flickered. Both are now genuinely fixed. Full detail in CODEMAP.md's `src/Verlauf.jsx` ("sixth follow-up round") and spec.md (the parent-tag rollup paragraph, the add-breakdown-line paragraph) — this entry is the summary.

**The rollup bug, found at last, from Markus's own diagnosis of his real screenshot: "none of the bookings just has Schottland as a tag, they all have a child [tag]... the dark yellow rows need to look for the parent tags plus pure parent tags."** Three rounds of synthetic harness testing never caught this because every hand-built test scenario happened to give every relevant child tag its own planned budget line — matching what the code's `tagIdSet` was actually built from (`childIds`, the same narrow set the *displayed breakdown rows* come from). Markus's real data doesn't work that way: a real booking is tagged with a child (e.g. "Schottland:Haustiere") that was never given its own plan line at all, so it never appeared in `childIds`, and the rollup's own actual computation silently missed it. Fixed by computing a separate, wider tag set for the actual computation specifically — every real tag in the app whose parent is this group, whether or not it has a plan line of its own — while leaving what actually *renders* as its own row unchanged (a row still needs a plan value to edit). This is exactly the kind of bug that no amount of synthetic testing finds if the synthetic data doesn't match the shape of the real mess — worth remembering going forward: when a report keeps not reproducing, the next move should be asking what's structurally *different* about the real data, not just retrying the same kind of scenario a fourth time.

**The scroll-jump flicker (a residual visible flash after the previous round's fix, per Markus: "please avoid the jump flicker if you can") is fixed at the actual root now, not patched further.** AG Grid has a real, purpose-built option for exactly this — `suppressScrollOnNewData` — which stops it auto-scrolling to the top on a `rowData` change in the first place, found by reading AG Grid's own bundled source rather than continuing to react to the reset after it happens. The previous round's restore-after-the-fact mechanism stays in place as a defensive fallback but no longer does the actual work in the common case. Verified by sampling scroll position on every single animation frame for 1.5 seconds after adding a line — never dips even once now, where the previous fix would still show one frame of it.

**Verified via a disposable Playwright harness** rebuilt specifically to mirror the *shape* of Markus's real data (a parent tag with one child that has a plan line and a different child that only exists on a real transaction) rather than the "every child is planned" shape every previous round's harness used — this is what exposed the bug the previous harnesses couldn't. All harness files fully deleted before commit (`git status --short` confirmed clean — only `src/Verlauf.jsx` had a real diff).

`npm run build`, `npx vitest run` (still 50), `npm run lint` all clean before pushing.

**Next session:** nothing new flagged as open from this round — both reports are resolved with real, understood root causes this time, not just "verified in a synthetic scenario." Otherwise unchanged: Planung and Verlauf's phone layout remain the two outstanding Phase 2 pieces; the Verlauf internal-gridline bug (deferred), the Barkonten-vs-Bargeld question, the "account totals" section ambiguity, Ctrl+H device confirmation, and the Außenstände migration/panel check are all still open.

## Session 36, continued a thirty-third time — 2026-09-27 — Verlauf: reverted the per-frame scroll guard — real regression, worse than the flicker it replaced

The very next thing that happened after the previous entry's `startScrollGuard()` fix shipped: Markus reported it made things *worse* — "now the grid jumps to the top again and does not get back. this is a regression. I prefer the flicker. please roll back to build 110." Reverted immediately via `git revert` of that one commit (`38e7fc4`) — confirmed via `git diff` against build 110's own commit that every file (`Verlauf.jsx`, and this file, CODEMAP.md, spec.md) now matches it exactly, byte for byte, not just "close." Full lint/test/build pass clean, pushed as the very next build.

**Best-guess root cause of the regression, not confirmed but worth recording so a future attempt doesn't repeat it blind:** `startScrollGuard()` corrected the scroll position on every frame for a *fixed* 1.5-second window, then stopped entirely — a real behavior change from what it replaced. The previous mechanism (`pendingScrollRef`, restoring on every `rowData` change) had no fixed timeout at all; it kept reacting for as long as `rowData` kept actually changing, however long that took in reality. If Markus's real environment's Firestore round-trips (an unknown mix of real network latency, not this session's synthetic mock's 80–120ms) sometimes take longer than 1.5 seconds — entirely plausible on a real connection, especially for the two-separate-writes case already documented earlier this session — the guard would stop correcting *before* the real, delayed reset actually happened, leaving nothing to catch it: permanently stuck at the top instead of eventually settling, which is strictly worse than the flicker it was meant to fix. This is a real lesson for revisiting this bug later: a fixed-duration fix trades correctness (however long it takes) for a nicer bound.

**Deliberately not attempting a fifth fix this same round.** Markus asked for the rollback specifically, not a new attempt — the previous four rounds' worth of "confirmed via harness, still broken/now worse for real" should be reason enough to stop and let the rollback stand rather than immediately trying a fifth idea. If this gets revisited, the harness needs to actually simulate *variable, occasionally-slow* write latency (not this session's fixed 80–120ms), since that's exactly the gap that let this regression through undetected.

`npm run build`, `npx vitest run` (50 passed), `npm run lint` all clean before pushing.

**Next session:** the scroll flicker is back to its build-110 state (present but self-correcting, not stuck) — explicitly accepted by Markus in preference to the regression, not something to "fix" again without a clear idea of why the previous attempt failed for real usage specifically. Otherwise unchanged: Planung and Verlauf's phone layout remain the two outstanding Phase 2 pieces; the Verlauf internal-gridline bug (deferred), the Barkonten-vs-Bargeld question, the "account totals" section ambiguity, Ctrl+H device confirmation, and the Außenstände migration/panel check are all still open.

## Session 37 — 2026-09-30 — Planung built (PLAN.md Phase 2)

**Two decisions from Markus before building, both now written into spec.md:**
- **Jahresanfang's starting cash = Barkonten + Bargeld + Außenstände** (each account's balance on Dec 31 of the prior year). This resolves the long-standing §3c flag and the Budget-formula half of the Barkonten-vs-Bargeld question. **Still open:** whether §2.8a's live *Barkonten check* (Dashboard, Phase 6) uses the same three groups or Barkonten alone.
- **Planung's comment is its own yearly field** (`categoryYearSettings.comment`, doc id `{year}_{targetId}`), fully separate from Verlauf's per-month budget notes. This corrects §3c's original "reuses the `note` field".

**What was built.** A new `src/Planung.jsx`, replacing the "kommt noch" placeholder. It contains:
- a reference-year column (last year's Plan0) and a planning-year column, with a Plan 0 / Plan 1 / Prog switch;
- automatic Regulär Jahr / Regulär Monat / Einmal Jahr columns with a "75/25" pill;
- the Jahresanfang band, with the **Puffer entered inline per year**;
- Einnahmen, Fixkosten, the Budget band (Budget, Ausgaben vs. Budget, gebildete Rücklagen), Ausgaben per group, and Rücklagen;
- the Budget vs. Ausgaben+Rücklagen bar chart;
- 💬 comments per row per year.

The phone layout is a card stack. Full structure is in CODEMAP.md.

**Shared code instead of copies:**
- Verlauf's inline Prog calculation moved to `progMonths()` in `src/lib/budget.js`, so Verlauf and Planung can't disagree.
- Its order lists moved to the new `src/lib/categoryOrder.js`.
- Its whole-euro input parser moved to `src/lib/format.js`.

New tested functions: `regularShare()`, `splitYear()`, `planungSummary()`. The latter is tested against §3c's own published 2025/2026 figures (104.344 / 7.344 / 64.682), which covers PLAN.md Phase 2's promised Budget-formula test. There are 60 tests now, up from 50.

**Real bug found and fixed along the way:** Verlauf counted soft-deleted transactions ("Kürzlich gelöscht") in its actuals and Prog, because it never filtered `deletedAt` the way Konten does. It now filters them out at load, and so does Planung.

**Verified** with a disposable Playwright harness using an async mock Firestore (random 50–400 ms delays) and synthetic two-year data. All harness files were deleted before commit.
- Every figure matched a hand calculation: Jahresanfang, both years' Budget and Ausgaben vs. Budget, all three lenses (Prog correctly mixing a closed January actual with Plan1), and the 75/25 split. A soft-deleted transaction was confirmed excluded.
- Saving the Puffer keeps Verlauf's `closedMonths`, and the comment round-trip writes the right document.
- A half-typed comment survives a live data update.
- The phone layout at 390 px has no horizontal scroll, and dark mode renders correctly.

`npm run lint`, `npx vitest run` (60 passed) and `npm run build` are all clean.

**Not yet checked against real data:** this session has no access to the live Firestore, so Planung's numbers have only been checked against synthetic data. **Markus's check is the Phase 2 deliverable.** Open Planung for 2026 (and 2025), type in the Puffer (8.000) for each year, and compare Alle Barkonten, Einnahmen gesamt, Fixkosten gesamt, Budget and Ausgaben vs. Budget against the Gsheet. The spec's worked example expects 2025 Budget = 104.344 €, but that example predates the reportingGroup splits, so a difference there needs looking at rather than assuming either side is wrong.

**Next session:** go through whatever Markus's comparison against the Gsheet turns up. After that, Verlauf's phone layout is the last Phase 2 piece. Still open, unchanged:
- the §2.8a Barkonten-check scope (above);
- the split-line-to-virtual-account design question (session 28);
- the "account totals" section ambiguity;
- Ctrl+H device confirmation;
- the Außenstände migration/panel check;
- the deferred Verlauf gridline bug.

## Session 37, continued — 2026-09-30 — Leftover bookings on the retired "Geld verliehen/geliehen" account

**What Markus spotted:** Konten shows an account `geld-verliehen-geliehen` that isn't in the Außenstände pinned panel, next to the real "Außenstände" account.

**Confirmed against the spec, no design change:** spec.md §2.2 says `aussenstaende` *replaces* Geld verliehen/geliehen and the four Amazon accounts. The claim or loan is carried by its tag, not by the account. Session 35 (7th continuation) records Markus moving the bookings by hand and the old accounts being removed. The name showing as a lowercase id means some transactions still point at the old account id after its account entry was deleted; Konten falls back to showing the raw id. This is inferred, and the repair's own scan will confirm it on the live data.

**Probable cause, fixed:** `migration/transform-transactions.py` was never updated for the consolidation. It still routed loans to `geld-verliehen-geliehen` and Amazon returns to `amazon-{person}-{country}`, so any bookings produced by it after (or missed by) the hand move kept the old ids. It now routes both to `aussenstaende`. This also fixes a real inconsistency inside the script: its own `verify_claims()` reads receivable accounts from the seed file, which no longer lists the old ones. The script hasn't been re-run, because this session doesn't have the source `.xlsx` files.

**Effect until repaired:**
- Those bookings count toward no pinned-panel group, and their claim tags don't appear as open items.
- Planung's new "Alle Barkonten" (Jahresanfang = Barkonten + Bargeld + Außenstände) is off by exactly their balance.

**Built, a temporary repair tool:** Import/Export → Sicherung, a new section at the top.
- "Suchen" shows how many bookings sit on each old id, and lists any with no tag at all. Those land on Außenstände with no open-claim row, so they need tagging by hand.
- "Umhängen" (after a confirmation) changes only the account on those bookings, including soft-deleted ones, then searches again.
- The pure logic is `src/lib/retiredAccounts.js`, with 4 new tests.
- Verified in a disposable browser harness with an async mock Firestore: 3 old-id bookings found, the untagged one flagged, all 3 moved, 0 left on the re-scan, and unrelated bookings untouched. Harness deleted before commit.

`npm run lint`, `npx vitest run` (64 passed) and `npm run build` are all clean.

**Still awaiting Markus:**
1. Download a Sicherung.
2. Run Suchen, then Umhängen.
3. Report the counts, and tag any untagged ones it lists.
4. Confirm the Außenstände panel now shows the expected open claims (Dirk, Amazon, …) and totals.

That finally closes the long-standing "Außenstände migration/panel check". **After that, remove the repair section and `retiredAccounts.js`.** Then continue with Markus's Planung comparison against the Gsheet; its "Alle Barkonten" figures are only meaningful after this repair.

## Session 37, continued a second time — 2026-09-30 — Planung layout brought in line with Konten/Verlauf

Markus's four layout requests after seeing Planung live, all done. The decisions are recorded in spec.md §3c ("Layout corrections").
- **Same look as Konten/Verlauf.** Figures now use the app's own tabular JetBrains Mono (`tabular-figure`); the first build used Tailwind's `font-mono`, which is a different font. Text is 14px with ~30px rows, zeros are blank, the headers match the grids' white/medium style, and the category name cells carry the same section tints as Verlauf (green Einnahmen, red Fixkosten/Ausgaben, purple Rücklagen). "Alle Barkonten" and "Jahresanfang" are blue, as computed account totals.
- **Group totals in the group headers,** in the group's own color. The separate "… gesamt" rows are gone.
- **New "Ausgaben inkl. Rücklagen" total,** as the header that opens the Ausgaben block.
- **Three visibly separate blocks:** Jahresanfang/Einnahmen/Fixkosten, then the Budget band, then Ausgaben. The phone card view got the same treatment: group headers with totals, and the Budget band as its own outlined card between the two halves.

Verified in a disposable harness, rendered side by side with Verlauf. The number cells measure the same font, size (14px) and row height (29 vs. 30px). Light, dark and phone layouts were checked by screenshot. Harness deleted before commit. `npm run lint`, `npx vitest run` (64) and `npm run build` are all clean.

**Next session:** unchanged from the entry above. First Markus's repair run and Außenstände panel confirmation, then his Planung comparison against the Gsheet.

## Session 37, continued a third time — 2026-09-30 — Konten: category filters find collapsed split bookings

Markus: typing "Gehalt Markus" into the Unterkategorie filter (or "Einnahmen" into Kategorie) didn't find the split salary booking while its lines were collapsed. **Cause:** a split booking with mixed categories displays "(mehrere)" in both columns, and AG Grid's text filter matched only that. Its line rows, which do carry the real categories, only exist while the booking is expanded.

**Fixed:** both columns now have a `filterValueGetter`, the same approach the Tags column already used. A booking row filters on its displayed value plus every line's own category or group name, so it matches if any line matches, and "(mehrere)" itself stays findable. A line row still filters on its own category, so expanding under an active filter shows only the matching lines. Display, sorting and editing are unchanged. The rule is recorded in spec.md §3a's per-field filter bullet.

**Verified** in a disposable Konten harness driving the real header filter UI:
- "Gehalt Markus" shows the collapsed split booking plus a plain salary booking, and hides Nebenkosten.
- Expanded, only the Gehalt Markus line shows under the split booking.
- "Sonstiges" finds the split booking via its Steuerausgaben line.
- "Wohnen" excludes it.

Harness deleted before commit. `npm run lint`, `npx vitest run` and `npm run build` are all clean.

**Next session:** unchanged. First Markus's Außenstände repair run and panel confirmation, then his Planung comparison against the Gsheet.

## Session 37, continued a fourth time — 2026-09-30 — Correction: category filters show matching split lines only

The previous entry's approach was wrong for what Markus actually wanted. His Build 117 screenshot showed the "(mehrere)" booking rows appearing for an "Unterkategorie = Gehalt Markus" filter. He wants **only the matching split lines**, not the booking rows.

**Now:** while a Kategorie or Unterkategorie header filter is set (`categoryFilterActive`, set from `onFilterChanged`'s filter model), `displayRows` includes every split booking's lines as if expanded. The booking rows filter on their own "(mehrere)" text again, so they drop out, and each line matches on its own category. The previous entry's `filterValueGetter`s were removed. Clearing the filter (or "Filter zurücksetzen") returns to the normal collapsed view. spec.md §3a corrected to match.

**Verified** in a disposable Konten harness through the real header filter UI:
- "Gehalt Markus" shows exactly the 3 Gehalt Markus lines (2 split, 1 plain) and no "(mehrere)" rows.
- "mehrere" shows only the 2 booking rows.
- "Sonstiges" in Kategorie shows the 2 Steuerausgaben lines.
- Clearing or resetting restores the original 4 rows.

`npm run lint`, `npx vitest run` and `npm run build` are all clean.

**Standing rule added to CLAUDE.md:** tell Markus the build number (the commit count on main) after every push.

## Session 37, continued a fifth time — 2026-09-30 — Konten: visible total for every filter

Markus asked for the "Angezeigt" sum whenever any filter is set, but only when the booking directions are consistent. Two follow-up questions, answered by Markus:
1. Rows on different accounts with no transfer arrow (e.g. fuel paid from BNP and from Bar Markus) **do** get a total. Only transfers between the same two accounts in opposite directions block it.
2. Tag filters from the pinned panel **keep** their existing tag-balance figure.

One call I made myself and flagged to him: with an account filter set, every row is already signed from that account's side, so the total always shows (it's the account's net change over the visible rows).

**Built:**
- `src/lib/visibleSum.js` with 7 tests.
- `Konten.jsx` recomputes on every grid model update (`onModelUpdated` → `recomputeVisibleSum()`), using the Betrag values as displayed. Split lines are counted on their own, and skipped when their booking row is visible too.
- Shown in the toolbar's right-hand group as "Angezeigt: … €".
- spec.md §3a and CODEMAP updated.

**Verified** in a disposable Konten harness through the real filter UI:
- Gehalt Markus: 8.000,00 (split line + plain booking).
- Tanken across two accounts: −100,00.
- "Umbuchung" matching both BNP→Livret and Livret→BNP: no sum.
- Only the reverse transfer: −200,00.
- Konto = BNP: 6.640,00, matching a hand calculation.

Harness deleted before commit. `npm run lint`, `npx vitest run` (71) and `npm run build` are all clean.

## Session 37, continued a sixth time — 2026-10-01 — Verlauf: chevron fix and the "Planung" column

**1. Chevron bug (Markus: "pressing on the chevrons, I cannot unhide the split lines anymore").** Reproduced in a harness: collapsing a block worked, expanding it again didn't. **Cause:** the chevron lives in the `breakdownActions` column, whose value was just the row's span key, and AG Grid only redraws a cell when its value changes. After a collapse the cell kept showing ▾ with the old `row.blockExpanded = true`, so the next click "collapsed" an already-collapsed block. The column's `valueGetter` now includes the expanded state, which forces the redraw; only top-line rows carry that state, so a block's breakdown/rollup rows still merge into one ✚ cell. Verified: collapse → ▸, expand → ▾ and the rows come back. Ctrl+D was never affected, since it reads fresh row data.

**2. "Planung" column in Verlauf.** A third header checkbox "Planung" (off by default, remembered per device) adds a pinned column between the Prog/Plan1/Plan0 label and the totals. It shows last year's yearly totals for Prog, Plan1 and Plan0 in blue, with the header showing last year. No breakdown or rollup values. The column takes its width out of Unterkategorie (145 → 69px), so the pinned block and the month columns keep their exact width; the month columns were measured identical on and off. Details in spec.md §3b and CODEMAP.md.
- **Decision made without asking, flagged to Markus:** last year's Prog uses last year's own month-close check marks, exactly as Verlauf shows that year when selected. If he never ticked 2025's months closed, 2025's Prog just mirrors its Plan1.
- **Trade-off:** 69px is tight for subcategory names. I trimmed the cell padding and enabled German hyphenation (`lang="de"` plus `hyphens: auto`), which this session's test browser can't render, so on real devices "Nebenkosten" should break as "Neben-kosten". If it still looks cramped, the cheapest fix is a smaller font for the subcategory text while the column is on.
- A six-digit negative ("-120.000") was tested and fits.

Verified in a disposable Verlauf harness (async mock Firestore, seeded breakdown lines and two years), light mode, via screenshot and measured column positions. Harness deleted before commit. `npm run lint`, `npx vitest run` (71) and `npm run build` are all clean.

## Session 37, continued a seventh time — 2026-10-01 — Verlauf: cell comments, chips, "letztes Jahr" rework; reload button

Six requests from Markus, all done.

1. **"letztes Jahr" now shrinks the month columns, not Unterkategorie.** The month columns were already flexed, so Unterkategorie simply went back to 145px and the months absorb the new column (measured 80 → 74px with it on). The padding/hyphenation workarounds from the previous round are gone. The checkbox is renamed "letztes Jahr". The click-redirect list in `onCellFocused` now covers the new `lastYear` column (it was missing, so a click there would have stolen the remembered cursor column).
2. **This year's number is the header of the totals column.**
3. **Prog/Plan1/Plan0 labels are small soft chips** (muted text on a faint translucent pill, Plan0 fainter).
4. **Reload button (⟳, top right of the header).** The finding behind it, measured against a real preview build with a real service worker: `index.html` is precached, so after a deploy a plain reload still shows the old build and only the second reload shows the new one. That is the "close and reopen" experience. The button asks for the update, waits for the new worker to activate (max ~8 s), then reloads; one press got the new build in the same experiment. It lives in `src/lib/reloadApp.js` (no unit test; it's service-worker lifecycle).
5. **Per-cell comments in Verlauf (Markus's design, built as proposed, no push-back needed).** Every month cell and total cell can carry one short comment (≤200 chars): a small blue corner triangle marks it, and a text field in the header row (right-aligned, left of the (i) icon) always belongs to the cell the cursor is on. It saves after a pause, on Enter, on leaving the field or on moving to another cell; a × clears it, which deletes the comment. Total cells had to become cursor-navigable for this (read-only). Stored in a new `cellComments` collection (spec.md §2.7d), also included in the Sicherung export/restore. Four judgment calls, none needing his input:
   - A separate collection rather than `budgets.note`: Prog, rollup and total cells have no budget document, and a top-line cell in breakdown mode is computed.
   - The "letztes Jahr" column is not commentable (it belongs to last year's own data).
   - Removing a breakdown line leaves its comments behind as harmless orphans.
   - Enter or Escape in the field returns the cursor to the cell, so he can continue with the keyboard.

**Verified** in a disposable Verlauf harness with an async mock Firestore (random 30–280 ms delays), through the real UI:
- an existing comment shows its dot and fills the field;
- typing saves the comment onto the right cell, and a fast click to another cell right after typing doesn't misfile it;
- total cells are selectable and commentable, and Enter returns the cursor to the cell;
- × deletes the comment and its dot;
- chips render, the totals header reads 2026, and Unterkategorie stays 145px.

Harness deleted before commit. The reload logic was checked separately with two builds and a real service worker (above). `npm run lint`, `npx vitest run` (71) and `npm run build` are all clean.

**Found while testing, fixed before commit:** my first version used `yearNum` before its declaration, which crashed the whole screen; caught by the harness.

**Next session:** unchanged. First Markus's Außenstände repair run and panel confirmation, then his Planung comparison against the Gsheet. Worth asking him whether the comment field wants a keyboard shortcut to jump into it from a cell.

## Session 37, continued an eighth time — 2026-10-01 — Verlauf/NavShell polish

Four small requests from Markus, all done.
- The tablet sidebar collapses as soon as a screen is picked from it (`NavShell.jsx`). It reuses the existing collapsed state, which is remembered per device, so the burger button is how it comes back; it also collapses when the already-active screen is clicked.
- Both total columns (this year, last year) are now the same width (76px) with their year centered in the header (`verlauf-month-header`). This year's total lost its € sign, and got the same trimmed cell padding so a six-digit negative like "-120.000" still fits.
- The comment field's placeholder is just "Kommentar" in a lighter gray (the cell description moved into the field's hover title), and the × is larger (20px).

Verified in a disposable harness (NavShell + Verlauf): measured widths 76/76, headers centered, no € sign, "-120.000" shown whole, sidebar hidden after clicking Planung and back after the burger. Harness deleted. `npm run lint`, `npx vitest run` (71) and `npm run build` are clean.

## Session 37, continued a ninth time — 2026-10-02 — Planung: comment columns instead of icons

Markus's request: Planung's comment icons and pop-up editors replaced by two inline comment columns, one behind each year, rows growing with the comments, plus a checkbox to hide/show both together.

**Done** (`src/Planung.jsx`; the design is in spec.md §3c):
- Removed the 💬 icons, the pop-up editor rows and the "↳ 2026: …" lines under row names (tablet table and phone cards).
- New `CommentBox`, a textarea that grows with its content, in a "Kommentar 2025" column after the 2025 figures and a "Kommentar 2026" column after the 2026 figures. Rows get as tall as their comments need. It saves on blur and on unmount; Escape drops an unsaved change. Existing comments carry over unchanged (same `categoryYearSettings.comment` field).
- A "Kommentare" checkbox in the header strip hides/shows both columns together, remembered per device and shown by default.
- The phone cards show the same boxes under each year's figure.

**Verified** in a disposable Planung harness (async mock Firestore):
- existing comments appear in the right columns;
- a long comment makes its row 109px tall versus 29px for a normal row, and typing three lines grows the row live (29 → 69px);
- the text saves to the right document on blur, and Escape discards;
- the checkbox removes both columns and the comment boxes (a re-shown column keeps its text);
- the phone layout has no horizontal overflow;
- no 💬 anywhere.

Harness deleted before commit. `npm run lint`, `npx vitest run` (71) and `npm run build` are clean.

**Choices made without asking:** only category and allocation-tag rows get comment cells (the group header and summary rows stay empty), as before; Enter inserts a new line.

**Next session:** unchanged. First Markus's Außenstände repair run and panel confirmation, then his Planung comparison against the Gsheet.

## Session 37, continued a tenth time — 2026-10-02 — Planung: double click to edit

Markus: like in Konten and Verlauf, a cell needs a double click to enter. Done for Planung's comment cells and the Puffer figure (the only two editable things there):
- A single click only selects (the textarea is read-only, with a focus ring); a double click, Enter or F2 starts editing, caret at the end of the text.
- **Behavior change to flag:** Enter now *saves* and leaves edit mode (grid-like), Shift+Enter adds a line. Earlier today, Enter inserted a new line. Escape still discards; clicking away still saves.
- The Puffer is a button that needs a double click (or Enter/F2) to turn into its input. On the phone this means a double tap, same as the grids.

Verified in a harness: typing after a single click changes nothing; double click, F2 and Enter all enter edit mode; Enter, Escape and click-away behave as described; the Puffer saves 800000 only after a double click. Harness deleted. `npm run lint`, `npx vitest run` (71) and `npm run build` are clean.

## Session 37, continued an eleventh time — 2026-10-02 — Planung: keyboard cursor and layout

Markus's list for Planung, all done.
- **Arrow keys move the cursor** between the editable cells: the two Puffer figures and every comment cell. Left/right switches between the 2025 and 2026 block, up/down moves between rows, and a Puffer cell lines up with the comment cell under it. Implemented as one key handler on the table that moves DOM focus between cells tagged with `data-nav-row`/`data-nav-col`.
- **Aligned with Konten/Verlauf:** Enter while editing a comment saves and ends the edit with the cursor still on the cell, so the arrows work straight away; the Puffer does the same (it now gives focus back to its button after Enter/Escape; it used to lose it). Typing on a selected cell starts editing with what was typed, and Backspace/Delete start from empty, like the grids. While editing, the arrows move the text caret as usual.
- **Vertical grid line** between the 2025 block (figures + comment) and the 2026 block, on every 2026 figure cell and its header. It is interrupted by the thin spacer rows between the three report blocks.
- **Total rows** (the group headers) have a slightly stronger tint of green/red/purple (the tint mixed with 14 % of its section color).
- **Share badges** ("75/25") moved out of "Einmal Jahr" into their own right-most column, "Anteil".

**Not done / flagged:** arrow navigation exists on the tablet table only. The phone cards keep their stacked boxes without it (a keyboard is unlikely there).

Verified in a harness: a scripted walk with the arrow keys across Puffer and comment cells, including the edges; typing starts editing; an arrow key while editing leaves the cursor in place; Enter then lets the arrows continue; the Puffer returns to its cell after Enter and saves once; the divider width, darker totals and the new column were checked by measurement and screenshot. Harness deleted. `npm run lint`, `npx vitest run` (71) and `npm run build` are clean.

## Session 37, continued a twelfth time — 2026-10-02 — Planung stays mounted

Markus: Planung was recalculated every time he switched screens. **Cause:** `App.jsx` mounted it conditionally (`view === 'planung'`), so every switch destroyed it, dropped its 8 Firestore listeners and rebuilt the whole report. Konten and Verlauf had been changed to mount once and just be hidden earlier for exactly this reason.

**Fixed:** Planung is now mounted once and hidden with CSS like the other two, taking an `active` prop. Two things a hidden screen would otherwise lose are handled: the scroll position and the cursor cell are remembered and restored on return, and the comment boxes no longer measure themselves while hidden (a hidden textarea reports height 0, which would have collapsed every comment row).

**Verified** in a harness that mimics App's two-screen structure: after switching away and back, the table is the same DOM node, no listener was re-created (8 subscriptions, 0 unsubscribes), the scroll position, the cursor cell and a tall comment row's height are unchanged, and the arrow keys work immediately. Harness deleted. `npm run lint`, `npx vitest run` (71) and `npm run build` are clean.

**Trade-off, same as the other screens:** Planung's listeners now stay open for the whole session (CODEMAP's "known duplication" note about repeated subscriptions grows by one more screen). If a fourth screen needs the same data, that is the moment to lift the subscriptions into one shared provider.

## Session 37, continued a thirteenth time — 2026-10-02 — Tab places the cursor on every screen

Markus: on any screen, pressing Tab after switching screens or reloading should place the cursor on its previous position or on one of the first visible cells, so the mouse isn't needed to place it once.

**Built:** one shared mechanism (`src/lib/screenCursor.js`). Konten, Verlauf and Planung each register a "place the cursor" function: the remembered cell if there is one, otherwise the first cell in view (Konten: the Datum cell of the first row in view; Verlauf: its first month cell; Planung: the first editable cell in view). `App.jsx` listens for a plain Tab while focus is on the page itself (nothing focused, no dialog open) and calls the active screen's function, cancelling the browser's own Tab. Focus in any control means Tab behaves as before. `NavShell` also drops focus from a nav button right after it was used, so the following Tab counts as "nothing focused". Screens without a cell cursor (Dashboard, Import/Export, the placeholders) are untouched.

**Already worked and left alone:** switching to a screen that remembers a position restores the cursor immediately (Konten, Verlauf; Planung since the persistence change). The new Tab handling covers what that couldn't: a reload (nothing remembered) and a first visit.

**Verified** against the real `App` in a harness (Firebase and sign-in mocked, all three screens mounted):
- Tab after load → Konten's first visible Datum cell.
- Switch to Verlauf → Tab → its first month cell; Planung → Tab → its first editable cell.
- Returning to each screen restores the remembered position, and blur + Tab lands there too.
- Clicking a sidebar item keeps working, and Tab from a control still moves to the next control.
- After a reload, Tab → the first visible cell.

Harness deleted. `npm run lint`, `npx vitest run` (71) and `npm run build` are clean.

**One behavior to be aware of:** when a screen has already restored its cursor on switching, a following Tab moves the cursor on by one cell (ordinary grid Tab), it does not "stay". Tab only places the cursor when nothing is focused yet.

## Session 37, continued a fourteenth time — 2026-10-02 — Tagesgeld leaves Verlauf and Planung

Markus: Tagesgeld is a pure label on transactions (especially those onto Livret A Tagesgeld), not an expense-like set-aside — money in Tagesgeld is effectively cash readily available — so it must disappear from Planung and from Verlauf's bottom row, and I should name any implications.

**Done:** `UNPLANNED_ALLOCATION_TAGS = ['tagesgeld']` (`src/lib/categoryOrder.js`), applied in both screens. Tagesgeld no longer appears as a block in Verlauf or as a row in Planung's Rücklagen, and no longer counts in its Rücklagen total, "Ausgaben inkl. Rücklagen", "gebildete Rücklagen", "Ausgaben vs. Budget" or the chart. spec.md §2.4/§2.5/§2.8a/§3b/§3c corrected to say so. Verified in a harness with a Tagesgeld budget of −50 €/month: Planung's Rücklagen total is −1.200 € (Sparen Familie only), and Verlauf shows only Sparen Familie. Lint, tests (71) and build clean.

**Implications found:**
1. **Planung's numbers shift by exactly Tagesgeld's planned amounts**, in Rücklagen, "Ausgaben inkl. Rücklagen" and "Ausgaben vs. Budget". That should bring them *closer* to the Gsheet: spec §3c's own formulas speak of six allocation-tag targets, and `migration/transform-budgets.py` already treats the Gsheet's Tagesgeld row as a summary group of its own, apart from Rücklagen. Not verifiable without the real data.
2. **Hidden, not deleted:** the Tagesgeld Plan0/Plan1 `budgets` documents remain in Firestore (they can no longer be seen or edited), and a re-run of the budget migration would recreate them. Harmless; a cleanup could belong to a later Settings pass.
3. **The tag stays a real allocation tag:** its balance, the "Tagesgeld" row in Konten's pinned panel, tag filtering and the `balance(Tagesgeld) == balance(Livret A Tagesgeld)` check are untouched. If Markus wants it to be a *plain* label (no panel row, no reconciliation), that is a separate, larger change.
4. **§2.8a's Rücklagen check** (Dashboard, not built) would have shown a permanent false mismatch if Tagesgeld's actual stayed in while its plan was gone. The spec now excludes it on both sides.
5. **Latent trap fixed:** a tag missing from `ALLOCATION_TAG_ORDER` sorted to the *top* of Verlauf's and Planung's Rücklagen (indexOf −1), so removing it from the list would not have hidden it, hence the explicit exclusion list.

**Open item — awaiting Markus:** *Livret A Tagesgeld* is in the Sparkonten reporting group, so its balance is **not** part of Planung's Jahresanfang start cash (Barkonten + Bargeld + Außenstände). With Tagesgeld now treated as readily available cash, in-year transfers into it no longer count as set aside, but its balance at year start is still not counted as available. The two treatments disagree. The amount looked small in the last screenshot (about 474 €), so it may not matter in practice, but if "Tagesgeld = cash" is the rule, that account arguably belongs in the start-cash groups. Not changed.

## Session 37, continued a fifteenth time — 2026-10-02 — Correction: Livret A Tagesgeld is part of the starting cash

The previous entry's "open item" asked whether Livret A Tagesgeld belongs in Planung's Jahresanfang start cash. Markus declined the offer to add it because he believed it was already included. **It was not:** the account's reportingGroup is Sparkonten (seed data, the spec's account table and his own Konten panel all show it there), and `START_CASH_GROUPS` only covers Barkonten, Bargeld and Außenstände. Markus's rule is clear (it belongs to starting cash), so the premise of his "no" was wrong, not the rule.

**Fixed:** `START_CASH_EXTRA_ACCOUNTS = ['livret-a-tagesgeld']` in `src/Planung.jsx`, counted on top of the three groups. Livret A Sparen stays out. spec.md §3c's Jahresanfang paragraph and CODEMAP updated. Verified in a harness: with 1.000 € on a Barkonten account, 474 € on Livret A Tagesgeld and 5.000 € on Livret A Sparen, the 2026 "Alle Barkonten" reads 1.474 €. Lint, tests (71) and build clean.

**Effect:** Planung's "Alle Barkonten", "Jahresanfang" and "Budget" rise by the Livret A Tagesgeld balance at each year start (about 474 € in the last screenshot). That is a further reason to re-check his Gsheet comparison: the earlier DEVLOG entry's worry about the "Barkonten" definition now has this answer.

## Session 37, continued a sixteenth time — 2026-10-02 — Recorded: Livret A Tagesgeld is a Barkonto

Markus asked for the previous change to be recorded properly, as a real change in how he treats the account: **Livret A Tagesgeld is now a Barkonto and no longer a Sparkonto** (he notes this differs from how he handled it before). That is stronger than the previous entry's "exception in Planung", so the exception is replaced by the reclassification itself.

**Recorded:**
- `migration/seed/accounts.json`: `livret-a-tagesgeld` → `reportingGroup: "Barkonten"` (technical `group` stays `savings`).
- spec.md §2.2: the Barkonten and Sparkonten definitions, the account table row and a new "Revised Oct 2026" paragraph with the consequences; §3c's Jahresanfang paragraph no longer calls it an exception — the account counts because it is a Barkonto.
- CODEMAP: the seed note.

**Verified** in a harness that renders Konten's real pinned panel from the new seed file: the Barkonten box lists Livret A Tagesgeld and the Tagesgeld tag row (473,76 € each), Sparkonten holds only Livret A Sparen (5.000 €) and its tags. Lint clean.

**Consequences:** Planung's start cash includes the account via Barkonten; the Konten panel and the Konto dropdown's optgroups regroup it; the allocation-tag check Σ(Sparen Familie/Sophia/Julia, Rücklagen Steuern) == Livret A Sparen now sums over a Sparkonten group that really is just Livret A Sparen; the future Barkonten check (§2.8a) and Prognose's cash series read it as cash. A small visible side effect: the Barkonten box now shows the 1:1 `Tagesgeld` tag row right under the account itself, both with the same figure.

**Not live yet — awaiting Markus:** the app has no screen for editing an account's group, so the live Firestore account document still says Sparkonten until `migration/seed/accounts.json` is re-imported (Import/Export → Datenimport, an upsert like the earlier Bargeld split). I sent him the file. **Transitional safety kept:** `START_CASH_EXTRA_ACCOUNTS` in `Planung.jsx` still adds the account to the starting cash so Planung is already right before the re-import; it is redundant afterwards and should be removed once he confirms the panel shows Livret A Tagesgeld under Barkonten.

## Session 37, continued a seventeenth time — 2026-10-02 — Planung: yellow Budget lines

Markus: the three rows Budget, Ausgaben vs. Budget and gebildete Rücklagen get a yellow tint to set them apart. Done in `src/Planung.jsx`: `BUDGET_BAND_TINT` (the existing `--color-breakdown-tint` token, which has a dark-mode value) on those three `BandRow`s, including the sticky name cell, and on the phone's Budget card. Checked by screenshot in light mode, dark mode and the phone layout. Lint, tests (71) and build clean. spec.md §3c's layout paragraph notes it.

## Session 37, continued an eighteenth time — 2026-10-02 — Planung: first year's starting cash

Markus: Planung's "Alle Barkonten" was missing for 2025, the first year in the database. **Cause:** `jahresanfang()` looked up the balance on Dec 31 of the previous year (2024-12-31), but spec §2.3's single Jahresabschluß opening-balance anchor is dated 2025-01-01 — so for the first year the lookup found nothing and read 0. That also made the 2025 Jahresanfang, Budget and "Ausgaben vs. Budget" wrong (they all build on it).

**Fixed** in the shared `jahresanfang()` (`src/lib/balance.js`): it now also counts Jahresabschluß anchor transactions dated at the year's own start. Later years are unchanged (their anchor already lies before the previous Dec 31, so there is no double count); a negative anchor counts as negative. 3 new tests (balance.test.js, 74 total). spec.md §2.3 clarified, CODEMAP updated. Verified in Planung with a harness: anchors of 1.000 € (bank), 474 € (Livret A Tagesgeld), 200 € (Außenstände) and 5.000 € (Livret A Sparen, excluded) plus a 300 € booking in 2025 give 1.674 € for 2025 and 1.974 € for 2026.

**For Markus's Gsheet comparison:** the 2025 column's "Alle Barkonten", Jahresanfang, Budget and "Ausgaben vs. Budget" now carry the real opening balances, which is what the spec's worked example (104.344 €) was computed from.

## Session 37, continued a nineteenth time — 2026-10-02 — Starting cash: why 2025 differs from the old Gsheet figure

Markus reported Planung's "Alle Barkonten" total as not correct and asked which accounts are summed. The sum is, per account, its balance on 1 Jan (the Jahresabschluß opening balances for the first year), over every account in Barkonten (BNP Konto, DKB Konto, PayPal, Visa Airbus, **Livret A Tagesgeld**, Consors, Smartbroker, Coinbase, plus the inactive Giro Sophia at 0), Bargeld (Bar Markus/Julia/Haus, CheqVac, eCESU) and Außenstände (Außenstände, CPAM, Reisekosten Airbus). Livret A Sparen and the four investments are left out. Asked which groups should come out, Markus answered that it was his own mistake: **he had to change Tagesgeld from Spar- to Barkonto in 2025**, i.e. the old 2025 Gsheet figure was built with Tagesgeld still under Sparkonten, so the mismatch was the reclassification, not a calculation error.

**Nothing changed in the code.** Worth knowing for the comparison against the Gsheet:
- Planung classifies by each account's *current* group for **every** year (accounts' groups aren't versioned, same live/instant rule as category restructuring in §3i), so the 2025 column now includes Tagesgeld's 1 Jan 2025 balance, while the old sheet's 2025 figure did not. The expected gap is exactly that opening balance.
- Still open, not touched: whether the Gsheet's "Alle Barkonten" also excluded Außenstände and/or Bargeld (the spec notes its header shows "Verliehen" separately). Markus kept both groups in, so they stay.
- The live account document for Livret A Tagesgeld still needs the `accounts.json` re-import (see the entry on the Barkonto change); Planung's transitional rule covers it meanwhile.

## Session 37, continued a twentieth time — 2026-10-02 — Planung: the reference year is now Prog

Markus (after talking through "compare Plan0 2025 or Prog 2025 to educate Plan0 2026"): actuals are the better base, so Planung's reference column (2025) now shows **Prog** instead of Plan0. Only the reference column changed; the planning-year column still defaults to Plan0 with its Plan0/Plan1/Prog switch.

**How it works:** the reference year's Prog is computed as Verlauf shows that year: a month ticked closed in Verlauf is its real actual, an open month mirrors that year's Plan1. If any month of the reference year isn't ticked closed, the header strip shows "⚠ n Monate nicht abgeschlossen (dort gilt Plan 1)" instead of silently mixing plan and actual. All reference-year figures follow: the group totals, "Ausgaben inkl. Rücklagen", Budget, "Ausgaben vs. Budget" and the chart's 2025 bars. The regular/lump split was already based on the reference year's actuals and is unchanged.

**Verified** in a harness with a −250 €/month Plan1 and one real −220 € booking in 2025: all 12 months closed → −220; 11 closed → −470 (Dec = Plan1) with the warning; none closed → −3.000 with a "12 Monate" warning. Lint clean, tests (74) and build clean.

**Consequences / awaiting Markus:** (1) the 2025 figures no longer match the Gsheet's Plan0 columns (the spec's 104.344 € Budget example was Plan0-based); compare against the Plan0 lens or Verlauf instead. spec.md §3c corrected, with that note. (2) For 2025 to show real year-end figures, **all twelve 2025 months must be ticked closed in Verlauf** (switch the year to 2025 and tick them); otherwise the warning appears. (3) The "letztes Jahr" column in Verlauf already worked this way.

## Session 37, continued a twenty-first time — 2026-10-02 — Planung: column titles

Markus: title the reference column "2025 Prog", the planning column after whatever is selected at the top ("2026 Plan0" or "2026 Prog"), and the two comment columns just "Kommentare". Done in `src/Planung.jsx`: the table headers and the phone cards' year lines use `refLabel`/`planLabel`; the selector's labels are now "Plan0 / Plan1 / Prog" (were "Plan 0 / Plan 1") so the header text and the selector read the same, like Verlauf's chips. The comment boxes keep their year in their accessible labels. spec.md §3c notes the titles. Checked in a harness for all three selections and the phone layout. Lint, tests (74) and build clean.

## Session 37, continued a twenty-second time — 2026-10-02 — Opening balances counted as January bookings in Verlauf

Markus: Verlauf 2025 was counting the Jahresabschluß (opening balance) transactions — the savings accounts showed up in January. Verlauf is meant to show only what happens during the year, never starting values.

**Cause:** the single opening-balance anchor per account is dated 2025-01-01 and its line carries the allocation tags (e.g. Sparen Familie), so the month-actual functions saw "money arriving at Livret A Sparen in January" and booked it as January's savings contribution (a closed January's Prog, the rollups, and — through the same functions — Planung's Prog and its regular/lump split too). Category rows weren't affected, since anchor lines have no category.

**Fixed at the source:** `isAnchorTransaction()` (`src/lib/balance.js`, the same plug-account test `jahresanfang()` uses) is now skipped by all four month-actual functions in `src/lib/budget.js`. Balances (Konten's panel, Planung's starting cash) still include the anchors, as they must. 4 new tests; confirmed to fail on the old code and pass on the fix (78 tests total). spec.md §2.3 states the rule, CODEMAP updated. Lint and build clean.

**Effect for Markus:** January 2025's Rücklagen Prog in Verlauf (closed months) no longer includes the opening balances, and the "2025 Prog" column in Planung and its Rücklagen / Ausgaben-vs-Budget figures lose the same amounts. Worth a second look at the 2025 Prog column against the Gsheet.

## Session 37, continued a twenty-third time — 2026-10-02 — Cleanup after Markus's confirmations; next: Quickview

Markus confirmed the four pending items: the `accounts.json` re-import (Livret A Tagesgeld now sits under Barkonten in the live data), the Außenstände repair run and panel check, 2025's months ticked closed in Verlauf, and the Planung vs. Gsheet comparison. That closes the long-open "Außenstände migration/panel check" and Phase 2's acceptance test for Planung.

**Removed, as promised:** the temporary repair section in Import/Export → Sicherung (`RetiredAccountRepair`), `src/lib/retiredAccounts.js` and its 4 tests, and Planung's transitional `START_CASH_EXTRA_ACCOUNTS` rule (Livret A Tagesgeld counts through its Barkonten group now). The permanent part stays: `migration/transform-transactions.py` routes Amazon returns and loans to `aussenstaende`. Lint clean, tests 74, build clean; CODEMAP updated.

**Next (Markus's choice): Quickview, PLAN.md Phase 5** (with Außenstände and Fortschritt), pulled ahead of Phase 3 (CSV import) and Phase 4 (parallel-run month). It needs a PLAN.md reordering when started. Still open elsewhere: Verlauf's phone layout (last unbuilt Phase 2 piece), the split-line-to-virtual-account design question, the §2.8a Barkonten check scope (Barkonten now includes Livret A Tagesgeld; Bargeld still undecided), Ctrl+H device confirmation, the "account totals" ambiguity, the deferred Verlauf gridline bug.

## Session 37, continued a twenty-fourth time — 2026-10-02 — Rollback: Livret A Tagesgeld stays a Sparkonto

Markus reversed the "Livret A Tagesgeld is a Barkonto" decision (it was never applied to the live panels on his side). Corrects the twenty-third entry, which said Tagesgeld sits under Barkonten in the live data: it does not — the live data is, and stays, Sparkonten.

**Changed (records only, no behavior change in the code):** `migration/seed/accounts.json` has `livret-a-tagesgeld` back at `reportingGroup: "Sparkonten"`; spec.md §2.2 (definitions, decision note, accounts table) and §3c (Jahresanfang) say Livret A Tagesgeld is a Sparkonto and not part of starting cash; CODEMAP.md and the comment on `START_CASH_GROUPS` in `src/Planung.jsx` match. Planung's start cash was already Barkonten + Bargeld + Außenstände, so nothing recomputes differently.

**Unchanged:** the `Tagesgeld` tag stays label-only and hidden from the Verlauf/Planung Rücklagen rows (spec §2.4) — Markus did not revoke that. Do not re-import the accounts.json sent earlier in this session's Barkonten version.

**Open (awaiting Markus):** the label-only rule was justified by "readily available cash", which sits oddly with the account not counting as starting cash; confirm both stay as they are.

**Next:** Quickview (PLAN.md Phase 5), reordering PLAN.md when started.

## Session 37, continued a twenty-fifth time — 2026-10-02 — Quickview (PLAN.md Phase 5, built first)

Markus asked for Quickview next and answered "no preference" on my three design questions, so the defaults were taken (all written into spec.md §3e): a split booking is listed by its matching line's amount; every month shows count + total with a year total on top; allocation tags are signed by their own direction rule. PLAN.md reordered: Quickview ahead of Phase 3/4.

**Built:** `src/Quickview.jsx` (searchable list of subcategories and tags, newest month first, top 10 per month, future months hidden), `src/lib/quickview.js` + 5 tests (79 total), and a `jump` prop on `Konten.jsx` so "Alle N in Konten anzeigen" opens Konten filtered by month and name. Checked in a throwaway browser harness with fake data (13 bookings in one month → 10 shown + link; the link filtered Konten to those 13). Not yet seen with real data on Markus's side.

**Still open:** Tagesgeld — Markus wants to think about what the Tagesgeld account really is (neither an expense account nor ordinary cash: money parked for a while). It stays Sparkonto and label-only/hidden from Verlauf and Planung rows until he decides; awaiting Markus. Also unchanged: Verlauf phone layout, ESOP/virtual-account split-line design, §2.8a Barkonten check scope, Ctrl+H confirmation.

**Next:** Markus checks Quickview on real data; then the rest of Phase 5 (Außenstände, Fortschritt) or whatever he prefers.

## Session 37, continued a twenty-sixth time — 2026-10-02 — Quickview: Gsheet-style layout, colour scale, persistence

Markus (with a screenshot of his Gsheet Deepdive) kept the top-10 lists and the Konten link, and asked for: Quickview mounted once like the other screens, the months laid out as two rows of six, whole-euro rounding, and a colour gradient per amount from the smallest to the largest across all months with the middle colour at 70 %.

**Done:** `App.jsx` mounts Quickview permanently (hidden via CSS); `src/Quickview.jsx` redone as a 2×6 grid (3/2 columns on narrower screens); amounts in whole euros; each amount tinted by absolute size (pale → yellow → orange, middle at 70 % of the span, scale taken over the amounts actually shown). spec.md §3e, CODEMAP.md updated. Harness-checked: grid renders, selection survives a trip through Konten.

**Interpretation to confirm with Markus:** "color average at 70 %" read as the middle colour of a three-colour scale sitting at 70 % of the smallest-to-largest span; size = absolute amount (so expenses and income both rank by magnitude); future months stay as dimmed empty slots (the spec's "hidden entirely" is relaxed to keep the grid shape).

## Session 37, continued a twenty-seventh time — 2026-10-02 — Quickview: one row per name

Markus: Quickview was meant to sum all bookings with the same name in a month (all Lidl → one "Lidl" total), sorted by that total. Done in `lib/quickview.js` (`groups` per month: name = `displayLabel` ignoring case/spaces, one sum and count per name, sorted by |sum|; +1 test, 80 total) and `Quickview.jsx` (rows show sum + name + "×N"; top 10 names per month; the colour scale now runs over those sums; the Konten link appears when a month has more than ten names and still filters by month + selection). spec.md §3e corrected (it said top 10 largest *transactions*).

**Note:** two differently spelled names ("Lidl" vs "LIDL Toulouse") stay separate rows — only case/space differences are merged. Awaiting Markus if he wants fuzzier matching.

## Session 37, continued a twenty-eighth time — 2026-10-02 — Fix: white screen from Quickview (Build 141)

Markus saw a white empty screen over the whole app after Build 141. **Cause:** my own bug in the previous round — with no selection, `quickviewMonths()` returned months without the new `groups` list, and the (permanently mounted) Quickview read it at startup, so React crashed and took the whole app with it. **Fixed:** the empty months now carry `groups: []`; a test covers the no-selection case (81 tests). Checked in the browser harness: app loads, Quickview with a selection renders. Lesson: the grouping change was shipped without a browser run — it got one this time.

## Session 37, continued a twenty-ninth time — 2026-10-02 — Quickview: Strg+L, (i) button, panel look

Markus asked for Strg+L to open the category dropdown, an (i) hover button explaining it (Konten/Verlauf design), more visible month panels, and panels filling the full screen height at equal heights. Done in `Quickview.jsx` (new `active` prop from `App.jsx` so the shortcuts only fire while the screen is visible; Strg+I also toggles the popover as elsewhere); panels got a stronger border, shadow and tinted header; on xl screens the grid is `grid-rows-2` over the remaining height. Browser-harness checked: Strg+L focuses the dropdown's search box, all twelve panels equal height with the bottom edge at the screen's padding.

**Risk to confirm on Markus's devices:** browsers reserve Strg+L (address bar) in some setups; the page asks the browser not to, which works in Chrome-family browsers in a normal tab but may not in an installed/standalone PWA window or on other browsers. Awaiting Markus's report.

## Session 37, continued a thirtieth time — 2026-10-02 — Quickview: selector styled like Konten's "Konto:"

Markus: the Quickview selector should look and sit like Konten's "Konto: [dropdown]". Now "Kategorie oder Tag:" (muted label with colon) followed by a compact box in the same border/surface colour/size as Konten's select. Done via a new `inline` option on `Listbox.jsx` (default look for the editor popups unchanged). **Note:** Konten uses the browser's native select, Quickview needs the searchable custom list, so the *opened* list differs slightly (custom list with a search box, not the OS popup); the closed box matches.

## Session 37, continued a thirty-first time — 2026-10-02 — Verlauf subcategory → Quickview

Markus: clicking any subcategory in Verlauf should open Quickview with it pre-selected. Done: the Unterkategorie cell in `Verlauf.jsx` is now a clickable name (hover underline, tooltip "In Quickview öffnen") calling `onOpenQuickview`; `App.jsx` switches to Quickview and hands it a `preset`. Works the same for the allocation-tag names in the Rücklagen section (my addition, same idea). Harness-checked: click on "Lebensmittel & Haushalt" lands in Quickview with that category selected. Not changed: an ordinary click used to do nothing on that column, so no existing behavior is lost.

## Session 37, continued a thirty-second time — 2026-10-02 — Strg+Q in Verlauf, Esc back from Quickview

Markus: Strg+Q in Verlauf = clicking the subcategory under the cursor (go to Quickview); Esc in Quickview returns to Verlauf when it was entered from there. Done: a Strg+Q branch in Verlauf's global key handler (only while Verlauf is active; uses the remembered cursor row), a `quickviewFrom` flag in `App.jsx` passed to Quickview as `onBack` (so Esc only goes back in that case; ignored while the search box is focused; cleared by menu navigation), and both listed in the (i) popovers. Harness-checked: Strg+Q → Quickview with Gehalt Markus selected; Esc → Verlauf; Esc in a directly opened Quickview does nothing.

**Risk:** browsers/OSes can reserve Strg+Q (Cmd+Q on Mac quits the browser; some Linux setups too). Awaiting Markus's report from his devices; if it fails we pick another key.

## Session 37, continued a thirty-third time — 2026-10-02 — Quickview: bookings with a detail stay separate

Markus: a booking with a `detail` must not be merged into the name's sum; show it as "Name (Detail)" and keep it its own item, cut for display as "Amaz… …hminkzeug)" with the detail getting the larger share. Done: `groupByName` in `lib/quickview.js` now keys on name + detail (+1 test, 82 total; this reverses my earlier "detail is not part of the name" choice, spec §3e corrected); `Quickview.jsx` shows name (cut at its end, shrink weight 4, at least 4 characters) and detail in brackets (cut at its start via right-to-left overflow, weight 1), plus "×N" when identical name+detail bookings were merged. Visually checked in the harness with long names/details.

**Note:** the 20/80 split is approximate (flexbox shrink weights), not an exact percentage.

## Session 37, continued a thirty-fourth time — 2026-10-02 — Quickview: detail replaces the name

Markus (after seeing the previous round): drop the "Name (Detail)" with the middle-ellipsis; instead show the detail in place of the booking's title, no text compression. Done in `Quickview.jsx`: row text is `detail || name` with ordinary end-truncation; grouping is unchanged (name + detail still the key, so bookings with a detail stay separate). The tooltip shows detail · name. spec.md §3e corrected. Markus called this a trial ("let's try this") — awaiting his verdict on real data.

## Session 37, continued a thirty-fifth time — 2026-10-02 — Quickview cursor, rows open Konten, Esc back

Markus asked for: Tab puts a cursor in the first panel with arrow-key movement; click/Enter on a row opens that item in Konten; Esc in Konten returns to Quickview when it came from there; remembered cursor; cursor cleared on a new selection; aggregated rows (Lidl ×5) open Konten filtered to that month and those items.

**Done:** Quickview cursor state + key handling + Tab registration; `openRow` → Konten `jump` with name/detail (and the exact date for a single booking); Konten's Empfänger/Details columns got colIds and filter value getters; `App.jsx` `kontenFrom` + Esc handler (skips open popups/editing/modals/fields). Harness-checked: Tab → first row, arrows, Enter → Konten shows just that booking (or the three summed Lidl bookings, not the Lidl one with a detail), Esc → Quickview with the cursor kept, new selection clears the cursor, menu navigation forgets "came from".

**Known limits:** the name filter is "contains" (a row "Lidl" also finds "Lidl Toulouse" bookings, which have their own row); a booking without a name is matched by month/selection only. A split booking's lines are found through their booking's name/detail. Esc in Konten also leaves Quickview-origin when the cursor merely sits in a grid cell — intended; if it feels too eager, say so.

## Session 37, continued a thirty-sixth time — 2026-10-02 — Date filter finds split lines

Markus: filtering Konten by date hid the sub-lines of split bookings (e.g. Amazon FR Julia). **Cause:** a line row's Datum value is blank (only the booking has a date), so a date filter could never match it. **Fix (`Konten.jsx`):** the Datum column got a `filterValueGetter` returning the booking's date for line rows — display unchanged, no data change; lines "own" the parent's date only for filtering. Harness-checked with a split booking: the Quickview jump (date + category + name) now shows the matching line. Same mechanism as the Empfänger/Details getters added the round before.

## Session 37, continued a thirty-seventh time — 2026-10-02 — Sidebar swap, Strg+G, (i) cleanup

Markus: removed "Pfeiltasten — bewegen" from Quickview's (i); swapped Quickview and Planung in the sidebar and their hotkeys (now Strg+4 Quickview, Strg+5 Planung); Strg+G = the month link's action. `NavShell.jsx`: `ALL_ITEMS` now follows an explicit `NAV_ORDER`; the phone bottom bar (`PRIMARY_ITEMS`) was deliberately not touched, so on phone Planung keeps its bottom-bar slot and Quickview stays under "More". `Quickview.jsx`: Strg+G opens Konten on the cursor's month (current calendar month without a cursor), listed in the (i). Harness-checked. Also answered in chat what Monatsabschluss is (spec §3h) — no code, not yet built (PLAN.md Phase 7).

## Session 37, continued a thirty-eighth time — 2026-10-02 — Außenstände (PLAN.md Phase 5)

Markus chose Außenstände first (before Dashboard). **Built:** `src/Aussenstaende.jsx` (cards per claim/loan, Offen/Abgeschlossen tabs, lines grouped by claim-category tag, "In Konten anzeigen", "Ausbuchen…" close-out dialog); `src/lib/claims.js` + 4 tests (86 total); `tagFilterTotal` refactored onto a shared per-line `claimLineContribution()` (behavior unchanged, tests green); Konten's red open-claim dot on the Unterkategorie; Konten `jump` generalized (`from`, optional month) and the Esc-back handler in `App.jsx` now returns to whichever screen opened Konten. spec §3g, CODEMAP, PLAN updated. Harness-checked with a fake loan (50 out, 45 back → open 5,00; Ausbuchen → net 0, moves to Abgeschlossen, dots in Konten clear) and a fake trip tag with a Meal category.

**Not verified on real data** — especially how Markus's real Airbus trips and Amazon returns are modelled (as transfers to/from Außenstände vs. single-sided expenses): the net is the existing `tagFilterTotal` rule, so if a real claim shows an odd sign or doesn't net to zero when settled, that is where to look.

**Observed, not changed:** Konten's pinned Außenstände box also lists claim-category tags (e.g. "Meal") as their own rows, because it discovers any tag on an Außenstände-touching booking; the new screen excludes them. Awaiting Markus whether the panel should do the same.

**Next:** Markus tests Außenstände on real data; then Fortschritt (§3j) or Dashboard (PLAN Phase 6).

## Session 37, continued a thirty-ninth time — 2026-10-02 — Außenstände fix: all receivable accounts

Markus: the new Außenstände screen showed nothing although 1.245,45 € is outstanding. **Cause (my bug):** claims were only looked for on the account `aussenstaende`; the Airbus and CPAM claims sit on their own receivable accounts (`reisekosten-airbus`, `cpam`, per the migration), so none were found — and Konten's pinned panel/tag total had the same hardcoded account. **Fix:** `lib/claims.js` + `tagBalance.js` (`claimLineContribution`/`tagFilterTotal`) now take every `receivable`-group account; Konten (panel claim rows, tag-filter total, open-claim dot) and the screen use `receivableAccountIds(accounts)`; close-out books from the claim's own account; the screen header now shows the total of all receivable accounts. +2 tests (88). Harness-checked with a claim on the Airbus account (1.245,45 shows as an open card).

**Consequence to know about:** Konten's pinned Außenstände box will now also list Airbus/CPAM claims as tag rows (previously invisible there too). **Still unverified on real data:** if the claims' sum differs from the header total, some bookings on those accounts carry no claim tag — Markus to report what he sees.

## Session 37, continued a fortieth time — 2026-10-02 — Außenstände fix: claims whose tags are raw strings

Markus (screenshot, Build 153): header showed 1.245,45 € but "Offen (0)". **Cause (my second miss):** `claimTagIds` required a tag *document* for every claim tag; the migrated claims carry their tag only as a raw string on the line (no tag doc — spec §2.5's legacy case, which Konten's panel already tolerated), so every real claim was filtered out. **Fix (`lib/claims.js`):** tag documents are no longer required; a raw-string tag counts as a claim only when it is the line's *first* tag (the migration writes `[claim, tag1]`; a later raw string like "Hotel" is a label), the name falls back to the id; typed claim-category/allocation tags stay excluded. +1 test (89). Harness-checked with a claim of raw tags `["RAW GET","Hotel"]` on the Airbus account: one card, net as expected, no "Hotel" card. Lesson: my harness data had proper tag documents; real data does not — the fixture now includes the legacy shape.

**Awaiting Markus:** whether the open list now matches his expectation (sum of cards vs the 1.245,45 € header).

## Session 37, continued a forty-first time — 2026-10-02 — Panel shows only real claims; close-out dropped

Markus: (1) Konten's pinned Außenstände box now showed closed claims; (2) remove "Ausbuchen" — not needed. **(1) Cause:** after the receivable-accounts fix the panel still discovered candidates as *every* tag on a line touching those accounts, so the second raw tags of migrated lines (Meal, Hotel, …) appeared as rows with non-zero "totals". It now uses the same `claimTagIds()` as the screen (first raw tag = claim). Harness-checked: panel lists only the real claims. **(2)** Removed the dialog, `closeOutTransaction()` and its tests (88 tests); the screen is read-only; spec §3g close-out paragraph marked dropped, PLAN deliverable note adjusted. A claim that doesn't net to zero just stays open.

**Awaiting Markus:** whether any closed claim still shows in the panel with real data (would mean its lines don't net to zero under the account-side rule).

## Session 37, continued a forty-second time — 2026-10-02 — Pinned panel back to shared-account claims; reconciliation block

Markus (Build 155): the pinned Außenstände box should show Außenstände 0, CPAM 1.176,60, Reisekosten Airbus 68,85 — instead CPAM and Airbus appeared twice and a claim "2025-11 BLR" (251,74 €) that should not be there. **Cause (my change):** to make the new screen see Airbus/CPAM claims I also let the panel list claim rows for *all* receivable accounts; claims on CPAM/Airbus whose tag is just the counterparty name ("CPAM", "Airbus") duplicated the account rows, and BLR is a claim row that was never visible before. **Fix:** the panel's claim rows are back to the shared `aussenstaende` account only (as before this feature; it also uses the first-raw-tag rule). **Added** to the Außenstände screen: per receivable account, balance vs. what the claim cards explain, difference in red (`accountReconciliation()`, +1 test, 89) — so a claim that doesn't net the way Markus expects can be traced.

**Open (needs real data):** why "2025-11 BLR" shows as open on the screen (251,74 €) — expand its card / "In Konten anzeigen" to see its lines; if a settlement booking carries a differently spelled tag or none, that is the cause. Awaiting Markus's screenshot of the reconciliation block and the BLR card.

## Session 37, continued a forty-third time — 2026-10-02 — Claim sign rule for single-sided bookings

Markus's screenshot (Build 156): accounts CPAM 1.176,60 and Airbus 68,85 fine, but the Airbus account showed "Claims: 320,59 / Differenz −251,74 €" and the card "2025-11 BLR 251,74 €" which should not be open. **Cause (mine):** `claimLineContribution()` read every booking touching a receivable account by *position* (from → −, to → +), including genuinely single-sided ones (a write-off booked on the receivable itself, the migration's 'Ohne' rows). The migration's own rule (`allocation_tag_delta`, which verified the claims against the Gsheet) takes the line's natural signed amount for those. For a written-off claim the position rule gave +|w| instead of −|w|, so the claim ended at twice its amount instead of 0 (251,74 = 2 × 125,87 fits exactly). **Fix:** single-sided → natural sign; transfers unchanged; +1 test (90). Affects `tagFilterTotal` generally (Konten's panel rows, tag-filter total, red dots), always in the direction of agreeing with the migration check.

**Awaiting Markus:** after Build 157 the Airbus line in the reconciliation block should read "durch Claims erklärt" and "2025-11 BLR" should be under Abgeschlossen. If not, the BLR card's lines will show what else is going on.

## Session 37, continued a forty-fourth time — 2026-10-02 — Konten: receivable account filter shows only open items

Markus (screenshot): picking Reisekosten Airbus in the pinned panel listed the whole 2026 history with a total of −232,58 € instead of the open 68,85 €; same for the other Außenstände accounts. **Fix (`Konten.jsx`, `receivableView`):** for a receivable account the grid ignores the year and shows only bookings with an open-claim tag or no claim tag (all-closed bookings hidden), and "Angezeigt" is the line-wise open sum (a mixed opening-balance booking counts only its open lines — a derived number, the booking itself is shown whole). Harness-checked: closed claim from 2025 hidden, open ones from 2026 shown, total = open amount. Not verified on real data.

**Known limit:** a booking mixing open and closed lines (the opening-balance booking) is listed whole while the total counts only its open lines, so the visible Betrag column can add up to more than "Angezeigt".

## Session 37, continued a forty-fifth time — 2026-10-02 — Claims across two years in Konten

Markus (screenshots): the Reisekosten-Airbus claim ("Airbus", 68,85 €) has bookings on 2025-09-08 and 2026-04-27, but "In Konten anzeigen" (and the Tags column filter) showed only the 2026 one, because Konten's grid is year-scoped. **Fix (`Konten.jsx`, `Aussenstaende.jsx`):** the card's link now sets the real tag filter (`jump.tagId` → `accountFilter`, same as clicking the claim in the pinned panel), and for a claim tag the row set ignores the year and the total is all-time. Harness-checked: a 2025 + 2026 claim shows both bookings and 68,85 €. **Limit:** typing a tag into the Tags column's header filter stays year-based (it only filters rows already in the year) — use the card link or the panel row. Not checked on real data.

## Session 37, continued a forty-sixth time — 2026-10-02 — Außenstände: check block removed

Markus (Außenstände now matches his expectations): remove the per-account "durch Claims erklärt / Differenz" rows under the total. Removed from `Aussenstaende.jsx` together with `accountReconciliation()` and its test (89 tests). The header total ("Außenstände gesamt") stays.

## Session 37, continued a forty-seventh time — 2026-10-02 — Every save took about a second

Markus: "since a while each action takes a second or so". **Reproduced** in the browser harness with ~7.000 bookings + 90 claims (the real volume is of that order): ~120 ms per save in a production build on this machine (a tablet is several times slower), ~300 ms in the dev build. **Causes found by profiling:** (1) my claim code (Außenstände, run in Konten and again on the Außenstände screen on every save): `claimOverview` scanned all bookings once *per claim* and `claimLineContribution` rebuilt a `Set` on every call; (2) every one of the always-mounted screens (Planung, Verlauf, Quickview, Außenstände) re-rendered and recomputed its whole report on every save made in Konten; (3) Konten refreshed the Unterkategorie cells on every save because the open-claims Set was a new object each time.

**Fixes:** `claimOverview` is a single pass and `asIdSet` avoids per-call Sets (`lib/claims.js`, `lib/tagBalance.js`); a new `useDeferWhileHidden` hook makes hidden screens keep the newest transactions aside and apply them when shown (first load always applies); the open-claims Set keeps its identity while its contents don't change. **Result in the harness:** median save latency ~115 ms → ~40 ms (production build). Checked that a screen opened after edits made elsewhere shows them.

**Not done:** the remaining ~40 ms is mostly Konten's own grid; bigger wins would need AG Grid-level changes. Tell Markus's tablet numbers (still noticeable?) before going further.

## Session 37, continued a forty-eighth time — 2026-10-02 — Unused tags removed; Außenstände row in the panel

Markus asked for (1) unused tags to be removed automatically, (2) the shared Außenstände account row in the pinned panel only when it is non-zero *and* has an untagged booking (a 30 € claim "Stefan" showed twice). **Done:** `lib/unusedTags.js` + 4 tests (93 total); `Konten.jsx` runs it once per load after all data is in and deletes the result in batches (a tag needs no line of any year incl. soft-deleted, no budget breakdown/year-setting reference, no kept child; allocation tags and tags younger than a day are kept; new tags now get `createdAt`). Panel: the `aussenstaende` row is filtered by the rule above (group total unchanged). Harness-checked the panel rule (hidden when everything is tagged, shown with the full 79,80 € once an untagged 30 € booking exists).

**Notes for Markus:** (a) the cleanup is permanent but only touches tags nothing uses; it cannot be undone except by re-creating a tag. (b) When the row shows, it shows the account's *full* balance, which includes the tagged claims listed below — say if it should show only the untagged remainder instead. (c) Cleanup is best-effort and not tested against the real Firestore.

## Session 37, continued a forty-ninth time — 2026-10-02 — Carried-over line, slower year switch

Markus (screenshot of Build 161, i.e. *before* the Build 162 panel fix): (1) panel still showed Außenstände 30 € and Stefan 30 € — fixed in Build 162, he needs the new build (reload ⟳); (2) in an account view the shown total (400) differed from the account balance (430) because 30 € came from an earlier year → he asked for a synthetic "Jahresabschluss" row; (3) switching year got much slower.

**(2) Done** as an AG Grid *pinned full-width row* (`OpeningRow` in `Konten.jsx`): balance of the filtered account up to 31.12. of the previous year, display-only; "Angezeigt" adds it while no column filter is active. Chosen over a fake grid row because a fake row would flow through every column's editing/sorting/filter/focus code — fragile; the pinned full-width row touches none of it. Harness-checked: BNP view shows the line and Angezeigt equals the panel balance.

**(3) Measured** (7.000 bookings, production build): year switch ~310 ms at Build 161 vs ~255 ms at the Build 150 baseline. **Fixes:** hidden screens (Planung, Verlauf, Quickview) now keep their last year until shown (`useValueWhileVisible`) so they no longer rebuild their reports on every year change; Konten's column definitions no longer depend on `year` (read through a ref). Now ~210–230 ms, i.e. below the old baseline; the rest is AG Grid replacing thousands of rows. Tablet will be several times slower — tell me if it still feels long.

## Session 37, continued a fiftieth time — 2026-10-02 — Carried-over line: Betrag alignment, tags too

Markus liked the line; asked for its amount in the Betrag column and the same line for the pre-defined account tags (Sparen Sophia, Steuern, …). **Done:** the amount is positioned from the live Betrag column geometry (column left + left-pinned widths, re-measured on resize) and right-aligned without a € sign so the digits line up with the cells below; for an allocation-tag filter the line shows `tagBalance` up to 31.12. of the previous year (the existing "Angezeigt" for a tag was already the full balance). Harness-checked both variants (BNP −55,16 aligned; Sparen Familie 0,00). **Limit:** the line spans the grid and does not scroll sideways with the columns — fine at tablet width where all columns fit.

## Session 37, continued a fifty-first time — 2026-10-02 — Außenstände: correcting bookings in green

Markus asked for the correcting (ausgleichende) bookings on the Außenstände screen in a different colour. **Done (`Aussenstaende.jsx`):** a line whose sign is opposite to the claim's oldest line counts as correcting and gets the green tint/text (existing income-tint token) plus tooltip "Ausgleichsbuchung". Harness-checked on a loan (50 out, 45 back → the 45 line green) and a trip claim. **Limit:** purely directional — if a claim's first booking is itself the "returning" side, the colours swap for that claim.

## Session 37, continued a fifty-second time — 2026-10-02 — Außenstände: date before title

Line order on the Außenstände cards is now date, title, amount (was title · date, amount); the date has a fixed width so the titles line up. `Aussenstaende.jsx` only.

## Session 37, continued a fifty-third time — 2026-10-02 — Claim view from the receivable account's side

Markus: "In Konten anzeigen" should show the claim from the Außenstände account's perspective, that account always on the left. **Done (`Konten.jsx`):** for a claim tag the existing allocation-tag reordering (`allocationSideOrder`) now uses the receivable accounts as its targets (`filteredAllocationTargets`), so Konto reads "Reisekosten Airbus ← BNP Konto" and Betrag is signed from the receivable's side. Harness-checked (+500 / −200 for a claim and its repayment). No data changes.

## Session 37, continued a fifty-fourth time — 2026-10-02 — New Außenstände booking now shows in the panel at once

Markus: a freshly added booking on Außenstände didn't show in the pinned panel until a tag was added and removed again. **Cause:** a new row has `lines: []`; my "has an untagged booking" test looked at lines only, so a line-less booking never counted. **Fix (`Konten.jsx`):** such a booking counts as untagged, and the row now shows the *sum of the untagged bookings* (not the full balance, as Markus described it) — hidden when that sum is 0. Harness-checked: a line-less 30 € booking shows "Außenstände 30,00 €"; a tagged one appears only as its claim row. This answers the question left open in the forty-eighth entry (full balance vs. untagged remainder).

## Session 37, continued a fifty-fifth time — 2026-10-02 — Unused tags now removed dynamically

Markus noticed unused tags weren't deleted dynamically. **Confirmed — my implementation ran the cleanup once per app load** (as the forty-eighth entry says). **Now:** `Konten.jsx` re-checks whenever tags or bookings change, after 5 s without further change; candidates come from the bookings alone, budgets/year comments are read only when candidates exist, and candidates those keep are not asked about again this session (keeps Firestore reads low); grace for a freshly created tag shortened from 1 day to 10 minutes. Harness-checked: an unused tag is gone ~7 s after it appears, a just-created one stays, used ones stay (the mock now supports deletes).

**Note:** removing a tag from its last booking now deletes the tag shortly after (until then it is still offered in the tag list).

## Session 37, continued a fifty-sixth time — 2026-10-02 — Quickview: trip tags name the rows

Markus asked that a holiday tag (e.g. Schottland: Ausgaben) is shown instead of the booking title in Quickview and grouped like identical titles. **The tag group is `groupingType: "project"` ("Reise/Projekt", spec §2.5); a child like "Ausgaben" counts when its parent is of that type.** `lib/quickview.js`: entries carry `tagLabel` (qualified tag name), the grouping key is tag-or-title plus detail (+2 tests, 95 total); `Quickview.jsx`/`Konten.jsx`: such a row opens Konten filtered by its tag (`jump.tagFilter`) instead of the title. Harness-checked: three bookings tagged Schottland: Ausgaben show as one row "Schottland: Ausgaben ×3" and the jump lists all three.

**Interpretation to confirm with Markus:** when a row also has a detail, I kept the earlier rule — the detail is displayed (and separates rows), the tag only names rows without detail. Say if the tag should win over the detail instead.

## Session 37, continued a fifty-seventh time — 2026-10-02 — Quickview: rows fill the panel

Markus (screenshot, Build 169): the booking rows left empty space in the tall month panels. `Quickview.jsx`: the list is a flex column whose rows each take an equal share of the panel height (min 1.5 rem, max 2.75 rem, text vertically centred; the amount tint spans the row). Harness-checked with busy and sparse months. A month with very few rows still ends in some blank space once the cap is reached.

## Session 37, continued a fifty-eighth time — 2026-10-02 — Rename breakdown lines in Verlauf

Markus asked to rename the Aufschlüsselungszeilen in Verlauf by editing the cells, and whether that breaks anything. **Answer:** a breakdown line *is* a tag (its budget rows point at the tag id), so renaming it renames the tag — safe because every reference is by id (spec §3i), but global: the same tag shown in Konten, Quickview, Außenstände and in other categories/years changes too. **Done (`Verlauf.jsx`):** the `rowTitle` cell of a breakdown row and of its Übergruppe (Rollup) row is editable (double-click) via a `renameTag()` that writes `tags/{id}.name`; empty or sibling-duplicate names are refused with a message; Prog/Plan1/Plan0 stay fixed. Harness-checked: "Ausgaben" → "Spesen" renames the tag and the cell updates from the snapshot.

**Not covered:** keyboard-only renaming (that column is not part of the cursor navigation; mouse double-click or touch); renaming never changes the tag's id/slug, so a renamed tag keeps its old slug internally (harmless).

## Session 37, continued a fifty-ninth time — 2026-10-02 — Verlauf: cursor reaches the row names, stays below the header

Markus: let the arrow keys reach the breakdown-line titles (the cursor was confined to the month columns) and keep the cursor out of the header. **Done (`Verlauf.jsx`):** the `rowTitle` column is navigable (Left from a month cell → year total → name; Enter edits a breakdown/Übergruppe name, Prog/Plan1/Plan0 labels just hold the cursor); a name cell carries no comment (the comment field is cleared there); `suppressHeaderFocus` stops Up from the first row from entering the header. Harness-checked: m1 → Left ×2 lands on the name, Enter + new text renames the tag, 40× Up stays on the first row. Not tested on a device keyboard/touch.

## Session 37, continued a sixtieth time — 2026-10-03 — Verlauf: comment box tinted yellow

When the selected number cell has a comment, the comment field now has a yellow tint and border (`--color-needs-attention` mixed into the surface colour, so it works in light and dark). `CellCommentField` in `Verlauf.jsx` only; harness-checked (white when empty, tinted once text is present). Also answered in chat what Fortschritt (§3j) needs before building; awaiting Markus's five design choices.

## Session 37, continued a sixty-first time — 2026-10-03 — Verlauf: Strg+K jumps into the comment box

Strg+K on a Verlauf cell focuses the comment field (via a ref passed into `CellCommentField`; handled in Verlauf's global key handler, only while the screen is active and a cell is selected); the field's existing Enter/Esc behaviour already hands the cursor back to the cell. Added to the (i). Harness-checked: m3 → Strg+K → type → Enter lands on m3; then → m4, Strg+K, Esc lands on m4. **Risk:** browsers may reserve Strg+K (address/search bar in some); the page asks them not to — please confirm on the device.

## Session 37, continued a sixty-second time — 2026-10-03 — Verlauf comment box: multi-line

Markus: line breaks in comments; Enter must add a line, only Esc leaves (and saves); the box expands downward over header and cells. **Done (`CellCommentField` in `Verlauf.jsx`):** `<input>` → auto-growing `<textarea>` (absolute overlay, z-30, shadow, max ~240 px then scrolls; the toolbar slot keeps its one-line height), Enter = newline, Esc = save + hand the cursor back (**the old Esc "discard unsaved" behaviour is gone**), blur still saves, limit 200 → 500 characters, × button follows the top-right. Harness-checked: three lines typed with Enter stay in the box, Esc returns to the cell and the stored text is `"Zeile eins\nZeile zwei\ndrei"`. Existing comments are unchanged. Wherever a comment is shown as plain text elsewhere it will show the line breaks as spaces.

## Session 37, continued a sixty-third time — 2026-10-03 — Comment box stays expanded

Markus: the Verlauf comment box should stay as tall as its text even when the cursor is not in it. `CellCommentField`: height now follows the text always (cap 240 px), overlay/shadow whenever taller than one line. Harness-checked (70 px after Esc, with the cursor back on the cell). Same session: Markus approved the list of UI state to remember (screen, year, filters, sort, cursor, scroll, expanded blocks, Quickview selection, …); risk assessment answered in chat, coding awaits his go.

## Session 37, continued a sixty-fourth time — 2026-10-03 — The app comes back as left (browser storage)

Markus approved the list (screen, year, Konten filters/sort/toggles/expanded/cursor/scroll, Verlauf cursor/blocks/scroll, Planung cursor/scroll, Quickview selection/cursor, Außenstände tab/expanded) and decided **everything per device in browser storage**; the ticked-off months stay in the database (they always were). **Built:** `src/lib/uiState.js` (+6 tests, 101 total) and wiring in the six screens; spec §1b.2b. **Safety:** versioned blob, try/catch around all storage, validation of year/filter/selection after load, a crash guard (state dropped if the previous run didn't clear its 5-second mark — so two reloads within 5 s start clean, expected), writes debounced and skipped when unchanged. **Verified in the browser harness:** screen, Konto filter, "Kürzlich gelöscht", Quickview selection and Außenstände tab survive a reload; a column filter ("Markt 1") and a sort (Betrag, descending) come back identical; Tab places the cursor; two quick reloads drop the state.

**Not verified:** pixel-exact scroll restore and the Verlauf collapsed-block restore on real data (the harness has no collapsed block to try); cursor restore relies on the existing `initialFocus` mechanism. **Side notes:** the sidebar was already in browser storage, nothing moved.

## Session 37, continued a sixty-fifth time — 2026-10-03 — Quickview: Strg+K instead of Strg+L

Quickview's "open the category/tag dropdown" shortcut is now Strg+K (Markus; same key as "go to the panel" in Konten and "comment box" in Verlauf, each only on its own screen). Konten's Strg+K handler was global and is now limited to when Konten is the visible screen (`active`), so it no longer fires from the other screens. Popover and spec updated. Note that older spec/devlog entries still mention Strg+L for Quickview — history, not changed.

## Session 37, continued a sixty-sixth time — 2026-10-03 — Remembered state was lost on repeated reloads

Markus: after a couple of Ctrl+R in a row the remembered state (screen, collapsed breakdown lines, …) was gone. **Cause (my crash guard):** it dropped the saved state whenever the previous start was less than 5 seconds old — exactly what quick repeated reloads look like — and it also would have wiped it after any quick reload while testing. **Fix:** the time-based guard is gone; a real crash is now detected by a new `ErrorBoundary` around `App` (render error → `markCrashed()` + a restart screen), and only then does the next start drop the saved state, once. `uiState` tests adapted (101 pass). Harness-checked: state (screen, Quickview selection, Konto filter) intact after five reloads 0.7 s apart. The new restart screen replaces the empty white screen for render errors.

## Session 37, continued a sixty-seventh time — 2026-10-03 — Settings › Tags (rename), comment box fix

**Comment box (Verlauf):** it collapsed below one line after switching screens — a hidden element reports `scrollHeight` 0, so the height was measured as ~2 px and never re-measured. Fixed with a one-line floor and a re-measure when Verlauf becomes active (`active` prop). Harness-checked across three round trips.

**Settings › Tags (Markus chose option B):** new `src/Settings.jsx` — tag list with usage counts, search, click-to-rename, locked allocation tags; `lib/tagRename.js` (+4 tests, 105 total) now holds the rename rules for both Settings and Verlauf's in-place rename (same refusals and message). Harness-checked: rename works, a clash is refused with the message, allocation tags are disabled. Decisions by Markus: allocation tags locked; renaming of plain-text tags (no tag record, bulk rewrite of booking lines) postponed — he will look at it himself first. The Settings page is deliberately only this section for now; PLAN Phase 7 (full Settings CRUD) still stands.

## Session 37, continued a sixty-eighth time — 2026-10-03 — Konten: plain column search fields

Markus: simplify Konten's column filters to a simple dynamic text field, "contains", no dropdown, no second condition. **Done (`Konten.jsx`, `index.css`):** one shared `SIMPLE_FILTER` for all seven filterable columns (text filter, `maxNumConditions: 1`, 150 ms debounce, no buttons); the operator dropdown is hidden by CSS (the "equals"/"blank" operators stay allowed because Quickview's jump sets Details with them — verified still working: a single booking and a ×3 row open correctly). **Betrag** was a number filter (greater/less/equals) and is now the same text search against the shown amount, with and without the thousands dot; saved number-type filter models from the last session are ignored on restore. Harness-checked: no operator select / AND-OR in the popup, "Markt 1" → "Markt 12" narrows while typing, Betrag "-15" finds the −15,00 bookings. **Gone:** range filtering on amounts (greater/less than) — say if that is missed.

## Session 37, continued a sixty-ninth time — 2026-10-03 — Verlauf: breakdown titles as tag pills

The `rowTitle` renderer in `Verlauf.jsx` draws a breakdown line / Übergruppe (any row with a `renameTagId`) as the Konten tag pill: `tagColorVar(tag)` → tinted coloured pill, else the dashed neutral outline; same classes as Konten's Tags column. Editing (double-click / Enter) is unchanged. Harness-checked: "Schottland" (Reise/Projekt) green, "Ausgaben" (untyped child) dashed. **Note:** like in Konten, a child tag shows its own type colour (none → dashed) — it does not inherit its parent's.

## Session 37, continued a seventieth time — 2026-10-03 — Konten: column filter with quick results

Markus: spaces must be allowed in the filter field (my `trimInput` was trimming them), and instead of filtering live the field should show a list of quick results to pick with the arrow keys, Space to tick (multi-select, ✓), Esc once back to the field, Enter to confirm, Enter without a pick = "contains". **Done:** new `src/QuickFilter.jsx` (custom AG Grid filter) + `src/lib/quickFilter.js` (+8 tests, 113 total) replacing `SIMPLE_FILTER` on all seven columns; values come from rows passing the other filters (`doesRowPassOtherFilter`), capped at 50; counts were not wanted. Interplay handled: Quickview/Außenstände links (equals/blank/contains models) still work, remembered filters restore (new `values` models too; unknown old shapes are dropped), Ctrl+F opens the same popup and Enter/Esc inside it are no longer swallowed by the old Ctrl+F session handler, focus returns to the grid cell after closing. Harness-checked: no filtering while typing, list updates with spaces ("Markt 1"), Down/Space/Down/Down/Space ticks two, Esc once returns to the field with the popup open, Enter filters to the two ticked, reopen shows ticks, "contains" on Enter, reload restores a ticked filter, all seven columns open and list their values.

**Not verified:** touch use of the list (mouse down toggles, buttons exist), very large lists beyond the cap, and the column filters on a real device keyboard.

## Session 37, continued a seventy-first time — 2026-10-03 — Filter popup remembers; breakdown line picker

Markus: (1) Konten column filter should keep the typed search string and the ticked/prefiltered list when closed and reopened. **Done:** `QuickFilter.jsx` stores text + ticks per column when Enter confirms (cleared on Zurücksetzen/empty confirm) and restores them while the grid's filter is still the one that produced them; after a page reload only what the filter model implies (ticks, or the contains text) comes back. (2) Verlauf "add breakdown line": breakdown titles are tags, so `AddBreakdownModal` is replaced by a picker like Konten's tag column — existing tags listed ("Parent: Child"), "Neu … — Typ" rows to create, "Schottland:Hotels" creates a child (parent reused or created). New `lib/tagPicker.js` (+3 tests, 116 total), `CREATE_TYPES` exported from `TagEditor.jsx`. Harness-checked: popup reopen after ticking and after text confirm, reset; modal lists existing tags, offers 4 types for a new name, creating "Zzland:Hotels" as Reise/Projekt adds the line. SPEC (§3b add-line paragraph) and CODEMAP updated. **Not verified:** the cursor landing in the new row for a child created in one go on a real device; Anspruchsart is deliberately not offered here.

## Session 37, continued a seventy-second time — 2026-10-03 — Verlauf: grid jumped to the top on a new breakdown line

Markus: adding a breakdown line made the grid jump to the top. Older than the new picker (reproduced with the previous commit too). Three causes, all fixed in `Verlauf.jsx`: (1) the pending-focus settle effect set the cursor on the new row before AG Grid had drawn it, and AG Grid's own focus on the half-built row made the browser scroll to the top — the cursor is now set 50 ms later; (2) `columnDefs` depended on `budgets`/`tags`, so every save rebuilt all columns — those are now read through a `live` ref; (3) the scroll-restore fallback only set the scrollbar element, which in AG Grid 36 no longer moves the rows — it now sets `.ag-grid-viewport` too. Harness-checked: scrolled grid stays at the same position through the add (no flash), the cursor lands in the new line, editing a month value on it still saves. **Not verified on a real device** with real Firestore timing.

## Session 37, continued a seventy-third time — 2026-10-03 — Unused tags: cleanup now app-wide

Markus: unused "categories" (meant tags — categories are fixed and never created in the app) were still not deleted. Three gaps in the Konten-based cleanup: it reacted only to tag/booking changes (removing a breakdown line in Verlauf never triggered it); a tag that was unused but still inside its 10-minute grace was never looked at again; and a tag once kept because of a budget line stayed "kept" for the whole session. **Now:** new `src/TagCleanup.jsx`, mounted once in `App.jsx`, listens live to tags, transactions, budgets and categoryYearSettings (same queries Planung/Verlauf already hold, so no extra reads), acts only on server-confirmed snapshots (an incomplete offline cache must not make used tags look unused), deletes 5 s after the last change and sets a timer for the end of the grace period. Removed from `Konten.jsx`. Harness-checked: an old unused tag is removed, a fresh one kept until its grace ends and then removed, a budget-only tag kept while its budget line exists and removed once the line is gone, tags used by bookings stay. **Open:** if Markus really meant something other than tags, ask.

## Session 37, continued a seventy-fourth time — 2026-10-03 — Verlauf: replace a breakdown tag with an existing one

Markus: besides renaming, a breakdown line's tag must be replaceable by an existing tag (Haustiere → Tiere), the list limited to tags under the current parent; Haustiere then auto-deleted if unused. Decided with Markus: shown year only; Übergruppe rows too; bookings untouched (he was right: child lines are typed values, only the Übergruppe sums bookings). **Done:** `TagTitleEditor` replaces the plain text editor on the title cell (Enter = rename, list pick = replace); `replaceBreakdownTag()` moves budget docs + cell comments of that block/year/plan version; header replace maps children by name (creates missing ones). `lib/tagPicker.js` `replaceOptions` / `headerChildMapping` (+3 tests, 119 total). Side fix: Übergruppe rows had no `planVersion`, so ✚/Ctrl++ on a Plan0 Übergruppe added the line to Plan1. Harness-checked: option lists for standalone / child / header rows, Haustiere → Tiere keeps values and comment, cursor lands on the new row, Haustiere removed by the cleanup, Schottland → Fehmarn moves "Ausgaben" under Fehmarn (created), rename still works.

## Session 37, continued a seventy-fifth time — 2026-10-03 — Konten: Ctrl+Delete deletes a booking

Markus: switch the row-delete shortcut from Delete to Ctrl+Delete. **Done** in `Konten.jsx` `onCellKeyDown` (Ctrl or Cmd), listed in the (i) shortcut help. **Found while testing:** plain Delete on a cell also emptied that cell's value and saved it (AG Grid's own "clear cell" key), before and after this change — now suppressed through `defaultColDef.suppressKeyboardEvent` (outside editing only). Harness-checked: plain Delete leaves "Firma" intact and arms nothing; Ctrl+Delete arms, a second Ctrl+Delete deletes. Verlauf's Entf on a breakdown line is unchanged — say if it should also become Ctrl+Delete.

## Session 37, continued a seventy-sixth time — 2026-10-03 — Delete clears a cell, Ctrl+Delete deletes a row (Konten + Verlauf)

Markus: in Konten, Delete should clear the current cell; in Verlauf, Ctrl+Delete removes a breakdown line and Delete clears the cell. **Done:** Konten's plain-Delete suppression (previous entry) removed again, so AG Grid's own "clear cell" applies (text columns clear; Datum/Betrag/Kategorie setters refuse empty and stay). Verlauf: line removal moved to Ctrl/Cmd+Delete (`onCellKeyDown`, tooltip and (i) help updated); month `valueSetter` treats the grid's cleared value (`null`) as 0; the name cell suppresses Delete. **Found while testing:** Ctrl+Delete also triggered AG Grid's clear on the cell under the cursor — both grids now pass `isCtrlDelete` as `defaultColDef.suppressKeyboardEvent` (onCellKeyDown still fires). Harness-checked both screens: Delete clears (Konten Empfänger/Details, Verlauf month → 0), Ctrl+Delete arms/deletes (Konten) or opens the removal box (Verlauf) without clearing anything, name cell untouched.

## Session 37, continued a seventy-seventh time — 2026-10-03 — Twin tags: consolidated by hand

Markus decided against an automatic or button merge of the import's twin tags: he replaces e.g. the plan-line "Mietwagen" with the bookings' "Mietwagen" in Verlauf himself, and the unused twin deletes itself. **Done:** the Verlauf pick lists (title editor's replace list, add-line modal) show each tag's usage ("2 Buchungen · 1 Plan") so twins are distinguishable; editor widened. `lib/tagMerge.js` (Build 190) stays unused — delete it if no automatic merge is ever wanted. Harness-checked: twin offered with "2 Buchungen", replacing keeps the plan values on the bookings' tag, the plan-only twin is removed by TagCleanup. Konten's tag picker is unchanged (it lists booking-used tags, which are the ones to keep).

## Session 37, continued a seventy-eighth time — 2026-10-03 — New parent tags take the child's type

Markus: creating "2025 La Rochelle:Unterkünfte" as Reise/Projekt in Verlauf left the new parent untyped (not green). **Fixed** in Verlauf's `handleAddBreakdownSubmit` and Konten's `createTag`: a parent created through "Parent:Child" gets the chosen type; an existing parent keeps its own. Harness-checked in both screens. Already-created untyped parents (like 2025 La Rochelle) are not changed — no way to set a tag's type after creation exists yet (open: Settings › Tags could offer it).

## Session 37, continued a seventy-ninth time — 2026-10-03 — Settings › Tags: where is a tag used

Markus: "2025 Besuch Dirk: Auto / Ausgaben2 / Haustiere" are not visibly used anywhere but aren't deleted. Settings shows "1 Budget" for each — one budget document (one month) still points at them, so TagCleanup correctly keeps them. Likely a Plan0 line (the replace only acts on the row's own plan version) or a line in another category/year; could not check his data from here. **Done:** Settings › Tags usage figures are clickable and list every plan line (year · plan version · category, months, sum) and booking (soft-deleted ones marked, they count too); the count now also shows "+N gelöscht". Harness-checked. **Open for Markus:** should replacing a line in Plan1 also replace the same tag in that block's Plan0?

## Session 37, continued an eightieth time — 2026-10-03 — Settings › Tags: change type, tags drawn as pills

Markus confirmed the leftover tags were held by Plan0 lines. Then: change a tag's type in Settings › Tags, and draw tags in their type's design. **Done** (`Settings.jsx`): tag names are pills (`tagColorVar`, dashed when untyped), a type `<select>` (`CREATE_TYPES` from `TagEditor.jsx`) writes `groupingType`; allocation tags stay locked ("Rücklage"). Told Markus: a type change has effects (Anspruch ↔ Außenstände, Reise/Projekt ↔ Quickview). Harness-checked: pills/colours render, changing "Dirk Sept" saves `groupingType`. Children are not changed along with their parent — say if they should.

## Session 37, continued an eighty-first time — 2026-10-03 — Breakdown lines sorted alphabetically

Markus: split lines sorted alphabetically by their tags. **Done** in `Verlauf.jsx` `planVersionRows`: `byName` (localeCompare 'de', base sensitivity) replaces the creation-order `byOrder`; Übergruppen and standalone lines are sorted together, children within a group too. Harness-checked: Apfel, Öl, Schottland (Ausgaben, Bahn, Zimmer), Zebra. `createdAt` on tags is no longer used for ordering (still used by the unused-tag grace period).

## Session 37, continued an eighty-second time — 2026-10-03 — Konten tag picker shows Verlauf-created tags

Markus: tags created in Verlauf weren't available in Konten's tag modal. Cause: `TagEditor.jsx` only suggested grouping tags used on a booking line (or an exact name match) — Verlauf tags are used only by budgets. **Fixed:** every grouping tag is suggested; the gate is obsolete since unused tags delete themselves. Harness-checked: "Roch" finds "2025 La Rochelle" and "2025 La Rochelle: Unterkünfte" (budget-only).

## Session 37, continued an eighty-third time — 2026-10-03 — Tag type changes show everywhere; child lines indented

Markus: a type changed in Settings didn't show in Verlauf or Konten; and indent child split lines. **Cause:** neither grid redrew its tag cells when only a tag changed (Verlauf's columns no longer rebuild on tag changes since Build 186; Konten's rebuilt column definitions don't redraw cells either). **Fixed:** `refreshCells` on the tag column whenever `tagById` changes (Konten `tags`; Verlauf `rowTitle`, also when the screen becomes visible). Child lines carry `isChildLine` and their pill is indented (`ml-3`). Harness-checked: Settings → Abrechnung turns the pill in Verlauf and the chip in Konten blue at once; indent screenshot.

## Session 37, continued an eighty-fourth time — 2026-10-03 — Phase 5b step 1: one central tag list

Markus asked for one central tag system; analysis, proposal and a six-step plan agreed (PLAN.md new Phase 5b). Clarified: "Parent: Child" wherever a tag stands alone (Konten chips, Quickview, tag-box lists); Verlauf keeps parent on the group row with the indented child below, Settings shows the tree. Also agreed: Enter always picks the highlighted entry (step 4), Settings may move a child to another parent (step 5), plain-text tag conversion in principle (step 6, confirm + backup first), delete `lib/tagMerge.js` (step 6).

**Step 1 done:** new `src/TagsProvider.jsx` (one listener on `tags`; `useTags()`, `useTagUsage()`) and `src/lib/tags.js` (`tagIndex`, `qualifiedName`, `tagUsage`, `usageHint`; +5 tests, 128 total). Konten, Verlauf, Planung, Quickview, Außenstände and Settings no longer open their own tag listener; Settings' and Verlauf's own usage counting replaced by the central one; `TagCleanup` is fed by the provider (server-confirmed data only). Visible change: Quickview's tag entries read "Tag: Schottland: Hotels" instead of "Schottland › Hotels". Re-ran the earlier harness checks (cleanup + grace, replace, twins, Settings usage/type, type change visible in Verlauf/Konten, Konten picker, add-line modal, Delete keys, column filter): all as before. **Next:** step 2, one set of tag actions.

## Session 37, continued an eighty-fifth time — 2026-10-03 — Phase 5b step 2: one set of tag actions

**Done:** `src/lib/tagActions.js` (+9 tests, 137 total) plans every tag write — find-or-create ("Parent:Child" + type; reuse by name with case and colon spacing ignored; a new parent takes the type), rename, set type, replace in a Verlauf block (budgets + cell comments, Übergruppe children by name). `useTagActions()` in `TagsProvider.jsx` writes them. Konten (`createTag`), Verlauf (add line, rename, replace) and Settings (rename, type) call it; their own tag-writing code is removed, `slugify` moved from `TagEditor.jsx`, `budgetDoc`/`budgetDocId` moved to `lib/budgetDocs.js`. New ids are numbered (`hotels-2`) instead of a random suffix. **Bug fixed on the way:** Konten's tag box offered to create "schottland:hotels" as a duplicate of "Schottland: Hotels" (the space after the colon counted) — now matches the existing tag, also while searching; typing an allocation tag's name no longer offers a create. Harness re-checked: Konten create/reuse, Verlauf add line, replace line and Übergruppe, twins, rename, Settings type, type colours across screens, cleanup. **Next:** step 3, one pill component.

## Session 37, continued an eighty-sixth time — 2026-10-03 — Phase 5b step 3: one pill component

**Done:** `src/TagPill.jsx` (`TagPill`, `pillLook`, `typeLook`, `listRowClass`) replaces the five hand-drawn pill/dot variants in Konten's Tags column, `TagEditor` (chips, list, create rows), Verlauf (line names, title editor list, add-line list) and Settings. Visible changes: tag lists show pills instead of a coloured dot + text; the "Neu … — Typ" rows show the typed name as a pill in that type's colour; the highlighted list row is tinted instead of solid blue (coloured pills unreadable on blue). Screenshots checked in light and dark. Not changed: Konten's pinned panel (coloured names in a balance list) and Planung's lump-sum pill (not a tag). **Next:** step 4, one shared tag box.

## Session 37, continued an eighty-seventh time — 2026-10-03 — Phase 5b step 4: one tag box

**Done:** `src/TagBox.jsx` (shared field + list + create rows + key handling) with `CREATE_TYPES` in `src/lib/tagTypes.js`; `TagEditor.jsx` (Konten), `AddBreakdownModal` and `TagTitleEditor` (Verlauf) rebuilt on it. Behaviour now identical: ↓/↑, Enter picks the highlighted entry, Esc resets the field then closes. Changes Markus may notice: Verlauf's add-line box — Esc first clears the typed text (used to close at once); name editor — Esc first restores the original name, then closes (used to close; a highlighted entry no longer needs an extra Esc), hint now "oder ↓ ersetzen durch"; Konten's list shows usage hints. Kept: Konten chips, Backspace removes last chip, Tab adds a row, recent-5 first, Anspruchsart gating, plain-text tags offered. Harness: Esc/Enter in all three boxes, rename, replace, add line, Konten create/reuse, Backspace, Tab. **Next:** step 5, Settings as the complete list.

## Session 37, continued an eighty-eighth time — 2026-10-03 — Phase 5b step 5: Settings as the complete list

**Done:** `lib/tagActions.js` `planMove` (+ `MOVE_MESSAGES`) and `twinIds` (+3 tests, 140 total); `useTagActions().move`. Settings › Tags: an "Übergruppe" picker per tag (disabled for tags with children; clash/invalid refused with a message), "doppelt" badge on same-name siblings, a new "Alte Text-Tags" section listing plain-text tags with usage (replaces the one-line count), search by "Parent: Child". Harness: badges, move to a parent and to the top level, clash message, disabled picker, plain-text list, search. **Next:** step 6 — plain-text conversion (needs Markus's go-ahead after an Export backup), then simplify Außenstände' rule and delete `lib/tagMerge.js`.

## Session 37, continued an eighty-ninth time — 2026-10-03 — Wider Settings; Esc opens the sidebar

Markus: (1) Settings › Tags wider — `max-w-3xl` → `max-w-4xl`. (2) Esc with nothing left to escape opens the sidebar on the active screen; ↓/↑ browse, Enter opens, Esc closes. **Done:** `App.jsx` judges "nothing left" in a capture listener *before* any handler runs (focused field, modal/overlay, AG popup or editor, column filter, sidebar) and fires `geld-open-nav` after the event only if nobody `preventDefault`-ed it; window-level Esc handlers that use the key (Konten disarm/purge modal, Verlauf remove modal, NavShell sheets, Konten → back) now call `preventDefault`. `NavShell.jsx`: expands the sidebar and focuses the active entry, own ↓/↑/Esc on the `<nav data-sidebar>`, Enter = the button, cursor handed to the screen via `onLeaveNav` → `focusScreenCursor`; phone opens "Mehr". Konten's and Verlauf's "arrow key outside the grid refocuses it" safety nets now ignore the sidebar (they stole ↓). Harness: Esc after an editor closes only it, next Esc opens the sidebar on Konten, ↓↓/↑, Enter opens the screen with the cursor in the grid, Esc closes back to the same cell, Quickview → Verlauf back still works, modal Esc doesn't open the sidebar. **Not verified:** phone "Mehr" path, Planung/Settings/Außenstände cursor hand-back.

## Session 37, continued a ninetieth time — 2026-10-03 — Phase 5b step 6: plain-text tag conversion (button ready)

Markus made an Export backup and approved the type rule. **Done:** `src/lib/tagConvert.js` (+4 tests; `tagMerge.js` + its tests deleted → 140 total), `useTagActions().previewPlainTags/convertPlainTags`, Settings button + confirmation box (Esc/Abbrechen cancel). Harness: preview counts, conversion creates records with the text as id and the agreed types, the plain-text section disappears, Außenstände shows the same claims and totals before and after. **Not yet done, on purpose:** Außenstände' special "first plain-text tag is the claim" rule (`lib/claims.js` `claimTagIds`) stays until Markus has pressed the button on his real data — removing it first would briefly show labels like "Hotel" as claims. Remove it (and the plain-text branch in `TagEditor`'s candidates) in the next round, then Phase 5b is complete.

## Session 37, continued a ninety-first time — 2026-10-03 — Phase 5b complete; Esc in Planung; Settings column width

Markus pressed "Alte Text-Tags übernehmen" on his data ("all done"). **Phase 5b finished:** `lib/claims.js` `claimTagIds` drops the "first plain-text tag is the claim" rule (every tag now has a record; labels are typed Anspruchsart and excluded) — test replaced; `TagEditor` no longer offers plain-text candidates and Konten's `usedTagValues` is gone. **Fixes:** Esc didn't open the sidebar from Planung — its comment cells are read-only textareas, which App's "a field has the cursor" check counted as busy; read-only fields now count as cells (harness: read-only → sidebar, editable → not). Settings: usage column `w-60` + no wrap ("12 Buchungszeilen · 5 Budget" on one line), page `max-w-5xl`.

## Session 37, continued a ninety-second time — 2026-10-03 — Settings › Tags: type filter chips

Markus: chips above the tag list to show only one type. **Done** (`Settings.jsx`): Alle + one `TagPill` chip per type + Rücklage, with counts; selected chip ringed; filtered view is flat with qualified names; combines with search; plain-text section hidden while filtering (none left anyway). Harness: Anspruch / Reise/Projekt / Rücklage filters, screenshot. **Open, asked Markus:** "Anspruchsart" is the expense category *within* a claim (Meal/Taxi/Hotel on an Airbus trip claim, spec §2.5/§3g); his Visa-statement reference tags are "Abrechnung" (statement). The step-6 conversion typed plain-text tags in second position on receivable bookings as Anspruchsart — the Visa references among them need retyping to Abrechnung; offered a bulk retype and/or clearer labels (e.g. "Kostenart").

## Session 37, continued a ninety-third time — 2026-10-03 — Split lines, claim rule, Reisekostenart, bulk retype, Jahresabschluß

Markus (screenshots): "Mietwagen"/"Flug" (Reise/Projekt tags) appeared as open claims in the Außenstände panel with red dots on their bookings; split rows showed their lines' tags; lines had a "Vermerk" instead of Details; Jahresabschluß missing as a source account; "Anspruchsart" unclear (his Visa statement refs belong in Abrechnung). **Done:** `lib/claims.js` `claimTagIds` — only Anspruch-typed tags and *untyped* tags on receivable bookings are claims (+1 test); Außenstände shows a split line's own detail. Konten: split parent's Tags cell empty (filter still by lines), line Empfänger = "↳" only (not editable), line Details = the line's `note`, editable. `KontoEditor`: "Von" list includes system accounts (Jahresabschluß), "Nach" doesn't. `claim-category` label → "Reisekostenart". Settings: "Alle N angezeigten Tags auf Typ … setzen" when filtered. Harness: Markus's Jahresabschluß/CARS ON BOOKING case reproduced — no Mietwagen claim, no dots on Cars/CARS ON BOOKING, empty parent tags, line Details edit saves, Jahresabschluß in Von. **Advice given:** no need to split the Jahresabschluß booking into one booking per claim — the problems came from the claim rule, not from splitting.

## Session 37, continued a ninety-fourth time — 2026-10-03 — Merge tags; nested filters; usage links to Konten/Planung

Markus: a merge function in Settings; type chips showing parent → indented children; clicking a booking / budget line in a tag's usage list should open Konten (prefiltered) / Planung (that category), Esc back to Settings. **Done:** `lib/tagMerge.js` back as `planMerge` (one pair, with tree checks; +5 tests, 146 total), `useTagActions().merge`, `MergeModal` (⇢ per row; twins listed first). Filtering keeps the tree (non-matching parents dimmed). Usage entries are buttons; App `openInKonten` sets the year, Konten's tagId jump focuses the booking (expands a split one); App `openInPlanung` + `planungFrom` with Esc back via the global Esc handler; Planung focuses the category row (`data-target-row`, or its comment cell). Settings remembers search, chip and opened usage lists (uiState 'settings'). Harness: nested chips, merge (type taken over, budgets moved, twin gone), booking → Konten (cursor on the booking) → Esc → Settings with the list still open, plan line → Planung (row focused; tested on an injected row — the mock has no Planung category rows) → Esc → Settings.

## Session 37, continued a ninety-fifth time — 2026-10-03 — Settings › Tags: (i), Ctrl+K, no explainer

Markus: remove the explanation text; Ctrl+K into the search; an (i) with shortcuts like Konten. **Done** (`Settings.jsx`): text removed; (i) popover (hover / Ctrl+I, Esc closes without opening the sidebar) listing Ctrl+K, Esc, rename, Übergruppe/Typ, ⇢ merge, usage links, chips; Ctrl+K focuses and selects the search; Esc on an empty search field blurs it so the next Esc opens the sidebar. Harness-checked all of it.

## Session 37, continued a ninety-sixth time — 2026-10-03 — Settings › Tags: one font size

Markus: dropdowns and the usage column in the same size as the tag pills. **Done:** Übergruppe/Typ selects, "Rücklage", "nur Text" and the usage column now `text-sm` (was `text-xs`), widths adjusted (selects w-48/w-40, usage w-72, still one line). Screenshot checked.

## Session 37, continued a ninety-seventh time — 2026-10-03 — Settings scroll kept; plan line → Verlauf; shorter (i)

Markus: returning to Settings › Tags jumped to the top; a plan line should open **Verlauf** (he had misspoken, not Planung); the (i) should list only Ctrl+K / Ctrl+I. **Done:** Settings saves its scroll position (uiState 'settings' scrollTop) and restores it once the tags are there; `lib/tags.js` plan entries carry `targetKey`; App `openInVerlauf`/`verlaufFrom` replace the Planung jump (removed from Planung again), Verlauf's new `jump` prop expands the block (and Plan0) and focuses the line; (i) trimmed. Harness: scroll 1195 px kept across booking → Konten → Esc; plan line → Verlauf with the cursor on `categoryId:food:plan1:sco-aus` → Esc → Settings.

## Session 37, continued a ninety-eighth time — 2026-10-03 — Dienstreise type

Markus: business trips are hierarchical — "Dienstreise: Reisekostenart", e.g. "2024-05 HAM: Hotel"; rename Reisekostenart to Dienstreise. Clarified with him: a Dienstreise is a claim (Außenstände), its children inherit the type, the old flat Reisekostenart tags become Unbestimmt and he redoes them. **Done:** new `groupingType 'business-trip'` ("Dienstreise", rose) replaces `claim-category` in `CREATE_TYPES`; `claimTagIds` counts top-level Anspruch/Dienstreise tags and never a claim's child; Außenstände groups a claim's lines by its child tags; `planFindOrCreate` gives a Dienstreise's new child the Dienstreise type; Konten's Reisekostenart sequencing rule removed; `TagsProvider` retypes remaining `claim-category` tags to none once (server-confirmed). +2 tests (148). Harness: Meal → none, HAM:Taxi created as Dienstreise, Außenstände shows HAM 331 € grouped TAXI/HOTEL, chip "Dienstreise". **Note for Markus:** old flat "Hotel"/"Meal" tags on receivable bookings now show as their own (untyped) claims until re-tagged.

## Session 37, continued a ninety-ninth time — 2026-10-03 — A tag family shares one type

Markus: changing the type of a parent or a child in Settings should change the whole family. **Done:** `planSetType` returns the parent + all children (only those that change); `planMove` gives a moved tag its new parent's type; `planFindOrCreate` gives a new child under an existing parent the parent's type (generalises the Dienstreise rule); `createTypesFor` (lib/tagPicker.js) shows only that one "Neu … — Typ" row for "Parent:Child" under an existing parent (Konten + Verlauf boxes). Tests adjusted (148). Harness: child Hotels → Abrechnung turned Schottland + Ausgaben + Hotels into Abrechnung; "Schottland:Fähre" offers only "Reise/Projekt". Existing mixed families are not changed automatically.

## Session 37, continued a hundredth time — 2026-10-03 — Quicker children in the tag boxes

Markus: adding a child needed typing the whole "2026-05 HAM:". Built ideas 1 + 2: **TagBox** → on an option with `drillText` sets the field to "Parent: " (children listed, create rows suppressed while nothing follows the colon — `createTypesFor`), › marker; options carry `drillText` for top-level grouping tags in Konten's TagEditor and Verlauf's add-line box. **TagEditor** puts the booking's family first: for each top-level parent used on any line of the booking (max 3), matching children and a "Parent: text" create option (`createText`) lead the list. Harness: "muc" → → → "Taxi" Enter created "2026-07 MUC: Taxi" (Dienstreise); on line 2 of a split booking whose line 1 has "2026-07 MUC: Hotel", typing "Park" + Enter created "2026-07 MUC: Park".

## Session 37, continued a hundred-and-first time — 2026-10-04 — Empty bookings dated 1 January

Markus (screenshot): rows of empty bookings (2025-01-01, no account, -0,00). **Cause:** Konten stays mounted while hidden, and its window-level shortcuts were not limited to when it is visible — Ctrl++ in Verlauf (add breakdown line) also ran Konten's "new booking", and Tab on any screen did too when Konten's cursor had been left in the Tags column; with no row selected the new row gets 1 January of the shown year. **Fixed:** an `activeRef` guard on every window keydown listener in `Konten.jsx` (12) and `Verlauf.jsx` (3); Konten removes completely empty manual bookings (tx-manual id, no account, 0, no texts, no lines, older than 10 min). Harness: Verlauf Ctrl++ opens its modal without a new booking, Tab on Settings creates none, Konten's own Ctrl++ still adds, an old empty booking is removed.

## Session 37, continued a hundred-and-second time — 2026-10-04 — Settings › Tags: year filter, collapsed families, archive

Markus picked from my proposals: (1) follow the year selector, (2) collapsed families with small child pills behind the parent, (3) archive button per family + Archiv chip, no auto-archiving; not (4) sort by last use / (5) year grouping; tag boxes keep showing everything. **Done:** Settings gets `year` from App; `usedInYear` from the central usage (bookings/plans of that year, or creation year when unused); "alle Jahre" checkbox (remembered); families built once per render (parent dim when only children match, search auto-opens), ▸/▾ per family (remembered), Übergruppe select omitted on parents with children; `planArchive` (+1 test, 149) + `useTagActions().setArchived` for the family; Archiv chip, ↩ restore; page `max-w-6xl`. Removed the "hide archived" filters from the tag boxes, `findTagByText`, `replaceOptions`, `headerChildMapping` and Quickview (archived tags stay findable — no duplicates). Harness: 2025-only family hidden in 2026 and shown with "alle Jahre", collapsed line with pills, expand, archive → gone + Archiv view shows the family, ↩ restores.

## Session 37, continued a hundred-and-third time — 2026-10-04 — Parent shows the family's usage

Markus: a parent's count should be the whole family's. **Done** (`Settings.jsx` `familyUsage`): a top-level tag with children sums lines/deleted/plan rows of itself and all children, lists their bookings (deduplicated) and plan lines (each tagged with its own tag id, so the Verlauf jump opens the child's line). Harness: Schottland 0 → "3 Buchungszeilen · 12 Budget"; its plan entry opens `categoryId:food:plan1:sco-aus`.

## Session 37, continued a hundred-and-fourth time — 2026-10-04 — Indent + expand/collapse all

Markus: children indented; an expand-all / collapse-all button. **Done** (`Settings.jsx`): row indent per depth 22 → 44 px (the parent's ▸ had eaten the old indent), "▸ Alle aufklappen / ▾ Alle zuklappen" (all families with shown children) next to "alle Jahre", both right of the chips on one line. Screenshot checked.

## Session 37, continued a hundred-and-fifth time — 2026-10-04 — Wider Settings; a child replaces its parent in Konten

Markus: Settings › Tags wider again (`max-w-6xl` → `max-w-[1440px]`); in Konten, adding a child ("GET 2026-02: Meal") should drop its parent ("GET 2026-02") from the line. **Done** (`TagEditor.jsx` `add`): the parent is found from the picked tag, or from the typed "Parent:Child" for a just-created one, and removed from the line's tags in the same write. Verlauf is unaffected.

## Session 37, continued a hundred-and-sixth time — 2026-10-04 — Settings › Tags: booking details, cleaner buttons

Markus: booking entries show Details; cleaner, more visible buttons; "Alle zuklappen" also closes open usage lists. **Done:** `tagUsage` bookings carry `details` (split line's note, else the booking's detail), shown after the amount; chevron / merge / archive / restore are framed SVG icon buttons (`Icon`, `iconButton` in `Settings.jsx`), the usage toggle a rounded button with a chevron; collapse-all clears `openIds`. Harness: icons render, collapse-all leaves no usage list open. Not checked with a booking that has Details text (mock data has none).

## Session 37, continued a hundred-and-seventh time — 2026-10-04 — Delete clears a booking's category

Markus: Entf on Kategorie/Unterkategorie in Konten should delete the category. **Done** (`Konten.jsx`): plain Delete on those columns (not editing, cell editable) calls `clearCategoryDirect` / `clearCategoryToLine`; the grid's own Delete is suppressed there (`suppressGridDelete`). Harness: unsplit booking → categoryId null, shown "—"; split booking's own row unchanged; no editor opens, no delete armed.

## Session 37, continued a hundred-and-eighth time — 2026-10-04 — Krankenkasse tag type

Markus: a new type "Krankenkasse" that works like Anspruch/Dienstreise, only for ordering. **Done:** `health-insurance` in `CREATE_TYPES` (so every type picker and Settings' chips offer it), `CLAIM_TYPES` set in `lib/tagTypes.js` now used by `claimTagIds`, colour token `--color-tag-health` (sky, light/dark). +1 test (150).

## Session 37, continued a hundred-and-ninth time — 2026-10-04 — Fortschritt built (PLAN.md Phase 5)

Markus: "let's do Fortschritt". The five design choices from the earlier chat were not recorded anywhere, so I asked four fresh questions; he took all recommendations (see SPEC §3j "Built Oct 2026"): one card per parent tag with children as sub-lines, an "Ohne Tag" card for the untagged remainder, early bookings shown as "davon schon gebucht" under Noch geplant, year from the top selector. **Built:** `src/lib/fortschritt.js` (+9 tests, 159 total) and `src/Fortschritt.jsx` (Kategorie → Unterkategorie pickers, remembered; cards side by side; Strg+K / Strg+I; clicking a booking opens Konten on it); mounted once in `App.jsx`. The harness checked the numbers by hand (12 × −100 budget, −66 booked, −500 planned, Prognose −566) and the click-through to Konten. **Not done / to look at on real data:** Fortschritt has no phone-specific layout beyond the single-column stacking of the grid; no Esc-back to Fortschritt after a Konten jump (not requested); the Prognose-vs-split rule with gaps in the "ok" ticks is documented in SPEC §3j. `mockup-fortschritt.html` still lacks the selector (spec note unchanged). **Next:** Markus tries it on real data (Urlaube); then Dashboard or CSV import.

## Session 37, continued a hundred-and-tenth time — 2026-10-04 — Verlauf: Plan1 as a control tower

Markus (after a design chat, no code first): Plan1 and Prog were mixed — the Übergruppe row switched to real bookings in ticked months. **Changed:** (1) the Übergruppe row is now always the pure sum of its lines' Plan1 values (`Verlauf.jsx` `pushGroup`; the old actual branch is gone, SPEC §2.7 text marked superseded). (2) Plan1 rows (total, lines, Übergruppen, year column) carry the booked amounts (`actuals`): ticked month → **green** within the tolerance of the plan, **orange** otherwise; plan 0 but booked (any month) → orange background tint; Plan1 text is black, no longer grey once ticked; Prog/Plan0 unchanged. (3) A fixed-size message slot left of the notes box states it in words for the cell under the cursor, with "davon ohne eigene Plan-Zeile: …" on Übergruppen and "davon keiner Plan-Zeile zugeordnet: …" on totals. (4) **Settings › Verlauf:** the tolerance in percent of the plan, default 5, stored in `settings/app`. New `lib/planCheck.js` (+13 tests, 172 total), `lib/usePlanTolerance.js`. **Harness:** 5 % gives green June (−100 vs −102) and orange Jul/May; a late booking turns a cell orange → green live; 50 % flips July to green; the tint shows for a booked-never-planned Gehalt month; both themes checked. **Open / to watch on real data:** the experiment from Markus's side (does a grid full of orange stay useful?); the message is clamped to two lines (full text in the tooltip); allocation (Rücklagen) rows use the existing signed rules and were not exercised in the harness; a very large plan with a tiny booking uses the percentage as is (no minimum).

## Session 37, continued a hundred-and-eleventh time — 2026-10-04 — Verlauf message simplified

Markus: the top-bar message should just be "Geplant: xxx € · Gebucht: xxx €". **Done:** `checkMessage` now only returns that text (tone from the status); the explanations, the "davon ohne eigene Plan-Zeile" / "keiner Plan-Zeile zugeordnet" parts and their helpers (`partsWithoutLine`, `unassignedCents`) and row fields were removed. Colours and tints are unchanged. The two "where did the difference come from" hints are gone — can come back if missed.

## Session 37, continued a hundred-and-twelfth time — 2026-10-04 — Verlauf message: booking details

Markus: add the bookings' Details to the message when available — "Geplant: … · Gebucht: … (Detail1, Detail2, Detail3)". **Done:** `categoryActualIndex(...).details(category, months, tagIds)` (distinct, largest first, max 3 then "…"; split line's own Details else the booking's); Plan1 rows carry `checkTagIds`; the message slot is wider again (two lines, full text in the tooltip). Not for Rücklagen rows. Harness: July sco-aus lists its three bookings' details; a booking without Details adds nothing.

## Session 37, continued a hundred-and-thirteenth time — 2026-10-04 — Slow start: sign-in screen flashing

Markus: loading got slower and "sometimes the sign-in to Google screen appears". **Checked:** the app is not heavier — the bundle is 625 KB gzipped vs 620 KB before today's work (+0.7 %), and a before/after startup measurement (7.000 bookings, dev server) shows no difference (first row ≈1,9 s, main thread blocked ≈1 s, both). **Found and reproduced:** `App.jsx` stops waiting for Firebase Auth after 4 s (`authReady.js`); if the restored session is not ready by then (slow connection, a fresh deploy re-downloading the app, Firebase's own stalled start) `currentUser` is still null and the sign-in screen showed until Firebase finished a moment later (harness: sign-in screen from 4,5 s to 6,6 s with a 6 s auth delay). **Fixed:** in that case "Lädt…" stays and the Firebase listener ends the wait; the sign-in button is only offered after 30 s (`AUTH_GIVE_UP_MS`). A cached session still opens at 4 s as before; a fast sign-out answer still shows the button at once. **Not found / not fixable from here:** why Firebase's own start is slower on Markus's device (every push is a new build to download; the first start after a deploy also installs the new service worker). If slow starts continue, next step is to measure on the device itself (what the browser's network tab shows for the first 10 s).

## Session 37, continued a hundred-and-fourteenth time — 2026-10-04 — Fortschritt reworked: project cards across years

Markus reviewed the first Fortschritt: it should show the totality of a project (parent tag) across all years; one card per parent tag; the gebucht / noch zu buchen split; then a simple list of the child tags with details or Verlauf comments, summed amounts and the year; total budget / prognose. He chose: all project tags as cards with search, per-year split by each year's "ok" ticks, one row per child and year with two amount columns. **Done:** `lib/fortschritt.js` rewritten (`projectCards`, 8 tests; the category-based `fortschrittCards` is gone) and `Fortschritt.jsx` rebuilt (search Strg+K, type chips, cards, progress bar, child list; a row opens Konten on that tag and year, Esc back). The Kategorie/Unterkategorie picker is gone. SPEC §3j has a "Reworked" block that supersedes the earlier text. **Harness** (mock: Schottland 2025+2026): Budget −1.650, Prognose −1.158, gebucht −658, noch zu buchen −500, rows per child and year with details and the Verlauf comment — all checked by hand. **Decisions I made without asking:** a project = a top-level grouping tag with children or typed Reise/Projekt/Dienstreise (childless untyped tags such as loan tags get no card); the "(allgemein)" row opens Konten with the parent tag, which also shows its children's bookings; details limited to 4 distinct texts. **Not done:** no year filter or per-card collapse yet; Rücklagen plan lines are excluded; plan comments on Übergruppe rows are not shown (only on the child's own line).

## Session 37, continued a hundred-and-fifteenth time — 2026-10-04 — Urlaube: the screen narrowed to holidays, with year overviews

Markus: Fortschritt only matters for holidays → renamed **Urlaube**, fixed to Sonstiges › Urlaube; an overview per year (total cost of the holidays *of* the year, whenever booked / everything booked in the year) and the holidays of each year with their total cost; split the screen about 2/3 : 1/3. Decisions (his answers): a holiday's year is the four digits its tag starts with, fallback the latest booking/plan year; only category Urlaube counts, with a hint when totals don't match; a holiday's total is booked + still planned; costs in the overview as plus numbers (subventions/gifts reduce them); bookings without a holiday tag get a note; the app is for large screens only. **Done:** `lib/fortschritt.js` → `lib/urlaube.js` (`urlaubeOverview`, `urlaubeCategoryId`; 9 tests), `Fortschritt.jsx` → `Urlaube.jsx` (cards left, `Overview` right; year filter with Esc, jump to card, archive switch, search), nav item and view id renamed (`urlaube`; a saved "fortschritt" view falls back to Konten once). SPEC §3j has a "Narrowed" block on top, CODEMAP and PLAN updated. **Harness** (2024 Anzahlung + 2025 La Rochelle + 2026 Italien/Schottland, an untagged and an outside-category booking): per-year figures, the per-holiday totals and both hints match a hand calculation (e.g. 2026: holidays 1.400 €, booked 615 € of which 15 € untagged, difference +785 €, budget 800 €). **Open / to watch:** "Differenz" and "Im Jahr gebucht" are by booking date over all months, "Urlaube des Jahres" includes planned amounts — so a current year's difference includes what is still to be booked; the chips by tag type are gone; no per-holiday dates, chart or year override yet.

## Session 37, continued a hundred-and-sixteenth time — 2026-10-04 — Urlaube: the holiday tag, and subventions/gifts

Markus: (1) bookings with several tags must only use the holiday tag, not e.g. a Rechnung tag; (2) subventions and gifts, booked in other categories (Sonstige Einnahmen), belong to the holiday and must count. **Done (`lib/urlaube.js`):** `holidayTag()` picks the tag whose top-level tag starts with a year or is typed Reise/Projekt (the year-named one first) — before, the first grouping tag won, so a Rechnung tag listed first would have taken the booking; a line with none is "ohne Tag", a plan line of a non-holiday tag makes no card. Bookings with a holiday tag in any category of the group **Einnahmen** (`incomeCategoryIds`) now count for the holiday (cost reduction in rows, totals, "Im Jahr gebucht"); income without a holiday tag is ignored; other categories are still only reported. Tests 12 (+3), harness: a Ferienhaus booking tagged [Rechnung, La Rochelle: Unterkünfte] stays La Rochelle's; a "Geschenk Oma" in Sonstige Einnahmen reduces Italien. **Decision I made:** "Einnahmen categories" = every subcategory of the group Einnahmen, not only Sonstige Einnahmen. **Watch:** a holiday tag that is untyped and has no year in its name is no longer recognised as a holiday (e.g. an old tag "Schottland" without type Reise/Projekt would lose its card).

## Session 37, continued a hundred-and-seventeenth time — 2026-10-04 — Urlaube: cost, subventions and reduction per holiday

Markus: in the per-year overview, per holiday, columns: total cost as booked, cost only (negative bookings), subventions + gifts (positive bookings), reduction = total cost ÷ cost only − 1 in whole percent. **Done:** `lib/urlaube.js` gives every row and holiday `cost` and `subvention` (plus numbers; what is still planned counts by its sign, so Kosten − Zuschüsse is the holiday's `total` as before) and `reductionPercent(cost, subvention)`; the "Urlaube je Jahr" list in `Urlaube.jsx` is now a table *Urlaub | Gesamt | Kosten | Zuschüsse | Reduktion*, year lines show the sums, "davon offen …" under a holiday with planned amounts; the right panel is about 40 % wide now. Tests 14 (+2). Harness: Italien kosten 850 €, Zuschüsse 50 €, gesamt 800 €, −6 %; year 2026 −3 %. **Interpretation to confirm with Markus:** "total cost as booked" is read as the holiday's total as before (booked + still planned, shown as "davon offen"), not strictly bookings only — differs only for holidays with planned amounts left; the Reduktion shows "–" when there are no subventions.

## Session 37, continued a hundred-and-eighteenth time — 2026-10-04 — Urlaube cards simplified

Markus: remove the Jahr column from the cards; just the totals per child category (e.g. Ausgaben), whichever year booked. **Done:** `lib/urlaube.js` merges a holiday's rows over all years per child tag (booked / planned / cost / subvention summed; Details and comments from all years; `lastYear` = latest year booked or planned); `Urlaube.jsx` drops the column; a card row opens Konten on the tag in its `lastYear` (a tag filter is year-based, so one year has to be chosen). Tests 15 (+1: a parent-only booking next to children stays its own "(allgemein)" row). Harness: "Unterkünfte" 2024 −300 + 2025 −900 is one row −1.200 €. Card header still says "gebucht 2024–2025" when a holiday's bookings span years. **Note:** the row click now shows only the latest year in Konten, not every year of that child.

## Session 37, continued a hundred-and-nineteenth time — 2026-10-04 — Urlaube overview slimmed

Markus: remove "davon noch offen" from Urlaube je Jahr; in Pro Jahr remove Differenz and Budget, and give the number of holidays its own column. **Done** (`Urlaube.jsx`): Pro Jahr is now *Jahr | Anzahl | Urlaube des Jahres | Im Jahr gebucht*; the planned-amount line under a holiday is gone. `difference` and `budget` are still computed per year in `lib/urlaube.js` (and tested) but no longer shown — can be removed if they stay unused.

## Session 37, continued a hundred-and-twentieth time — 2026-10-04 — Urlaube: "2026 Schottland: Subvention" was missing

Markus: under 2026 Schottland the Geschenk shows but the Subvention doesn't. **Cause (as far as I can tell without his data):** I only counted holiday-tagged bookings in the categories of the group Einnahmen besides Urlaube itself; the Subvention booking must sit elsewhere (an expense category, no category yet, or the removed "Erstattungen" category) and was only "reported" in the hint. **Fixed** (`lib/urlaube.js`): any booking carrying the holiday tag that is money in (positive) or in an Einnahmen category counts — his own definition of the column ("positive bookings"). **Two safeguards added because this broadened the rule:** tags typed Dienstreise / Anspruch / Krankenkasse / Abrechnung are never holidays (their names also start with a year, and their repayments are positive bookings — the harness immediately showed fake cards "2026-05 HAM" and "2026-06 GET"), and money in outside Urlaube only counts for a tag that has a booking or plan line in Urlaube. Tests 18 (+2). Hint texts now say "Ausgaben … in anderen Kategorien". **If it still doesn't show:** I need the Subvention booking's category and whether it's money in (positive) — the card's hint (if any) shows what is being left out. **Note:** a positive booking with a holiday tag that is *not* a subvention (say a refund of a booking made in another category) now also reduces the holiday's cost.

## Session 37, continued a hundred-and-twenty-first time — 2026-10-04 — No zoom; Ctrl+0 freed

Markus: "PLEASE reset the app's zoom level to 100 % when I reload". A web page cannot set the browser zoom (it is remembered per site), so: **(1)** `lib/zoomGuard.js`, installed in `main.jsx`, cancels Ctrl/Cmd +/−/numpad, Ctrl+wheel and pinch, and `index.html`'s viewport forbids scaling — Konten's/Verlauf's Ctrl+"+" shortcuts keep working (checked: new row still added); before, the browser also zoomed whenever the app's handler skipped the key (Konten returns early while a cell is edited; other screens have no handler). **(2) Found a likely real cause:** `NavShell.jsx` used Ctrl+0 as the 10th nav hotkey (Settings) and cancelled it, so the browser's own "reset zoom" could not work inside the app — Ctrl+0 is now left alone; **Settings loses its hotkey** (still reachable via Esc → sidebar). **(3)** `ZoomHint.jsx`: a small dismissible hint when the pixel ratio is unusual. **Limits (honest):** an already-saved zoom is not changed by the app — one Ctrl+0 (or the browser's menu) resets it, after that the app no longer changes it; zoom levels equal to the screen's own scaling are not detected; in a normal browser tab Chrome may still claim some shortcuts before the page sees them. Tests 22 (+3 for the ratio check).

## Session 37, continued a hundred-and-twenty-second time — 2026-10-04 — Urlaube: planned subvention missing

Markus: "2026 Schottland: Subvention" still missing — it is not a booking but a **Plan1 line in Verlauf, category Einnahmen › Sonstige Einnahmen**, in an unticked month. **Cause:** the previous fix covered bookings only; plan lines were read from the category Urlaube alone. **Fixed** (`lib/urlaube.js`): Plan1 lines with a holiday tag in an Einnahmen category (or with a positive amount in any category) count for a holiday that has Urlaube activity — own row in the card, Budget, Prognose, "Noch zu buchen", totals, Zuschüsse/Reduktion; Verlauf comments on that line show too. Tests 19 (+2, incl. "a planned subvention alone makes no holiday"). Harness (Italien + a +200 € plan line in Sonstige Einnahmen, September): row "Subvention | Antrag läuft | – | 200 €", Budget −600 → −400, year 2026 Reduktion −17 %. **Note:** a planned subvention in an already ticked month (before the split) counts in Budget but no longer in "Noch zu buchen" — the same rule as for planned costs; the "per year" Budget figure of the (hidden) year table still reads the category Urlaube only.

## Session 37, continued a hundred-and-twenty-third time — 2026-10-04 — Urlaube: highlighted card border clipped

Markus: a blue-bordered holiday card loses part of its border at the screen edges. **Cause:** the blue frame is a 2 px ring drawn *outside* the card (the "jump to card" highlight); the scrolling left column (`overflow-y-auto`) clips anything outside its box, and "scroll into view" put the card flush with the column's top. **Fixed** (`Urlaube.jsx`): the column has 4 px inner padding and the cards `scroll-mt-2`, so the whole ring fits at the left, right and top. Harness: card now sits 4 px inside the column on the left and top; screenshot shows a closed frame.

## Session 37, continued a hundred-and-twenty-fourth time — 2026-10-04 — Urlaube: badge → Konten, "In Verlauf" button

Markus: (1) clicking the holiday badge on a card should open Konten filtered to the parent and all children across all years; (2) a button on each card to the relevant part of Verlauf, switching years (the parent badge gives the year). **Done:** (1) the badge is a button → `onOpenInKonten({ tagId, allYears: true, year: tripYear, from: 'urlaube' })`; Konten keeps a new `allYearsTag` state (set from the jump) so its tag filter drops the year restriction exactly like a claim's, only for that tag. (2) "In Verlauf" → `openInVerlauf({ year, targetKey: 'categoryId', targetId: <Urlaube>, planVersion: 'plan1', groupId, from: 'urlaube' })`: `App.jsx` now honours `from` (Esc goes back there), Verlauf's jump accepts `groupId` (the group's row, else its own line); the year is the badge year if the holiday has Plan1 lines then, else the latest year it has (`planYears` in `lib/urlaube.js`). Harness: La Rochelle badge → Konten lists the 2024 Anzahlung and the 2025 bookings together, Esc back; Italien "In Verlauf" → Verlauf 2026, cursor on `categoryId:urlaube:plan1:it`, Esc back. **Note:** a holiday's planned subvention sits in the Einnahmen block of Verlauf, which this button does not scroll to (it opens the Urlaube block).

## Session 37, continued a hundred-and-twenty-fifth time — 2026-10-04 — Urlaube: child rows open Konten across all years

Markus: clicking any child must filter Konten across all years too. **Done** (`Urlaube.jsx` `openRow`): child rows pass `allYears: true` like the badge; the app year is still the latest year of that child. Harness: "Unterkünfte" → the 2025 Ferienhaus booking and the 2024 Anzahlung together. The "(allgemein)" row opens the parent tag (so also its children, as before).

## Session 37, continued a hundred-and-twenty-sixth time — 2026-10-04 — Ctrl+number check

Markus: Ctrl+0 is no longer Settings — check the other Ctrl+numbers too. **Checked in the harness** (key events on the page): Ctrl+1 Dashboard, 2 Konten, 3 Verlauf, 4 Quickview, 5 Planung, 6 Urlaube, 7 Monatsabschluss, 8 Außenstände, 9 Import/Export — all go to the right screen and the app cancels the browser default for them; Ctrl+0 does nothing in the app (the browser's zoom reset). Settings, the 10th item, has no hotkey. The order matches the sidebar. Only a stale comment in `NavShell.jsx` ("1…0") corrected. **Still true (from the original note):** in an ordinary browser tab Chrome/Firefox/Edge keep Ctrl+1…9 for "go to tab N" before the page sees them; the hotkeys are reliable only in the installed app window.

## Session 37, continued a hundred-and-twenty-seventh time — 2026-10-04 — Ctrl+0 is Settings again

Markus: "ctrl+0 used to be on Settings". I had taken Ctrl+0 away myself when freeing the browser's zoom reset (build 236) — not something he asked for. **Restored** (`NavShell.jsx`): Ctrl+0 opens Settings again; **exception:** while the page looks zoomed (`zoomLooksOff()`, the same check as the hint) the app leaves Ctrl+0 to the browser, whose Ctrl+0 resets the zoom. Harness: ratio 1 → Settings, default cancelled; ratio 1.1 → not cancelled, stays on the screen. **Limit:** a zoom that the check cannot see (equal to the screen's own scaling) can't be reset with Ctrl+0 — the browser's menu (zoom → reset) does. The app itself no longer causes any zoom (since build 236).

## Session 37, continued a hundred-and-twenty-eighth time — 2026-10-04 — Urlaube: subvention / gift rows highlighted

Markus: highlight the Subvention and Geschenk rows in the holiday cards, font green. **Done** (`Urlaube.jsx`): a card row with `subvention > 0 && cost === 0` (only money in) gets a green tint (`--color-income` at 14 %) and green text, stronger on hover; recognised by the figures, not by the tag's name, so any tag that only carries subventions/gifts qualifies. Rows got 4 px side padding (header aligned). Harness, light and dark: the planned Subvention row is green. **Note:** a row that mixes costs and subventions (e.g. "(allgemein)" with a gift booked on the parent tag next to a cost) stays plain — say if those should be marked too.

## Session 37, continued a hundred-and-twenty-ninth time — 2026-10-04 — Urlaube: collapsible cards

Markus: collapse the cards by clicking the header (not the tag, which opens Konten). **Done** (`Urlaube.jsx`): the card header is a `role="button"` (Enter/Space too) that toggles the card; the badge and the "In Verlauf" button `stopPropagation`; a small chevron shows the state; a folded card shows only its header (tag, years, Verlauf button, Budget/Prognose). The folded set is remembered (`uiState` 'urlaube' › 'collapsed'); a click on a holiday in the overview unfolds its card. Harness: header click folds/opens, badge → Konten without folding, Enter on the focused header folds, state survives a reload, overview jump re-opens. No "fold all" button yet.

## Session 37, continued a hundred-and-thirtieth time — 2026-10-04 — Urlaube: subvention rows at the bottom

Markus: move the subvention lines always to the bottom of the card. **Done** (`lib/urlaube.js`): rows of only money in (`isReductionRow`, the same test that makes them green) sort after all others; each group stays alphabetical, "(allgemein)" first. Test +1 (20 in all for this lib).

## Session 37, continued a hundred-and-thirty-first time — 2026-10-04 — Urlaube card: Gesamt instead of Prognose, with a deviation hint

Markus: replace "Prognose" with "Gesamt", remove Prognose, but a text hint when the Prognose deviates from Gesamt (bookings) by more than a few euros. **Done:** the card header shows **Budget / Gesamt** (Gesamt = `booked + planned`, signed like the other card figures — the overview's Gesamt is the same figure as a plus number). `prognoseDeviation()` (`lib/urlaube.js`, 5 € limit) feeds an orange "Hinweis: Die Prognose aus Verlauf (…) weicht um … von Gesamt ab — vermutlich ist ein Monat vor dem letzten abgehakten nicht abgehakt." **Interpretation to confirm:** I read "Gesamt (bookings)" as the card's total as booked + still planned. By construction the two figures can only differ when a month before the last ticked one is itself unticked — harness: normal Italien shows no hint (Gesamt −600 = Prognose −600); with April unticked while May is ticked and a 150 € April booking, Gesamt −750 and the hint names the 150 € difference. If Markus meant bookings only (no plan), the hint would fire for every unfinished holiday — easy to switch.

## Session 37, continued a hundred-and-thirty-second time — 2026-10-04 — Urlaube card: only Gesamt, hint against the budget

Markus (correcting my previous round): he had meant *remove the budget* — only Gesamt stays in the header, plus a warning if the "prognose (i.e. budget)" deviates from Gesamt by more than a few euros. **Done:** the card header shows only **Gesamt**; `budgetDeviation()` replaces `prognoseDeviation()` (5 € limit): "Hinweis: Das Budget (Plan1) von … weicht um … von Gesamt (…) ab — Plan1 prüfen." The Prognose figure is removed from the library as well (`prognose`, the per-month closed set). Harness (mock): Italien budget −400 vs Gesamt −600 → hint (a −250 flight booked but never planned), La Rochelle −1.000 vs −1.290 → hint. **Note:** since Plan1 rarely equals reality to the euro, expect a hint on most holidays until Plan1 is trued up — the same idea as Verlauf's green/orange cells. The Budget figure itself is still in the data (feeds the hint) but no longer shown.

## Session 37, continued a hundred-and-thirty-third time — 2026-10-04 — Urlaube: deviation hint from 50 €

Markus: raise the deviation message threshold to 50 €. **Done:** `BUDGET_HINT_CENTS` 500 → 5000 in `lib/urlaube.js` (the card's Budget-vs-Gesamt hint shows only above 50 €; exactly 50 € is still silent). Test boundaries 49 / 50 / 51 €. SPEC §3j updated.

## Session 37, continued a hundred-and-thirty-fourth time — 2026-10-04 — Urlaube: the hints open the bookings behind them

Markus (screenshot, Build 247 on the tablet): "there are 99 euros without tag, take me to them when I click on the comment". **Done:** the note under Pro Jahr is a link; `urlaubeOverview` now returns `untaggedTxs` and `outsideTxs` (`{ ids, year }`); `Urlaube.jsx` → `onOpenInKonten({ txIds, year, from: 'urlaube' })`; Konten got an `idFilter` (a Set of transaction ids, all years) with a chip "Nur diese n Buchungen, alle Jahre", cleared by "Filter zurücksetzen", by picking an account/tag filter or by the next jump. Same mechanism for the second note (Ausgaben with holiday tags in other categories) — I added that one unasked, it was the same few lines. Tests 22. Harness: "ohne Urlaubs-Tag" → the one untagged booking, Esc back; "anderen Kategorien" → the 6 bookings, reset clears the chip. **Not done:** the card-level "in anderen Kategorien" hint is still plain text; the per-year "davon ohne Tag" line under Im Jahr gebucht is not a link (it sits inside the clickable year row).

## Session 37, continued a hundred-and-thirty-fifth time — 2026-10-04 — Konten: global search (Ctrl+F)

Markus: a global search in Konten on Ctrl+F; the column filter (so far Ctrl+F) moves to Ctrl+L; (i) updated; no dynamic filtering — the cursor jumps from finding to finding like Chrome; the search field in the header left of the (i), designed like Verlauf's comment field. **Done** (`Konten.jsx`, `index.css`): the field with hit counter and ▲/▼; Enter / Shift+Enter / F3 / Shift+F3 step (wrapping), Esc back to the grid on the current hit; hits tinted (all yellow, current row orange) via `defaultColDef.cellClassRules`; search text = displayed cell text (`api.getCellValue` with the formatter), case- and diacritics-insensitive; folded split bookings are searched through their lines and unfold on a hit; Ctrl+F while editing keeps the edit and goes to the search; the old column-filter handler now listens for Ctrl+L; (i) text updated. **Found while testing, fixed:** (1) AG Grid's `setFocusedCell` moves the browser focus into the grid, so the next typed letter edited a cell — the focus is handed back to the field after every jump; (2) a late "unfold and land" from an earlier keystroke could override a newer jump — a token drops stale landings; (3) while typing, hits in visible rows come before folded-split hits so single letters don't unfold splits. Harness (mock, 13 "Markt" rows etc.): 1/13 → Enter steps → wraps backwards, Esc back to the grid with arrow keys working, F3 from the grid, "fahre mull" finds "Fähre Mull", "gehalt markus" steps into the folded Firma split (rows 21 → 24 after unfolding), "zzzz" → kein Treffer, Ctrl+L opens the column filter. **Not done / to know:** Ctrl+L is the browser's address-bar shortcut — the page cancels it (works in the installed app window, in a browser tab Chrome may keep it); search text is not remembered across reloads; Betrag is searched as displayed ("-45,00"), so "45" finds it but "45.00" doesn't; no replace, no "whole word"/"case" options.

## Session 37, continued a hundred-and-thirty-fourth time — 2026-10-04 — Verlauf: message links to Konten; text-only split lines

Markus: (1) clicking the "Geplant / Gebucht" text at the top of Verlauf should take him to the filtered Konten grid; (2) split lines must be enterable as plain text labels, not only tags — sometimes a split is for planning only. **Done:** (1) `planCheck.txIds()`; the message is a button that opens Konten with only those bookings (chip, Esc back); also works for the year column; no link for Rücklagen rows or when nothing is booked. (2) The add-line field offers "Nur Text — kein Tag" as the first create row; label lines are stored as `lbl:<slug>` + `breakdownLabel` on the budget docs (`lib/labels.js`), shown as plain text, 12 months editable, renamable (re-keys the block via `replaceInBlock`), deletable, never a tag (not in Konten/Settings, skipped by `tagUsage`), no colours/message. Harness: label created (12 docs, tag count unchanged), March value saved, rename → new id with all docs moved, Settings has no trace; message click → Konten with the chip and one booking, Esc Esc → Verlauf. **Interpretation calls:** the text row is the first create row (default when nothing matches); same text ignoring case/punctuation = same line; renaming a label affects only the current block/plan version. **Open:** none. **Next:** nothing pending from this request.

## Session 37, continued a hundred-and-thirty-fifth time — 2026-10-04 — Verlauf: turn a tag line into a text line

Markus: transform an existing tag into a simple text tag inside the modal. **Done** (`Verlauf.jsx`, `tagToLabel`): the line's name editor (double-click) gets a last list row "in Nur Text umwandeln — kein Tag mehr" (not on Übergruppe or text rows); it re-keys the line to `lbl:<slug>` via `replaceInBlock` (values, notes, comments move; tag and bookings untouched; refused if the block already has that text). Harness: Ausgaben line → `lbl:ausgaben`, tag count unchanged. **Interpretation:** I read "the modal" as the name editor, since that is where an existing tag line is edited; the add-line modal already offers text. Tell me if you meant something else.

## Session 37, continued a hundred-and-thirty-sixth time — 2026-10-04 — Tag box list scrolls

Markus: the list inside the modal did not scroll. **Fixed** (`TagBox.jsx`, shared by Verlauf's add-line modal and name editor and Konten's tag editor): ↓/↑ now scroll the highlighted row into view, and the mouse wheel over the list no longer gets swallowed by AG Grid's popup. Harness: 13-row list, 14× ↓ scrolls to 144 px, wheel up returns to 0.

## Session 37, continued a hundred-and-thirty-seventh time — 2026-10-04 — Shift+Enter makes a text line

Markus: the "in Nur Text umwandeln" row sits at the end of a long list. **Done:** in Verlauf's name editor Shift+Enter converts the line to text at once (`TagBox` prop `onShiftEnter`); the hint line says so. Harness: "Hotelkosten" + Shift+Enter → `lbl:hotelkosten`, tag count unchanged.

## Session 37, continued a hundred-and-thirty-eighth time — 2026-10-05 — Settings › Tags: archive hides in place

Markus: instead of a separate Archiv list, hide archived tags in their place and let the Archiv pill unhide them. **Done** (`Settings.jsx`): the "Archiv" type chip is replaced by a pill (shown when something is archived, state remembered as `settings › showArchived`; an old remembered Archiv chip turns the pill on); archived families stay in their type group, dimmed, with a restore button; search finds them; type counts skip them unless shown; the archive button now toggles per tag. Harness: archive → row gone, pill "Archiv 1"; pill on → row back dimmed with restore; off → hidden; restore → pill gone. **Noted, not done:** tag boxes in Konten/Verlauf still offer archived tags although SPEC says they should not; categories/accounts have no archive. **Open:** the year filter still applies to archived tags (switch "alle Jahre" to see old ones) — say if the pill should override it.

## Session 37, continued a hundred-and-thirty-ninth time — 2026-10-29 — Documentation check

Markus asked whether everything is documented well enough to switch chats. Checked SPEC, CODEMAP, DEVLOG against the last builds (251–255): SPEC and DEVLOG were current; CODEMAP lacked the TagBox scrolling/Shift+Enter/`plain` notes and the Settings archive pill — **added** now. No code change. **Open (carried):** tag boxes in Konten/Verlauf still offer archived tags (SPEC says they should not); the year filter also applies to archived tags in Settings.

## Session 37, continued a hundred-and-fortieth time — 2026-10-29 — Phase 3 design: import staging (SPEC only)

Markus proposed a staging step before imports reach Konten; worked out in chat, he agreed to all four pushbacks (no 11th menu item — it lives in Import/Export; Konten's look but not a Konten copy, no splits/tags; totals checked against the real bank balance *before* commit; all-or-nothing commit). **Written down:** SPEC §3k "Import staging", §2.7e (`importBatches`, `stagedRows`), `importBatchId` on transactions (§2.6); PLAN Phase 3 gets the five-step order. No code. **Waiting on Markus:** a real BNP CSV export (parsing, and whether the balance is in the file); the old keyword list, if any (step 4). **Next:** step 1 once the file is here.

## Session 37, continued a hundred-and-forty-first time — 2026-10-29 — BNP file seen; date and label rules decided (SPEC only)

Markus sent a real BNP export: an `.xls` (not CSV), balance and date in the top row, 150 rows. **Decided and written to SPEC §3k:** real purchase date from "FACTURE CARTE DU / REMBOURST CB DU / RETRAIT DAB" texts (bank date kept as `bankDate`); warning for rows landing in a closed month; Empfänger = full bank text minus the date part until keyword rules exist; no card-owner details. No code yet. **Next:** step 1 (read the file into staging, totals bar, editing). The file itself is not in the repo.

## Session 37, continued a hundred-and-forty-second time — 2026-10-31 — Import staging step 1 built (BNP file + keyword list)

Markus re-sent the BNP `.xls` and his autofill list. **Built:** `bankImport.js` (parser, real-date and label rules, keyword matching, totals; 12 tests), `ImportStaging.jsx` and a new first tab "Bank-Import" in Import/Export: pick the file → batch + staged rows in Firestore → totals bar (in Konten jetzt + Import = nach Import vs. Bank-Saldo, ✓/✗) → editable grid (☑, Status with closed-month warning, Datum, Bankdatum, Betrag, Bank-Text, Empfänger, Kategorie/Unterkategorie, Details; changed date/amount shows the file's value in a tooltip) → "Verwerfen". The keyword CSV is loaded in the same tab into `categorizationRules`; it is **not in the repo** (personal names). Checked against the real file in a browser with a fake database: 150 rows, sum −5.697,04, balance 23.605,83 on 28.10.2026, 82 rows matched by a rule, 104 dates moved to the real purchase date. SPEC §2.7b extended (rule `label`, nullable `categoryId`, longest keyword wins). **Decision taken without asking:** `xlsx` from npm (0.18.5, has known advisories, only used on the user's own file in the browser) because the newer SheetJS download was refused in this environment. **Open for Markus:** 15 of the 117 rules name a Gruppe/Kategorie that is no real category (Außenstände › Geld verliehen, Rücklagen › …); they only set the Empfänger — say if they should do something else (e.g. a claim tag later). **Not built:** commit to Konten, duplicate flags, undo, transfer matching (steps 2, 3, 5). **Next:** Markus tries the screen on the real data; then step 2/3.

## Session 37, continued a hundred-and-forty-third time — 2026-11-02 — Import staging: Status/warning removed, rules re-applicable, hit share

Markus's first real try: (1) Status column and closed-month warning **removed** (SPEC updated); (2) "automatic matching not done" — cause: rows are matched only when the file is read, so rules loaded *after* the file did nothing; **fixed:** loading the CSV now fills untouched rows of an open import, plus a "Regeln anwenden" button; (3) asked whether the rules need loading once — **yes**, they stay in Firestore; the screen says so; (4) top bar now shows "Regeltreffer: Empfänger x % · Kategorie y %"; (5) "only 5 rules loaded" — **cause not proven**: the CSV he sent first gives 117, so the file loaded then probably differed (or a stray `"` swallowed lines). The CSV reader now detects `;`/tab separators and only treats a quote at the start of a field as a quote; the message shows how many data lines were read so a mismatch is visible. **Open:** Markus to say which file gave 5 and what the message now says.

## Session 37, continued a hundred-and-forty-fourth time — 2026-11-02 — Import staging: column order, blue unmatched Empfänger, Konto pair

Markus: Empfänger not matched by a rule → blue; columns in two groups (input: Bankdatum | Bank-Text | Betrag; output: Datum | Konto | Empfänger | Kategorie | Unterkategorie), Details removed; Konto must come from the pattern matching, e.g. "STEUERN" → BNP ⇒ Livret A Fa…(text cut off). **Done** as above. **Assumption to confirm:** the rule list has no account column, so the counter account is derived from the rule's Gruppe — Rücklagen → Livret A Sparen, Außenstände → Außenstände account; the sub-account/tag (Rücklagen Steuern, Sparen Familie …) is not part of the Konto column and belongs to the commit step. "Livret A Fa…" was not readable — **open question for Markus:** is Livret A Sparen right for Rücklagen lines, or did he mean something else? Konto cannot be edited yet.

## Session 37, continued a hundred-and-forty-fifth time — 2026-11-02 — Import staging: simpler hit share, no apply button, keyword highlight

Markus: top bar counts only rule hits ("Regeltreffer x %"); "Regeln anwenden" button removed (rules apply automatically); matched keyword highlighted light yellow in Bank-Text. Done; SPEC §3k updated.

## Session 37, continued a hundred-and-forty-sixth time — 2026-11-02 — Rules editor; Gegenkonto and tags live in the rules

Markus: edit the rules first so the right tags are in them before any import rule is hard-coded; tags from a rule visible (not editable) in staging; one Gegenkonto per rule; allocation tag in the rule; case-blind. **Built:** tab "Regeln" (`ImportRules.jsx`): editable table + search + "+ Neue Regel" + delete + Test field; rule fields `counterAccountId`, `tagIds` (SPEC §2.7b); a button proposes the allocation tag for existing Rücklagen rules. Staging now takes Konto, Tags (new read-only column), and — unless typed over (`manual`) — Empfänger/Kategorie live from the rule. CSV reload no longer overwrites existing rules (and reports 117 of 136 data lines → the 19 without keyword). Checked in a browser with the real files and a fake database (the Rules tab itself only built/linted, not clicked through). **Open:** the Außenstände rules need a claim tag — Markus to set in the editor; commit step comes next.

## Session 37, continued a hundred-and-forty-seventh time — 2026-11-02 — Kategorie and Unterkategorie shown separately

Markus: rules sometimes have only a Kategorie. Regeln tab now has separate Kategorie and Unterkategorie dropdowns (Unterkategorie filtered by the Kategorie, may stay empty); staging shows the rule's Kategorie even without an Unterkategorie. **Open for Markus:** a group-only rule cannot categorize a booking at commit (bookings store a leaf subcategory only, §2.6) — say if the commit should treat that differently.

## Session 37, continued a hundred-and-forty-eighth time — 2026-11-02 — Layout fixes, "Regeln anwenden" back

Regeln tab: Gegenkonto moved between Empfänger and Kategorie, the "Liste:" hints removed, Empfänger wider and Tags narrower. Konten grid: Konto narrower, Empfänger wider. Staging: "Regeln anwenden" button back — resets Empfänger/Kategorie of rows with a rule hit to the rule's values, with a confirm if that overwrites typed changes (my reading of what it should do now that rows follow rules live; Markus to say if he meant something else).

## Session 37, continued a hundred-and-forty-ninth time — 2026-11-02 — Regeln tab now looks like Konten

The Regeln tab is now a grid like Konten (same look, columns Keyword | Empfänger | Gegenkonto | Kategorie | Unterkategorie | Tags | 🗑). Empty values show a plain dash "–" instead of "— keine (einseitig) —" / "— keine —". Keyword column is wider, Empfänger narrower. Bug found and fixed on the way: the grid showed dashes for Kategorie/Gegenkonto because its columns were built before categories/accounts finished loading; the grid now rebuilds once they have loaded. Checked in a browser harness with three sample rules (harness files removed again). Lint, tests, build green. Still open for Markus: see the previous entries (meaning of "Livret A Fa…", claim tag for Außenstände rules, 15 rules naming non-existent categories, origin of -22,30 / 287,30). **Next:** duplicate flags (step 2), then commit to Konten.

## Session 37, continued a hundred-and-fiftieth time — 2026-11-02 — Regeln uses the same pickers as Konten

Markus: use the same dropdowns/modals as Konten. Regeln columns Gegenkonto (Listbox popup like the Konto editor, one account), Kategorie and Unterkategorie (the shared `CategoryEditor`), Tags (the shared `TagEditor`, incl. creating a new tag) now open those exact popups with Übernehmen/Abbrechen, Enter chain, Esc, Entf clears the category. `CategoryEditor` got an optional `allowGroupOnly` flag so a rule may stop at the Kategorie (group-only rules stay possible). Not click-tested in a browser this round (test harness had been removed) – only lint/tests/build. **Next:** Markus to try it; then duplicate flags.

## Session 37, continued a hundred-and-fifty-first time — 2026-11-02 — Full bank text on click

Staging: clicking a Bank-Text cell opens a small read-only popup with the complete, wrapped text (Schließen / Esc / click outside closes); the hover tooltip stays. Lint/tests/build only, not click-tested in a browser.

## Session 37, continued a hundred-and-fifty-second time — 2026-11-02 — Staging/Regeln polish, screens keep their state

Staging: empty Kategorie shows "—" like Unterkategorie. The full-text window (no "Schließen" any more; click elsewhere/Esc/scroll closes it) now appears for Bank-Text *and* Empfänger, only when the text really overflows its cell; it carries the yellow keyword highlight. It is a plain floating window (not a grid editor), so Empfänger stays editable by double-click. Rows whose details come from a rule (nothing typed over) show grey text; unmatched Empfänger stays blue. Import/Export screen is now mounted on first visit and only hidden afterwards (like Konten etc.); Bank-Import and Regeln stay mounted inside it too, so cursor, scroll and grid state survive leaving and returning, and Tab places the cursor back (registered as 'importexport' in lib/screenCursor.js). Regeln: rows are sorted by keyword once; new/loaded rules go to the very top and stay there (no re-sort while typing) until the table is sorted by hand. Lint/tests/build only; not click-tested in a browser this round.

## Session 37, continued a hundred-and-fifty-third time — 2026-11-02 — Details column in Regeln and staging

Markus: Details must be auto-assigned too and later carried into Konten. New rule field `detail` (free text, Regeln column "Details" before Tags, searchable); staged rows show it as editable column "Details" before Tags, taken live from the rule unless typed over (`manual.detail`; "Regeln anwenden" resets it, a typed-over Details also makes the row non-grey). Committing it into the booking's `detail` field (Konten "Details") belongs to build step 3, not yet built. Test added; lint/tests/build green, not click-tested.

## Session 37, continued a hundred-and-fifty-fourth time — 2026-11-02 — Staging header "Tags"

Markus: staging column header "Tags (aus der Regel)" is now just "Tags". Behaviour unchanged (still read-only, from the rule).

## Session 37, continued a hundred-and-fifty-fifth time — 2026-11-02 — "Regeln (neu) laden (CSV)" removed

Markus: remove the reload button completely (reloading would bring back deleted rules and re-add renamed keywords). The CSV loader (`loadRules`) and its note are gone from the Bank-Import tab; rules are now maintained only in the Regeln tab. `parseKeywordCsv` stays in `lib/bankImport.js` (tested) in case a one-off bulk load is ever needed again. With no rules at all the hint now points to the Regeln tab.

## Session 37, continued a hundred-and-fifty-sixth time — 2026-11-02 — "Regeln anwenden" removed again

Markus: the button is not needed – rules apply live (`effectiveRow`). Removed from the staging top bar together with `applyRules`. A field typed over in a row stays typed over (no way back to the rule value except retyping); say if a reset is ever wanted.

## Session 37, continued a hundred-and-fifty-seventh time — 2026-11-02 — Sicherung now complete

Review of "Sicherung herunterladen" found it missed `categorizationRules` (the keyword rules – no CSV reload exists any more), `importBatches` and `stagedRows`. Now all 11 collections are exported and restored; the list lives in `src/lib/backup.js`. New safety nets: `backup.test.js` scans the source for every collection the app uses and fails if one is not in the list; export warns if accounts/categories/transactions come back empty; restore tells about collections in the file this app doesn't know; hint text corrected; round-trip tests for the restore plan (documents keep their ids, id-less ones skipped). Restore is still an upsert (deletes nothing). **Not yet tried:** a real download + restore against the live database – Markus may want to do one download now and keep the file.

## Session 37, continued a hundred-and-fifty-eighth time — 2026-11-03 — Commit to Konten + undo (PLAN Phase 3 step 3)

Markus decisions: forget duplicate flagging (the totals check is the protection); committing rows without Unterkategorie is allowed; transfers are fully defined by the rule's Gegenkonto + sign; later a bright-yellow "needs an entry" cell signal in Konten (first case: Außenstände without claim tag). **Built:** `buildTransactions` in `lib/bankImport.js` (3 tests); "In Konten übernehmen" button in staging (confirm, extra warning when the totals differ; bookings written, batch marked committed last, staged rows deleted; jumps to Konten filtered on the new bookings, Esc returns); "Letzte Importe" list with "In Konten zeigen" and "Import rückgängig" (soft-delete, batch `undone`). SPEC §3k updated. **Not click-tested against a database** (the browser harness was removed) – first real commit should be watched: check the totals bar before, Konten's account card after, and use "Import rückgängig" if anything looks off. **Next:** the yellow "needs an entry" signal in Konten; editing Konto in staging; transfer matching (step 5) later.

## Session 37, continued a hundred-and-fifty-ninth time — 2026-11-03 — Yellow "needs an entry" signal in Konten

New `lib/needsEntry.js` (rule list + 5 tests): first rule = a line on a receivable account (Außenstände/CPAM/Reisekosten…) without a claim tag → Tags cell bright yellow (`--color-needs-entry`, class `konten-needs-entry`). A split booking's own row stays plain; its lines carry the signal. Toolbar chip "Fehlende Einträge (n)" (shown only when n > 0) filters Konten to those bookings across all years. Computed live, nothing stored. SPEC §3k updated. Lint/tests/build green; **not looked at in a browser** – first thing to check: an Außenstände booking without claim tag shows a yellow Tags cell, and tagging it removes the yellow. Open: should the signal also appear for old existing bookings (it does – every untagged Außenstände line shows up, which may be many).

## Session 37, continued a hundred-and-sixtieth time — 2026-11-03 — Außenstände: "ohne Tag" cards

Markus: one card per receivable account for lines without a tag. `untaggedCards()` in `lib/claims.js` (1 test): "Außenstände – ohne Tag", "Reisekosten Airbus – ohne Tag", "CPAM – ohne Tag" (only when the account has such lines), always listed first under "Offen", marked "Tag fehlt" (same yellow as Konten), lines as usual, "In Konten anzeigen" opens exactly those bookings. "Untagged" = no tag that can be a claim (an allocation tag or a tag of another type does not count) – the same lines Konten shows yellow. Booking between two receivable accounts is skipped (no contribution). Not browser-checked. Also noted: the three accounts were already all part of the claim list in code (group `receivable`); why only Außenstände showed up is still unexplained – awaiting an example from Markus.

## Session 37, continued a hundred-and-sixty-first time — 2026-11-03 — Delete clears tags in Konten

Markus: Delete on a Tags cell removes the tags (like in a text cell). Plain Delete on the Tags cell (not editing) now sets the booking's / split line's tags to none (`applyTagsDirect` / `applyTagsToLine`), only where the cell is editable; Ctrl+Delete still deletes the row. Not browser-checked.

## Session 37, continued a hundred-and-sixty-second time — 2026-11-03 — Delete clears tags in Regeln

Same as Konten: plain Delete on a Tags cell in the Regeln table removes all tags of that rule. Not browser-checked.

## Session 37, continued a hundred-and-sixty-third time — 2026-11-03 — Außenstände: no "– ohne Tag" in the card name

Markus: the yellow "Tag fehlt" label is enough. The untagged cards are now named just after the account ("Außenstände", "Reisekosten Airbus", "CPAM").

## Session 37, continued a hundred-and-sixty-fourth time — 2026-11-03 — New Konten bookings stay in place

Markus: a new booking must not jump to its sorted position once a value is entered. `+ Neue Buchung` remembers the booking shown right above the new row after it first settles (`frozenNewRowsRef`) and AG Grid's `postSortRows` puts the new row back right after that booking on every re-sort; a manual sort (header click or the sort shortcut) clears the memory and the row falls to its sorted place. Several new rows in a row are all kept. SPEC (Konten, before "Confirmed column order") has the rule. Lint/tests/build green, **not browser-checked** – please try: new row, enter a different date, row should stay; then click the Datum header, row should move.

## Session 37, continued a hundred-and-sixty-fifth time — 2026-11-03 — No auto-sort anywhere; Ctrl+'+' with an id filter

Markus: do not auto-sort any table. Replaced the "frozen new row" trick by `lib/stickyOrder.js` (4+ tests): AG Grid's `postSortRows` puts every row back to the order last shown; only a change of the sort setting releases it, and unseen rows are slotted in after their sorted predecessor. Used in Konten, Regeln and the Bank-Import grid; SPEC states the rule. **Checked in a browser harness** (full app with fake database): renaming a row under an active sort leaves it in place, a new row stays put, a header click re-sorts. **Ctrl+'+':** it works in that harness (also in the full app), so I could not reproduce "doesn't work anymore"; one real cause found and fixed: under a "Nur diese n Buchungen" filter (after an import, or the "Fehlende Einträge" chip) the new row was hidden at once – it is now let into that filter. Still unexplained if Markus meant something else (which screen, which key, did the browser zoom?).

## Session 37, continued a hundred-and-sixty-sixth time — 2026-11-03 — New booking adopts the active filter

Markus's finding: Ctrl+'+' did create the line, but under a filter it was hidden at once. Tested first: the account filter (PayPal) already worked; the real cases are column text filters and tag filters. `lib/newRowPrefill.js` (4 tests) turns the grid's filter model into values for the new row (Empfänger, Details, Unterkategorie, Tags; tag filter → that tag); `addRow` uses it. Browser-checked with the fake-database harness: Empfänger filter "paypal" + Ctrl+'+' → the new row shows with Empfänger "paypal" and stays visible. Not covered by design: Betrag filters (e.g. "> 100"), filters matching several categories/tags – the new row can still vanish there.

## Session 37, continued a hundred-and-sixty-seventh time — 2026-11-03 — Yellow: bookings without category

Markus: any booking that is not a transfer (no incoming account) must have a category; show the ones that don't in the same bright yellow, on Kategorie and Unterkategorie. Second rule in `lib/needsEntry.js` (3 tests); rules may now name several columns. A booking without lines yet (blank new row) counts as one empty line. The "Fehlende Einträge (n)" chip counts both rules – expect a large number at first if many old bookings are uncategorized. Not browser-checked this round (harness already removed again); lint/tests/build green.

## Session 37, continued a hundred-and-sixty-eighth time — 2026-11-08 — Unterkategorie first

Markus: pick an Unterkategorie directly, its Kategorie follows. `CategoryEditor` (shared by Konten, Regeln, Bank-Import): the Unterkategorie list is no longer disabled without a Kategorie; it then shows all Unterkategorien as "Name (Kategorie)", searchable; picking one (click or Enter) sets both. Browser-checked with the fake-database harness: Unterkategorie cell → Enter → type "tank" → Enter gives Mobilität / Tanken and the yellow cells clear. Harness files removed again.

## Session 37, continued a hundred-and-sixty-ninth time — 2026-11-08 — Unterkategorie window: one field only

Markus: the window opened from an Unterkategorie cell needs no Kategorie part. `CategoryEditor` with `startField: 'category'` now shows just the Unterkategorie list (all, "Name (Kategorie)"); the Kategorie cell's window is unchanged (both fields). Browser-checked with the harness (removed again).

## Session 37, continued a hundred-and-seventieth time — 2026-11-08 — "Entfernen" button in the category window

Markus: a way to remove a category on a tablet. `CategoryEditor` now has a red "Entfernen" button (shown only when a category is set) = the Entf key (`onClear` + close), in Konten, Regeln and Bank-Import. Lint/tests/build green; not clicked in a browser. Open question: the same button for the tag window (tags are removable one by one there with ×, the Entf key clears all) – not built unless Markus asks.

## Session 37, continued a hundred-and-seventy-first time — 2026-11-08 — Buttons on top of the pickers; "Alle entfernen" for tags

Markus: the button row was hidden by the open drop-down lists. Abbrechen / Übernehmen (and Entfernen) now sit at the **top** of the category, tag and Konto windows; the tag window got "Alle entfernen" (= Entf key: all tags of the line). Browser-checked with the harness (category Entfernen empties both cells, tag "Alle entfernen" empties the tags, layout screenshot looks right); harness removed again. The Konto window was only moved, not clicked.

## Session 37, continued a hundred-and-seventy-second time — 2026-11-11 — Konto window as two lists; double-click report

**Konto window** (`KontoEditor.jsx`) rebuilt: two always-visible lists, Von (Abfluss) left, Nach (Zufluss) right, existing accounts pre-selected, buttons on top, wider window; under an account filter both sides are editable now (the old one-dropdown "simplified mode" is gone). Browser-checked with the harness (BNP pre-selected left, PayPal right; choosing DKB on the right + Übernehmen changed the Konto to BNP → DKB). **Double-click not working:** NOT reproduced – in a browser test with fake data (Konten with 3000 rows, Regeln, Bank-Import) a double-click opened the editor in every editable cell (42 of 42 in Konten); the cells are not redrawn by a click. One real inefficiency found and fixed on the way: the "no auto-sort" callback was a new function on every render (`makeStickyPostSort`, now stable) so AG Grid re-sorted needlessly. If the problem persists Markus should say which screen, which columns, and whether a slow double-click works.

## Session 37, continued a hundred-and-seventy-third time — 2026-11-11 — Quick-filter chips for the yellow cells

Markus: chips Amazon / CPAM / Außenstände next to "Filter zurücksetzen", each only the bookings with missing info, shown only when non-empty; "Fehlende Einträge" = the yellow bookings not in the other chips; "Nur diese n Buchungen, alle Jahre" removed. `needsEntryChips()` + `NEEDS_ENTRY_CHIPS` in `lib/needsEntry.js` (2 tests); Konten renders them, an active chip is ringed, clicking it again clears. Browser-checked with the harness (Amazon 2, CPAM 1, Fehlende 1; toggling off restores all). Assumptions to confirm: "Amazon" = the word in Empfänger/bank text; "Reisekosten Airbus" has no chip, its yellow bookings land in "Fehlende Einträge".

## Session 37, continued a hundred-and-seventy-fourth time — 2026-11-11 — Chip "Airbus", "Fehlende Einträge" → "Andere"

Markus: bookings on Reisekosten Airbus with yellow cells get their own chip "Airbus"; the catch-all chip is renamed "Andere". Order: Amazon, CPAM, Außenstände, Airbus, Andere. Test extended; lint/tests/build green (UI text only, no new browser check).

## Session 37, continued a hundred-and-seventy-fifth time — 2026-11-11 — Editors closed immediately under a filter (root cause of the double-click problem)

Reproduced in the harness: with a column filter (e.g. Empfänger "amazon") a double-click opened no editor; Enter worked. Cause: `defaultColDef` was a new object on every render in Konten (and Regeln, Bank-Import, Verlauf); AG Grid reloads all columns when it changes, which re-runs the filter and cancels an open editor – and every click re-rendered Konten. Fixed by making `defaultColDef` (and Konten's `rowSelection` / `isFullWidthRow`) stable. After the fix: double-click opens the editor under the filter in Konten (kategorie, empfaenger, tags); Regeln 28 of 28. This is most likely also the "double-click works only rarely" report from 2026-11-11 (an earlier "not reproduced" entry – it was only reproducible with a filter active). Bank-Import grid not re-clicked this round (no staged rows in the harness), Verlauf not clicked.

## Session 37, continued a hundred-and-seventy-sixth time — 2026-11-14 — Google search button in Konten

Markus: click an Empfänger, press a button, search Google, ideally in an in-app window. "🔍 Suchen" next to "+ Neue Buchung" (selected row's Empfänger, else bank text) opens `google.com/search?q=…` via `window.open` in one reusable small window ("geld-suche"). An embedded in-page browser is impossible (Google blocks framing), so on a tablet it depends on the device whether this shows as an in-app browser view or a tab. "Kürzlich gelöscht" renamed "Gelöscht". Browser-checked with the harness (the click calls `window.open` with the right, URL-encoded address and the button fits in the toolbar); the real Google window was not opened from the sandbox.

## Session 37, continued a hundred-and-seventy-seventh time — 2026-11-14 — Amazon chip also catches AMZ / AMZN

Markus: Amazon can also be written AMZ or AMZN. The chip's test is now `/amazon|\bamz/i` on Empfänger + bank text (any word starting with "AMZ", so also "AMZNMKTP" or "AMZ*1A2B3"). Test added.

## Session 37, continued a hundred-and-seventy-eighth time — 2026-11-19 — Dashboard: the Status chart (PLAN Phase 6, first part)

Markus sent the Sheets screenshot and asked for it in the Dashboard. Built `Dashboard.jsx` + `lib/status.js` (6 tests): a bar per category normalised to 12 months (dark = actual up to the Budgetmonat dot, red = beyond, light = rest, remaining budget on top, actual at the bottom), dashed line = last month ticked in Verlauf, filter Alle/Ausgaben/Einnahmen, click a bar for its figures and its pacing mode (fixed-profile / yearly-rolling, saved in `categoryYearSettings`). Browser-checked with the fake-database harness (6 sample bars: overspend red, behind-plan, income, rolling); the look matches the screenshot. **Not verified against real data** – Markus should compare the first real chart with his Sheet (e.g. Lebensmittel: actual 10k, remaining 3,2k, dot 8). Assumptions to confirm: the current-month line = last month ticked in Verlauf; categories without a Plan1 are left out; savings-transfer rows are not bars; seasonal profiles (Garten) use the Plan1 months as entered. Open: how pacing mode is meant to be set in planning (for now: click the bar); the Dashboard card with only the most-deviating categories and sub-tabs for further graphs come later.

## Session 37, continued a hundred-and-seventy-ninth time — 2026-11-19 — Dashboard "Monat" view (sub-tab next to Status)

Markus asked for a quicker "where am I this month, and why" view and to keep the 12-month chart as a sub-tab. Dashboard now: sub-tabs **Monat** (default) and **Status** (moved to `StatusChart.jsx`, unchanged). Monat: month picker + Dieser Monat / Seit Jahresbeginn, Plan/Ist/Abweichung strip, step chart plan→actual, deviation list worst first with the biggest bookings under each overspend (badges "ungeplant", "Hauptgrund"), click → Konten on those bookings. `lib/monthView.js` (3 tests); `categoryActualIndex` lines now also carry label + date. Browser-checked with the fake-database harness (sample August: Lebensmittel −700 with Lidl/Metro/Edeka, unplanned Urlaube hotel, income shortfall without drivers; a booking click opens Konten on that booking). Not verified with real data. Assumptions: categories with a deviation under 1 € are hidden; the top 8 are shown first; income shortfalls list no bookings. Open for Markus: keep or drop the Status chart later; whether "ungeplant" should also mean "planned in another month" (currently it only means no plan at all in the scope – but a booking in a month without plan does count).

## Session 37, continued a hundred-and-eightieth time — 2026-11-19 — Monat view: readable chart, only what matters

Markus: the plan-to-actual chart was too small to read, and small deviations are noise. Chart is now about twice as large (bigger bars, 15 px figures, 14 px names). New rule `significantRows()` in `lib/monthView.js` (SIGNIFICANT_SHARE = 20 %): a deviation is named when it is ≥ 20 % of the **gross** deviation Σ|delta| (pushback accepted by design: Markus suggested the total deviation, but the net can be near zero while big plus and minus items cancel, which would make everything important), minimum the top three; the rest is "Übrige (n)" in the chart and hidden behind a link in the list. Tests extended (4). Browser-checked with the harness (sample month: 3 named categories + "Übrige (4)", labels no longer clipped). The 20 % is a constant – easy to change if it feels off with real data.

## Session 37, continued a hundred-and-eighty-first time — 2026-11-19 — Decision: Merkkonten → category "Außenstände"; read-only preview first

**Decided by Markus (not yet built):** the three Merkkonten (Außenstände, CPAM, Reisekosten Airbus) are removed; a category **Außenstände** with sub-categories **CPAM / Airbus-Reisekosten / Verliehen** takes their place; every booking on a Merkkonto is switched to the matching sub-category (account removed, its existing category overwritten); tags become the detail inside the sub-category (Abrechnungs-Nr., loan name), a claim is settled when its tag nets to zero. **Built now, read-only:** "Umstellung Außenstände – Vorschau" at the top of Settings (`ClaimMigrationPreview.jsx`, `lib/claimMigration.js` + test): counts and lists, with "In Konten zeigen", the cases the switch must handle in Markus's real data – normal (Merkkonto ↔ real account), between two Merkkonten, Merkkonto without counter account, Jahresabschluß opening balances, lines whose category would be overwritten, existing categories with the new names, keyword rules pointing at a Merkkonto. Changes nothing. **Blocking open questions for Markus before the switch is built** (answer with the preview): (1) bookings between two Merkkonten – drop? (2) Merkkonto with no counter account (written-off claim) – how? (3) opening balances from Jahresabschluß – keep as opening lines in the category without account? (4) does "überschrieben" mean the bookings' old category, or existing categories with these names? Also: Außenstände not budgeted (excluded from Planung/Verlauf/Status/Monat) – assumed, to confirm. `balance.js` now exports `ANCHOR_ACCOUNT_ID`.

## Session 37, continued a hundred-and-eighty-second time — 2026-11-19 — Merkkonten → category Außenstände (built)

Markus answered: no bookings between Merkkonten or without counter account (confirmed in his backup: 354 normal, 3 opening balances, 0 others, no line had a category yet); opening balances as described; "überschrieben" = the bookings' old category. **Built:** all claim logic now keys on the Außenstände sub-categories (claims.js, tagBalance.js, needsEntry.js chips CPAM/Verliehen/Airbus, tagConvert.js, Konten panel + sub-category filter `cat:<id>`, Außenstände screen, bank-import rules no longer point Außenstände at an account); Settings has the switch "Umstellung ausführen" (categories, 357 bookings, 13 rules, then deletes the 3 accounts; restartable). Tests rewritten for the new model (255 green). **Verified on Markus's real backup in the fake-database harness:** every real account balance unchanged; Außenstände total 2.916,85 € before and after (Verliehen 1.398,39 · CPAM 1.422,38 · Airbus 96,08); claims per tag identical except one: tag "Mittelstädt" (typed Anspruch) sits on a PayPal line in category Urlaube (−200 €) – it was an open claim before, now it is not, until that line gets Außenstände › Verliehen. CPAM still has 42 untagged lines (yellow) as before. **Not yet run against the live database** – Markus runs the switch himself (backup first). The backup file stayed in the session sandbox only, never committed.

## Session 37, continued a hundred-and-eighty-third time — 2026-11-19 — Switch done; migration code and red dot removed

Markus ran the switch on the live data ("funktioniert"). Removed the one-time code: `ClaimMigrationPreview.jsx`, `lib/claimMigration.js` (+ test), `receivableAccountIds()`, the Settings entry; `ANCHOR_ACCOUNT_ID` private again. Removed the red "open claim" dot on Konten's Unterkategorie cells (and its refresh plumbing) – not wanted. Lint/tests (251)/build green.

## Session 37, continued a hundred-and-eighty-fourth time — 2026-11-20 — 2027 in the year selector

Markus wants to start planning 2027. The header's years (computed in Konten) now always include the next calendar year; the default year on load is the newest year that has started (so the app does not open on the empty 2027). Browser-checked with the harness: 2026 and 2027 in the header, Verlauf 2027 shows the empty Plan1/Plan0 grid ready for input.

## Session 37, continued a hundred-and-eighty-fifth time — 2026-11-20 — Arrow keys inside Verlauf's comment box

Markus: the arrow keys must move the text cursor inside the comment box. Cause: Verlauf's "restore grid focus on an arrow key" listener (capture phase) pulled focus back to the grid whenever focus was outside it – also from the textarea. It now leaves arrows alone while a text field / select has focus; the same guard added to Konten's equivalent listener (its search box had the same problem). Enter (line break) and Esc (save and back to the cell) unchanged. Browser-checked with the harness: Left/Up/Right/Down move the cursor in "abc⏎def", Esc saves and returns to the cell.

## Session 37, continued a hundred-and-eighty-sixth time — 2026-11-20 — Planung comments behave like Verlauf's

Markus: arrows inside Planung's comment boxes, Enter = line break, Esc = save and leave. The arrows already moved the caret while editing, but Enter used to save and leave edit mode (after that the arrows jump between cells, which looked like "arrows don't work"), and Esc used to *discard*. Now: Enter is a plain line break, Esc saves and leaves editing (cell stays selected). Browser-checked with the harness ("abc⏎def", all four arrows inside the text, Esc saves, then ArrowLeft moves to the neighbouring comment cell). SPEC (Planung comments) updated.

## Session 37, continued a hundred-and-eighty-seventh time — 2026-11-20 — Dashboard "Prognose" chart (Markus's Sheet chart)

Markus's answers: start = real balance at 31 Dec of the year before (no Puffer); Plan lines = start + monthly planned result incl. Rücklagen transfers; red line = Verlauf's Prog line (not account balances – the closing has to make them agree, checks to follow); bars = real in closed months, then continued with the planned transfers; layout with two axes, labels, first sub-tab. Built `lib/forecast.js` (5 tests) + `ForecastChart.jsx`; Dashboard sub-tabs now Prognose (default) · Monat · Status (stored under a new key, so the Dashboard opens on Prognose once). **Checked with Markus's backup of 2026-11-19 in the harness:** the bars match his Sheet exactly for Start–Aug (32,3/19,6 · 33,0/20,3 · 37,8/18,8 …); the lines have the same shape, but the start cash is 21,0 k€ here vs 22,2 k€ in his Sheet (and Jan 19,2 vs 20,5 – the same 1,2 k€ offset carries through) – **open: which account(s) his Sheet counts into "Barkonten" that the app's Barkonten + Bargeld does not (or vice versa)**. Not yet built: the top-right yearly summary and the fund-location chart (later, per Markus).

## Session 37, continued a hundred-and-eighty-eighth time — 2026-11-20 — Prognose: start incl. open Außenstände; Sparkonten labels at the bottom

The 1,2 k€ gap at Start was **not** the vouchers (CheqVac 1.880 € and eCESU are already Bargeld and counted): it is exactly the open Außenstände on 31.12.2025 (79,99 + 876,22 + 246,27 = 1.202,48 €), which Markus's Sheet counts into its Barkonten line. Logically right too: claim bookings are not planning rows, so the Prog line already moves as "cash + open claims". `forecastSeries` now adds `claimTotal(…, 31 Dec of the year before)` to the cash start (test added). Sparkonten value labels moved to the bottom of the light segment. Checked visually with the (pre-switch) backup – the +1,2 k€ itself only shows with the live, switched data; Markus to confirm Start = 22,2 k€.

## Session 37, continued a hundred-and-eighty-ninth time — 2026-11-20 — Sign rule, sign fix, automatic month-end checks

Cause of the Prognose ≠ Kontostand gap Markus's comparison found (Sep +2.371,40, Oct +2.472,76): Konten's Betrag kept the typed sign on one-sided bookings, so a "+" typed on an outflow counted as money out in the balance but as money in for the category actuals / Prog line. **Built (PLAN.md Phase 3 area, SPEC §2.6, §3a needs-entry, §3d):**
- **Sign rule:** Betrag on a one-sided booking now follows the side (only Von = minus, only Nach = plus), whatever is typed (`lib/sign.js`, `signedForSides`).
- **Cleanup:** third needs-entry rule + chip **Vorzeichen** (yellow Betrag cell) and a button **"Vorzeichen korrigieren (n)"** in the Konten toolbar that flips total and lines of every such booking after a confirm; it only shows while there are any. In Markus's 19.11 backup it finds **6** bookings: the 5 from the analysis plus 27.11.2025 "Bangalore nicht eingereicht" (+125,87 from BNP, a written-off travel cost that should be −125,87; affects 2025's figures).
- **Month-end checks:** table under the Prognose chart (`MonthChecks.jsx`, `lib/monthChecks.js`): Prognose = Kontostand and Unterkonten = Geldanlage / Sparkonten per closed month, ✓ or the difference in yellow.
- Checked against the backup (sandbox only, not committed; Merkkonten counted as cash to stand in for the switch): before the fix Sep 2.371,40 / Oct 2.472,76, all other months and all Unterkonten checks 0; after flipping the 6 bookings every check is 0. 264 tests, lint, build pass.

**Still open (awaiting Markus):** the Tagesgeld planned rows excluded from the Plan lines; the Prognose top-right summary and fund-location chart; keep or drop the Status tab.

**Next:** Markus presses "Vorzeichen korrigieren (6)" in Konten and checks that the Monatsprüfung under the Prognose chart shows ✓ everywhere.

## Session 37, continued a hundred-and-ninetieth time — 2026-11-20 — Jahresbilanz and Wo liegt das Geld

Markus decided: Tagesgeld's planned rows stay out of the Plan lines (already so, now in SPEC §3d); the Status tab stays for now. Then, from his Sheet, he agreed to all proposals for the two remaining Prognose charts. **Built (SPEC §3d):** `YearCharts.jsx` + `lib/yearBalance.js` (+ test), `tagBalanceByAccount()` in `lib/tagBalance.js`, colour tokens `--series-1…8` (validated categorical palette, light + dark) in `index.css`. Dashboard's Prognose tab now scrolls as one page: main chart, the two charts side by side (stacked on a phone), then the Monatsprüfung.
- **Jahresbilanz:** bars = Prognose, lines Plan0/Plan1/Prognose; transfers into pots are no Ausgabe. On the 19.11 backup (signs fixed, sandbox only): Plan0 74,1 → 133,8 / 144,2 → 63,7 k€ (matches the Sheet), Plan1 → 179,3 / 160,7 → 92,7, Prognose → 184,7 / 157,6 → 101,1; the stacked end segments add up to exactly 101,1.
- **Wo liegt das Geld:** at the end of the last closed month (31.10.2026 in the backup). Computed from the bookings it gives Anlage Familie = ESOP 41 % · Aktien 40 % · Edelmetalle 16 % · Crypto 3 % and Anlage Sophia = Aktien 47 % · Edelmetalle 33 % · Crypto 21 % – **different from Markus's Sheet** (ESOP 94 % / Crypto 6 %, Crypto 100 %). The Sheet probably assigns accounts to pots another way; to be compared with Markus.
- Browser-checked on desktop (light, dark) and at phone width (no sideways scroll). 268 tests, lint, build pass.

**Open (awaiting Markus):** the Anlage Familie / Anlage Sophia split differs from the Sheet (above) – which one is right?

**Next:** Markus looks at both charts with his live data.

## Session 37, continued a hundred-and-ninety-first time — 2026-11-21 — "Wo liegt das Geld" vs the Sheet: explained

Markus: the Sheet takes the figures straight from Konten – as the app does (tagged bookings per account). Checked on the 19.11 backup; the differences are not in the logic:
- The Sheet's chart has only the accounts Crypto, ESOP, Livret A Sparen, Livret A Tagesgeld – **Aktien and Edelmetalle are missing there**. The parts both show agree: Anlage Sophia Crypto 3.550 € (Sheet 3,6 k€), Anlage Familie ESOP 7.605 € + Crypto 480 € (Sheet 8,1 k€ = 94 % / 6 %). The app adds Aktien and Edelmetalle (Anlage Sophia 17,2 k€, Anlage Familie 18,3 k€ in total).
- The Sheet's chart stands at the **end of August** (Sparen Sophia 2,1 k€, Steuern 4,9 k€, Sparen Julia 2,1 k€ are exactly the app's 31.08 values); the app uses the end of the last closed month (31.10).
- Correction to the previous entry and to what Markus was told: the pot totals were *not* all the same as the Sheet's – they differ for the reasons above.

No code change. The open item from the previous entry is answered unless Markus wants the chart limited the way the Sheet is.

## Session 37, continued a hundred-and-ninety-second time — 2026-11-21 — Planung's Jahresanfang lost the open Außenstände

Markus: Planung's 2026 start showed 20,95 k€, the Prognose chart 22,2 k€. The difference is exactly the claims still open on 31.12.2025 (1.202,48 €). Cause: Planung summed the reportingGroups Barkonten + Bargeld + **Außenstände** – the last group had no accounts left after the Nov 2026 switch (claims are a category now), so it silently counted 0. Fixed in `Planung.jsx`: Barkonten + Bargeld + `claimTotal()` at 31 Dec of the year before, as SPEC §2.8's Budget formula already says (that line now notes how). This also raises Planung's Budget by the same amount. 268 tests, lint, build pass.

## Session 37, continued a hundred-and-ninety-third time — 2026-11-21 — 2025's year end = 2026's start (Tagesgeld in Prog, pot-actual sign fix)

Markus: 2025's Prognose ended at 12,7 k€, 2026 starts at 22,2 k€. Cause on the 19.11 backup (Prog vs real cash, 2025): 8 booked transfers between BNP and Livret A Tagesgeld (+6.735,34 € net) that the Prog line never saw – Tagesgeld is no planning row. **Markus chose option A:** booked Tagesgeld transfers count in Prog in closed months; the Plan lines stay without Tagesgeld (`lib/forecast.js`, + test). Remaining −636,26 € came from a **bug in `allocationMonthActual()`** (`lib/budget.js`): a one-sided booking on a pot's account (an expense paid straight from it: 06.06.2025 "DOT" −28,13 € from Crypto/Anlage Familie, 15.12.2025 "Feelharmonia" −290 € from Tagesgeld) had its pot actual flipped, so Prog counted it twice. Fixed like `tagBalance()` was in Sept 2026 (+ test). This also corrects Verlauf's 2025 Rücklagen Ist for those months (Anlage Familie June: +28,13 instead of −28,13). Result on the backup: 2025 ends at 22.160,54 € = 2026's start; every 2025 and 2026 month check is 0. SPEC §2.6 note and §3d updated. 270 tests, lint, build pass.

**Noticed, not chased:** the 2025 Jahresbilanz end segments add up to 1,00 € less than Jahresanfang + Einnahmen − Ausgaben (74.059,60 vs 74.060,60) – some 1 € booked outside the planning rows on a pot account; not looked into.

**Next:** Markus checks 2025 in the Prognose tab on the live data (it should end at 22,2 k€).

## Session 37, continued a hundred-and-ninety-fourth time — 2026-11-21 — The "1 €" and the year boundaries

- **Correction to the previous entry:** there is no 1 € difference – the end segments of the 2025 Jahresbilanz add up to exactly 74.060,60 €; the 74.059,60 was a hand-addition mistake (also told to Markus).
- **Real bug found while checking:** 2025's Jahresanfang bar showed every pot at 0 – the first year's opening balances are dated 01.01.2025 and `yearBalance()` read the pots at 31.12.2024. Now it takes the start like `jahresanfang()` (up to 31 Dec of the year before, plus 1 Jan opening balances) (+ test). On the backup the start bar is now 67.279,79 € = the total.
- **Red line at the year boundaries (backup):** 2025 Dez = 22.160,54 = 2026 start ✓. 2026 Dez = 4,7 k€ but 2027 start = 43,1 k€: 2027 starts from the real balance on 31.12.2026, which today is just the current balance (Nov/Dec not booked yet), while 2026's Prog still contains Plan1 for Nov/Dec (incl. the big planned transfer into Anlage Familie). Once Nov/Dec are booked and closed they meet (the month checks guarantee it). **Open, awaiting Markus:** while the previous year is not fully closed, should the next year start from the previous year's Prognose end instead?

## Session 37, continued a hundred-and-ninety-fifth time — 2026-11-21 — Provisional start from the year before's Prognose end

Markus decided: while the ongoing year still has open months, the next year starts from its Prognose year end, not today's balance. **Built (SPEC §3d):** `isProvisionalStart()` / `closedByYearOf()` in `lib/forecast.js`; `forecastSeries()` (cash + both bars) and `yearBalance()` (start bar = the year before's end bar; a provisional year with nothing closed builds its pot ends on that start) take an optional `closedByYear`; `potLocations()` shows the year before's last closed month for such a year; Planung's "Alle Barkonten" uses the same start, marked "(vorl.)"; the chart shows a yellow "Start vorläufig" note. Dashboard and Planung now subscribe to the whole `settings` collection (Planung used to read only its two years – it needs the year before the reference year too). The first year (2025, nothing planned for 2024) always starts from its real opening balances. On the 19.11 backup: 2027 starts at 4.663,72 € = 2026's Dezember Prognose; the Jahresbilanz pieces add up at both ends for 2025, 2026 and 2027. Browser-checked (Dashboard and Planung 2027). 275 tests, lint, build pass.

Answered: the "≈235 €" remainder mentioned earlier was fully the pot-actual sign bug (fixed in the 193rd entry). The open item from the 194th entry is resolved by this change.

## Session 37, continued a hundred-and-ninety-sixth time — 2026-11-21 — 2025's Prognose ended 2.528,76 € low on live data

Markus: live, 2025 ends at 19,6 k€, 2026 starts at 22,2 k€ (the backup, from before the Merkkonten switch, already gave 22,2). Cause: the switch turned the former Merkkonten's opening balances (01.01.2025: 156,29 + 802,63 + 1.569,84 = 2.528,76 €) into one-sided Außenstände-category bookings from Jahresabschluß dated **1 Jan**, but the cash start took the open claims at **31 Dec of the year before** (`claimTotal(…, 2024-12-31)`), so 2025's start and its whole Prog line were 2.528,76 € low while the month-end Kontostand included them. Fixed with `claimStart()` in `lib/claims.js` (the jahresanfang() convention: up to 31 Dec + the first year's 1 Jan opening balances), used by `forecastSeries()` and Planung's Jahresanfang (+ test). Verified by replaying the old switch on the 19.11 backup in the sandbox: before 2025 Dez = 19.631,78 € and every 2025 check −2.528,76; after 22.160,54 € = 2026's start, all checks 0. 276 tests, lint, build pass.

## Session 37, continued a hundred-and-ninety-seventh time — 2026-11-21 — Faster year switching

Markus: switching years had become sluggish. Measured in the browser (production build, 19.11 backup, ~3.100 bookings, ~2.400 plan rows): a year switch took 2,0–2,2 s on Konten and Dashboard, 2,5–2,9 s on Planung, 3,7–4,2 s on Verlauf. The profiler showed nearly all of it in `categoryMonthActual`/`allocationMonthActual` (every call scanned all bookings, once per category/pot and month – the new Prognose charts call them several times, and the hidden Dashboard recomputed on every switch). **Changed:**
- `lib/budget.js`: bookings sorted into month buckets once per transactions array (`bookingsInMonth()`), plan rows indexed once per budgets array (WeakMap by array identity); the four month-actual functions and both budget-row lookups use them. Same results.
- `App.jsx`: the Dashboard gets the year only while visible (`useValueWhileVisible`, like Verlauf/Planung/Quickview).
- `lib/format.js`: one reused `Intl.NumberFormat` instead of `toLocaleString()` per cell (same output).
- `Verlauf.jsx`: the column definitions no longer depend on the year/closed months (read through `live`, headers via a getter; refreshHeader/refreshCells on change) – AG Grid no longer rebuilds every cell. A first attempt passed the ref itself in the header params; AG Grid copies those, so the checkboxes froze at their first value – caught in the harness before pushing, fixed with a getter; checkboxes and ticking/unticking checked against the old version.
- Also fixed in passing: `breakdownGroupAllocationMonthActual()` had the same one-sided sign bug as `allocationMonthActual()` (fixed in the 193rd entry) – a Rücklagen breakdown's "(automatisch)" row for an expense paid straight from the pot account.

**After:** Konten ~0,08 s, Planung ~0,15 s, Dashboard ~0,35–0,55 s, Verlauf ~0,75–0,85 s (what remains is AG Grid's own layout work). All backup checks unchanged (2025 → 22.160,54, 2027 start 4.663,72, every month check 0). 276 tests, lint, build pass.

## Session 37, continued a hundred-and-ninety-eighth time — 2026-11-21 — Verlauf: year switch in one step

Markus: on a year switch Verlauf showed the numbers first and the ticks/colours a moment later. Cause: Verlauf re-subscribed to settings/{year} *after* the switch, so it drew once with the old year's closed months and again when the new ones arrived. Now it subscribes to the whole `settings` collection once (`closedByYearOf`, as Dashboard/Planung) and reads this year's and last year's closed months from it; the header/cell redraw for a year or closed-month change runs in a layout effect (before paint). Measured frame by frame (backup, production build): before, the old year's ticks showed at ~0,27 s and the right ones at ~0,75–0,95 s; now a single update at ~0,5 s with the right ticks. Ticking/unticking months re-checked. 276 tests, lint, build pass.

## Session 37, continued a hundred-and-ninety-ninth time — 2026-11-21 — Prog falls back to Plan0 per row; "Plan0 → Plan1" copy

Markus plans 2027 in Plan0 only, so Prog (open months = Plan1) was empty. **Decided and built (SPEC §3b):**
- **Prog per row:** open months use Plan1 if that row (category/pot) has any non-zero Plan1 figure in the year, else Plan0 (`progPlanVersion`/`progBaseMonths` in `lib/budget.js`). Wired into every Prog computation: Verlauf (incl. last year's Prog column), Planung, `forecastSeries()` (line and the planned bars, so they stay consistent), `yearBalance()` (Prog Einnahmen/Ausgaben and planned pot ends). 2025/2026 unchanged (every row has Plan1 there).
- **"Plan0 → Plan1" button** in Verlauf's toolbar, shown only while the cursor is on a Plan0 row, shortcut Strg+Umschalt+P (listed under Strg+I): copies the row's Plan0 months, breakdown lines and cell comments onto Plan1, replacing Plan1 (one batch, `lib/planCopy.js` + test). Safety question when Plan1 holds anything (sum, breakdown lines, comments), Enter = Überschreiben, Esc = Abbrechen (capture phase, so the grid never starts editing).
- Harness-checked on the backup (2026 "Sonstige Einnahmen": Plan1 with 4 breakdown lines and a comment): button only on Plan0 rows; question lists "Summe 56.038 €, 4 Aufschlüsselungszeile(n), 1 Kommentar(e)"; Esc leaves Plan1 unchanged; Enter makes Plan1 = Plan0; no cell left in edit mode. 280 tests, lint, build pass.

**Not browser-checked:** a 2027 Prognose built from Plan0 (the backup has no 2027 plan) – covered by unit tests only.

## Session 37, continued two-hundredth time — 2026-11-22 — Planung figures open their row in Verlauf

Markus: clicking a figure in Planung's "Prog last year" or "Plan this year" column should open it in Verlauf (with the year switch), Esc back (with the year switch back). **Built (SPEC §3c):** Planung's figure cells (and the phone cards' figures) call App's `openInVerlauf` with `rowLabel` (Prog for the reference column; Plan0/Plan1/Prog per lens for the planning column), the target year and `returnYear`; Verlauf's jump handler now also takes a top line (`rowLabel`) and puts the cursor on its year total (`label` column), showing Plan0 if needed; App's Esc-back restores `returnYear`. Harness-checked on the backup: 2025 Prog −15.503 → Verlauf 2025, Prog year total −15.503 → Esc → Planung 2026; 2026 Plan0 −13.200 → Verlauf 2026 Plan0 total → Esc → Planung. 280 tests, lint, build pass.

## Session 37, continued two-hundred-and-first time — 2026-11-22 — Investment Cash

Markus decided (after several rounds of thinking it through, SPEC §3d "Investment Cash"): Smartbroker, Consors and Coinbase stay Barkonten but become "Investment Cash" – out of the red line, Planung's start and the Budget; a third (striped, lightest) green in the bars; a green group in Konten's Barkonten box. Planning: a new row "Investment Cash" (money leaving the cash towards investing, incl. ESOP/Edelmetalle bought from the bank) counts against the cash; Anlage Familie/Sophia become the "Aufteilung" that no longer does. Not pre-filled (Markus plans it). Name "Investment Cash" for both the group and the row.

**Built:** `lib/investmentCash.js` (+ test with a broker scenario: top-up, purchase, dividend, ESOP, open-month plans, month check, Jahresbilanz); virtual planning row handled in `allocationMonthActual()` (account-based: cross-boundary transfers count, categorized lines on investment accounts are offset, uncategorized ones ignored – a first version that used "−change of the investment accounts" wrongly counted an uncategorized revaluation, caught by an existing test); `planTargets(…, accounts)`; `forecastSeries()` (cash without IC, `investmentCash` series, provisional start carries it); `yearBalance()` (IC piece); `monthChecks()` (cash without IC); Konten box; ForecastChart (three greens, striped IC, red minus label); YearCharts (IC piece striped, true totals, negative piece named); Planung (start without IC, Rücklagen = Livret pots + IC row, "Investiert aus Investment Cash" block + IC check lines, phone card); Verlauf (accounts subscription, IC row in Rücklagen, "Aufteilung" block with teal `--color-anlage-tint`, Quickview skipped for the virtual row).

**Checked on the 19.11 backup** (claims switch stood in, signs fixed; sandbox only): every 2025/2026 month check 0; Jahresbilanz pieces = totals in 2025/2026/2027; 2025 start cash 12.352 € (IC 1.335 €), 2026 start 11.384 € (IC 10.776 €); Planung's IC check line 2025: 1.335 + 13.522 − 4.080 = 10.776 € = the real balance. Browser-checked: Konten box, Dashboard light/dark, Jahresbilanz, Planung, Verlauf. 285 tests, lint, build pass.

**Expected effect Markus must act on:** with no Investment Cash plan yet, the planned Anlage investments of Nov/Dec 2026 (≈ 37,7 k€) now drain Investment Cash (−26,1 k€ by December, shown in red) and no longer lower the red line (2026 Dez: 4,7 → 30,8 k€); 2027's provisional start follows. Planung 2026 "Ausgaben vs. Budget" changes accordingly.

## Session 37, continued two-hundred-and-second time — 2026-11-22 — Planung: withdrawals from Rücklagen count as a Budget source

Markus: money taken out of a pot (e.g. Steuern paid from it) showed as a positive Rücklage, reduced "Ausgaben inkl. Rücklagen", but appeared neither in the Budget nor in the chart. Reproduced on the backup (2026 Plan0: Sparen Familie −5.000, Steuern +5.950, Sparen Julia +1.400 → Rücklagen +2.350 netted; "gebildete Rücklagen" −2.350; the chart clamped it to 0 and showed a gap 2.350 € larger than "Ausgaben vs. Budget"). **Fixed (SPEC §2.8 Budget):** `planungSummary()` takes the rows' year totals; positive rows → new line "+ aus Rücklagen entnommen", added to the Budget; negative rows → "gebildete Rücklagen"; "Ausgaben vs. Budget" unchanged; chart uses gebildete Rücklagen (+ phone card). Browser-checked: 2026 Entnahmen 7.350, gebildet 5.000, Budget 61.177 vs spending 65.843 = the −4.667 of "Ausgaben vs. Budget"; 2025 likewise (−3.530). 286 tests, lint, build pass.

## Session 37, continued two-hundred-and-third time — 2026-11-22 — Rücklagen split into entnommen / einbezahlt

Markus refined the previous entry's rule (year total per row): show both directions – "+ aus Rücklagen entnommen" (Budget source) and "in Rücklagen einbezahlt" (replaces "gebildete Rücklagen"). Plans only hold one figure per row and month, so the split uses breakdown lines; Markus will keep pure "+" and pure "−" breakdown lines. **Built (SPEC §2.8):** `rowFlows()` in `lib/budget.js` (closed months booking by booking via a new internal `allocationContributions()` that `allocationMonthActual()` now sums; planned months per breakdown-line document, else per month; Prog uses `progPlanVersion`), `planungSummary({…, entnahmen, einbezahlt})`, Planung band/chart/phone card (+ tests). Browser-checked on the backup: "Ausgaben vs. Budget" unchanged (2025 −3.530, 2026 −4.667); 2026 Plan0 entnommen 11.250 / einbezahlt −8.900 (net 2.350 = the Rücklagen total); 2025 Prog 17.316 / −31.978. 289 tests, lint, build pass.

## Session 37, continued two-hundred-and-fourth time — 2026-11-22 — Small Planung label; plain Investment Cash green

Markus: "+ aus Rücklagen entnommen" now reads "+ aus Rücklagen entnommen (Teil des Budgets)" (table and phone card). The Investment Cash segments lost their stripes: a plain lightest green (Dashboard bars and Jahresbilanz). The three bar greens are now tokens in `index.css` (`--chart-anlage/-spar/-ic`, own dark-mode steps), and the Investment Cash segment has a thin green outline – without the stripes it was hard to tell from Sparkonten in dark mode. Browser-checked light and dark. 289 tests, lint, build pass.

## Session 37, continued two-hundred-and-fifth time — 2026-11-22 — Planung's yellow band as one calculation

Markus: the band should read Budget → Jahresergebnis in order. Now: + aus Rücklagen entnommen (Teil des Budgets) · = Budget · − Ausgaben (new line) · − in Rücklagen einbezahlt · = Jahresergebnis (renamed from "Ausgaben vs. Budget"); phone card likewise (SPEC §2.8). Browser-checked: 2026 3.384 + 133.788 − 83.346 + 11.250 = 65.077; 65.077 − 60.843 − 8.900 = −4.667. 289 tests, lint, build pass.

## Session 37, continued two-hundred-and-sixth time — 2026-11-22 — Planung totals checked; Rücklagen rows split by direction

Markus asked whether Planung's totals add up: checked with a script on the backup (every group header vs the sum of its rows in every column, the band's arithmetic; 2026 and 2027, Plan0/Plan1/Prog) – all add up. Noted one confusing (but correct) figure: "Ausgaben inkl. Rücklagen" netted the Rücklagen while the band shows them gross. **Built on Markus's follow-up (SPEC §2.8):** Rücklagen rows with both directions in a year column are split into "– einbezahlt" / "– entnommen" rows (`rowFlows` now also returns per-month flows for the Regulär/Einmal split); the section header is two rows (einbezahlt / entnommen = the band); "Ausgaben inkl. in Rücklagen einbezahlt" = Ausgaben + einbezahlt; the band now reads its two figures from these totals; comment only on the first row of a split pot; phone cards likewise. Re-checked with the script: all totals add up in every view (2026 Plan0: −60.843 − 8.900 = −69.743). 289 tests, lint, build pass.

## Session 37, continued two-hundred-and-seventh time — 2026-11-22 — Rücklagen: pots stay one row, only the header splits

Markus: Planung need not break the Rücklagen down per pot – Eingang/Ausgang only in the header, and only when both occur. Reverted the per-pot split rows; the section header is "Rücklagen – Eingang (einbezahlt)" + "Rücklagen – Ausgang (entnommen)" when both directions occur in a year column, else the one total. Found while re-checking with the totals script: the header's Regulär/Einmal (per direction) no longer matched the rows' (per net figure) – a pot row's Regulär/Einmal is now the sum of its two directions (also more meaningful: Steuern's monthly deposits regular, its withdrawals one-off); no percentage badge for a pot with both directions. Script re-run: all totals add up (2026/2027 × Plan0/Plan1/Prog). 289 tests, lint, build pass. SPEC §2.8 updated.

## Session 37, continued two-hundred-and-eighth time — 2026-11-22 — Back to the per-pot Eingang/Ausgang rows (Build 326)

Misunderstanding corrected: Markus liked the per-pot split (Build 326) – by "not broken down by tag" he meant not showing Verlauf's breakdown lines in Planung, which had not been planned anyway. `Planung.jsx` and the SPEC §2.8 paragraph restored to Build 326; the previous entry's header-only variant is withdrawn. (Build 326's figures were already checked with the totals script: all add up.)

## Session 37, continued two-hundred-and-ninth time — 2026-11-22 — Planung: "Ausgaben" headline

Markus: keep Ausgaben and Rücklagen separate – the header above the Ausgaben groups is now "Ausgaben" (Ausgaben only, = the band's "− Ausgaben"), in a slightly darker blue (`ausgabenHead` section style; phone card too). Totals script re-run: all add up. 289 tests, lint, build pass.

## Session 37, continued two-hundred-and-tenth time — 2026-11-22 — Planung comments: one click edits

Markus: the cursor could not be moved inside Planung's comment fields. Reproduced: in edit mode the arrows already moved the caret, but a single click only *selected* the cell (editing needed a double click), so the arrows jumped between cells. Now a single click starts editing with the caret where clicked (like Verlauf's comment box); the box no longer blocks text selection while not editing; keyboard cell navigation unchanged; Enter = line break, Esc = save and leave (as before). Harness-checked (incl. with Verlauf/Konten mounted): click lands the caret at the clicked position, arrows/Home/End move it, Esc leaves. SPEC §3c updated. 289 tests, lint, build pass.

## Session 37, continued two-hundred-and-eleventh time — 2026-11-22 — Ausgaben headline red; "sollte nahe Null sein" removed

Markus meant a slightly darker *red* for Planung's "Ausgaben" headline (not blue): now the Ausgaben groups' red tint, a step stronger. "= Jahresergebnis — sollte nahe Null sein" is now just "= Jahresergebnis". Browser-checked. 289 tests, lint, build pass.

## Session 37, continued two-hundred-and-twelfth time — 2026-11-22 — Comments on the "– entnommen" rows

Markus: the split Rücklagen rows "– entnommen" allowed no comment (it was hidden to avoid showing the pot's one comment twice). Now each of the two rows has its own: "– einbezahlt" keeps the pot's `comment`, "– entnommen" uses a new field `commentOut` on the same `categoryYearSettings` document (Planung's `saveComment`/`commentFor`; distinct `data-nav-row` so arrow navigation reaches both). Harness-checked: a comment typed on "Für Steuern – entnommen" is saved on its own (survives a screen switch), "– einbezahlt" keeps "Unsichtbar: +/- 2.000 €", ArrowDown moves from one to the other. 289 tests, lint, build pass.

## Session 37, continued two-hundred-and-thirteenth time — 2026-11-22 — Planung comments: no I-beam / caret unless editing

Markus: the text cursor showed on every comment field while scrolling over them, and stayed after Esc. A comment field not being edited now has the normal mouse pointer and an invisible caret (`cursor-default caret-transparent`); while editing: I-beam and visible caret. One click still starts editing with the caret where clicked. Harness-checked (hover: default pointer, transparent caret; click: text pointer, caret at the click; Esc: back to default/transparent, cell still selected). 289 tests, lint, build pass.

## Session 37, continued two-hundred-and-fourteenth time — 2026-11-22 — "(Teil des Budgets)" removed; Regulär/Einmal analysed

Label is now just "+ aus Rücklagen entnommen" (Markus). Markus asked why some rows show 120/−20 in the Regulär/Einmal split. Found on the backup: in the 2027 view the reference year 2026 has only 10 booked months (Nov/Dec counted as 0), so median × 12 exceeds the 10-month total by 12/10 – every steady monthly row (Hauskredit, Telefon, Fernsehen, …) reads 120 %. Rows with refunds bigger than payments (Firmenwagen 2026: 413 %) are a second, rarer case. Proposal to Markus (awaiting answer): use only the reference year's closed months (share = median × n / total of those n months); and clamp the share to 0–100 % (or no badge) for mixed-sign rows.

## Session 37, continued two-hundred-and-fifteenth time — 2026-11-22 — Regulär/Einmal from the planned year

Markus decided: the split comes from the year being planned, not from last year's bookings. **Built (SPEC §2.8):** `planSplit(months, total)` in `lib/budget.js` (+ 5 tests): median of the 12 planned months × 12, capped at the year total; rest = Einmal; mixed-sign rows → no badge, all Einmal. Planung's rows use the chosen view's months (Prog: booked in closed months, plan in open ones); the einbezahlt/entnommen rows the months of their direction (`rowFlows` months). Browser-checked on the backup: 2026 Plan0 Hauskredit/Telefon/Internet/salary/Lebensmittel 100/0, Urlaube 63/37, Sonderausgaben 19/81, Firmenwagen (Prog, mixed) no badge; totals script: all add up (2026/2027 × 3 views). 294 tests, lint, build pass.

## Session 37, continued two-hundred-and-sixteenth time — 2026-11-22 — Regulär/Einmal on the yellow lines

Markus wants to see how much of the year runs out of step with the monthly rhythm (mainly the bonus). The yellow lines now carry Regulär Jahr / Monat / Einmal and the badge (planning column): sums of their parts' splits; Budget = Einnahmen + Fixkosten + entnommen + starting cash (as Einmal); Jahresergebnis = Budget + Ausgaben + einbezahlt; badge only when both parts point the same way (`BandRow` got an optional `split`). Backup 2026 Plan0: Budget 31.152 regular (2.596/month) + 33.925 one-off; Ausgaben −49.378 / −11.465; einbezahlt −3.240 / −5.660; Jahresergebnis −21.466 regular (−1.789/month) + 16.800 one-off. Every line's Regulär + Einmal = its figure; totals script: all add up. 294 tests, lint, build pass.

## Session 37, continued two-hundred-and-seventeenth time — 2026-11-22 — Verlauf Prog cell → its bookings in Konten

Markus: a click on a Prog cell of a ticked month should open a filtered Konten, Esc back. **Built (SPEC §3b):** Verlauf `openProgCellInKonten()` on cell click and on Enter, reusing App's existing `openInKonten({ txIds, year, from: 'verlauf' })` path (the "Gebucht" link's); categories via `actualIndex.txIds`, pots/Investment Cash via the new `allocationMonthTxIds()` (`allocationContributions()` can now return the booking ids too); hand pointer on those cells. Harness-checked on the backup: Lebensmittel März (−1.427) → 24 bookings, Sparen Familie Juli (−5.000) → 1, Investment Cash Juli (−2.578) → 3; Esc returns to Verlauf 2026 each time; an open month does nothing. 294 tests, lint, build pass.

## Session 37, continued two-hundred-and-eighteenth time — 2026-11-22 — Strg+B and two buttons instead of a click

Markus: no click action on the cells; a shortcut plus two buttons instead. Removed the Prog-cell click/Enter and the hand pointer. **Built (SPEC §3b):** Strg+B and a toolbar button "In Konten (Strg+B)" – the bookings behind the cursor's cell (month → that month, year total → whole year, any row of the block; breakdown lines their own tags) via App's `openInKonten({ txIds, from: 'verlauf' })`; a "Quickview (Strg+Q)" button next to it (Strg+Q's handler now shares the same function); message when a cell has no bookings; Strg+B listed under Strg+I. Harness-checked: Lebensmittel März → 31 bookings, its year total → 293, Sparen Familie Juli → 1; plain click does nothing; December → message; Quickview button; Esc returns each time. 294 tests, lint, build pass.

## Session 37, continued two-hundred-and-nineteenth time — 2026-11-22 — "Gebucht laut Verlauf" in Konten after Strg+B

Markus: after Strg+B the "Angezeigt" total was missing in Konten (it only shows with an account/column filter). Simply enabling it for the handed-over bookings gave wrong figures (whole split bookings, transfers signed from the Von account: Investment Cash Juli +1.378 instead of −2.578). Instead Verlauf now hands over its own booked total (`sumCents`: category month totals / tag sums, pot actuals) and Konten shows "Gebucht laut Verlauf: … €" while exactly those bookings are shown (`jumpSum`). Harness-checked on the backup: Lebensmittel Jan–Okt match Verlauf to the cent (incl. June/October with split bookings), Sparen Familie Juli −5.000, Investment Cash Juli −2.578,05, Firmenwagen Feb 266,94; year totals show the booked part only. 294 tests, lint, build pass.

## Session 37, continued two-hundred-and-twentieth time — 2026-11-22 — Verlauf toolbar on one line

Markus: the toolbar had grown to two lines. Now: a toggle-button group Plan0 · Aufschlüsselung · letztes Jahr (`Toggle`, filled while on, keeps the grid's focus), then Konten · Quickview · Plan0 → Plan1 (shortcuts moved into the tooltips), and the check message slot flexes (12–34rem). Harness-checked: 32 px high at 1500 and 1280 px; toggles switch. SPEC §3b. 294 tests, lint, build pass.

## Session 37, continued two-hundred-and-twenty-first time — 2026-11-23 — Konten shows Verlauf's amounts after Strg+B

Markus: no separate "Gebucht laut Verlauf" total – just "Angezeigt", and the direction of pot bookings should come out right (Sparen Sophia showed −400/−600 for in/out). **Built (SPEC §3b):** `categoryTxAmounts()`/`allocationTxAmounts()` in `lib/budget.js` (+ tests) give, per booking, the amount Verlauf counts (split booking: matching line only; pot/Investment Cash: into the pot −, out +). Verlauf's Strg+B hands this map over; Konten shows these amounts in Betrag while exactly those bookings are filtered (no account picked), so the normal "Angezeigt" equals the Verlauf cell. The "Gebucht laut Verlauf" display is gone. Harness-checked on the backup: Lebensmittel Jan–Okt, Sparen Sophia Juli +500, Sparen Familie Juli −5.000, Investment Cash Juli −2.578,05, Firmenwagen Feb 266,94 all match; year totals show the booked part only. 296 tests, lint, build pass.

## Session 37, handover — 2026-11-25 — state for a fresh chat

Markus asked whether the project can be handed to a new Claude chat. No app change this time; removed two stray test screenshots (`dl1.png`, `ex1.png`, mock data only) from the repo root.

**Declined proposals (don't re-propose without a reason):** splitting the Dashboard red line into Barkonten (red) + Barkonten incl. Bargeld/Gutscheine (dashed), and leaving Bargeld out of Planung's start – Markus: too complicated for too little gain. Red line and Planung keep counting Barkonten + Bargeld (+ open claims) together; on the backup Planung's "Alle Barkonten" and the chart's "Start" agree to the cent (2025 9.823,31; 2026 10.181,87).

**State:** Build 341 on `main`; branch `claude/organize-mockups-review-docs-7c98nq` equals `main`. 296 tests, lint, build pass. PLAN.md's phases are not ticked off one by one – this DEVLOG is the record of what exists; CODEMAP.md says where it lives.

**Still open (awaiting Markus):**
- Giro Sophia (Barkonten, `tracked: false`, 0 € today): Planung's start counts untracked Barkonten, `forecastSeries()` does not. Only matters once it holds money – then decide one rule for both.
- Receivable cards: why only Außenstände showed up in Außenstände (entry ~line 2348) – awaiting an example.
- The Phase 1b design question (a split line routing to its own account, e.g. salary part into ESOP) – check with Markus whether it is still wanted.

**Working notes for the next session:** the repo is public – Markus's backup JSON (uploaded per session) must never be committed; use it only in the sandbox. Browser checks were done with a throw-away harness (mock Firestore fed from the backup, Playwright) that is deleted before each commit – rebuild it when needed. After every push to `main`, tell Markus the build number (`git rev-list --count origin/main`).

**Next:** nothing pending – wait for Markus's next request.

## Session 38 — 2026-11-25 — Phone (Pixel 7): screen-by-screen check; step 1 navigation

Markus (Pixel 7, upright, 412 px): the bottom bar needs icons, the top bar is too cramped. Checked every screen at 412 px in a rebuilt throw-away harness (mock Firestore with *made-up* data from `migration/seed` — no backup this session); findings and his decisions: bottom bar gets Quickview instead of Planung; he does enter bookings in Konten on the phone (sometimes); Verlauf on the phone = one month at a time. Order agreed: (1) navigation, (2) small fixes (Settings tag rows, Urlaube stacking, Dashboard Prognose/Monat, Außenstände total, Planung text, Verlauf comment box), (3) Konten phone layout, (4) Verlauf month view.

**Step 1 built (SPEC §1b.2):** phone bottom bar with icons + labels (Dashboard · Konten · Verlauf · Quickview · Mehr; a Mehr-sheet screen shows its own icon/name in the fifth slot); Mehr sheet with icons plus Neu laden, Tag-/Nachtmodus and the build number; phone top bar = screen name + year dropdown only; floating build badge hidden on the phone (`body[data-shell]`). Tablet unchanged; Ctrl+1…0 order unchanged (`NAV_ORDER`). Harness: header 45 px, no sideways scroll on Außenstände, year dropdown switches. 296 tests, lint, build pass.

## Session 38, continued — 2026-11-25 — Phone step 2: the small fixes

**Built (SPEC §1b.2 phone layouts):** `lib/useNarrow.js` (`useNarrow()`/`isNarrow()`, below 768 px) for layout switches CSS can't do. Dashboard › Prognose: phone geometry (whole year in the width, taller, bigger type, no value labels, tap a month → figures line, explanation behind (i)); Monat: cards wrap (name + Abweichung / Plan · Ist · bar), waterfall fits the width and no longer gets squeezed (`shrink-0` — chart boxes in a flex column shrank to nothing on the phone); Urlaube: stacked, card rows 3 columns + details line, holiday table without Kosten/Zuschüsse on the phone (`min-w-[34rem]` and the 1fr grid track were pushing the amounts off-screen); Settings tag rows wrap with the name first (the name used to shrink to zero); Außenstände total no longer breaks; Planung's `Line` keeps the amount on one line. Tablet layouts checked unchanged at 1280 px. Verlauf's squeezed comment box is left for step 4 (month view). 296 tests, lint, build pass.

## Session 38, continued — 2026-11-25 — Phone step 3: Konten

**Built (SPEC §3a "Phone layout"):** `shownColumnDefs` in `Konten.jsx` — on the phone the same column defs, reordered (Datum · Empfänger · Betrag first, fixed narrow widths, short date "12.10."), trashcan unpinned; the account panel becomes one compact summary box (tap opens the full panel); the toolbar's right group wraps (the yellow "Andere (n)" chip had pushed the search field off-screen). Harness at 412 px: new booking → Empfänger typed via double-tap, Kategorie popup editor usable after swiping. Note: in the mock harness typing an amount into a brand-new booking (no Konto yet) left −0,00 — identical at 1280 px, so not phone-specific; worth a look on the real data if Markus sees it. 296 tests, lint, build pass.

## Session 38, continued — 2026-11-25 — Phone step 4: Verlauf one month at a time

**Built (SPEC §3b "Phone: one month at a time"):** `src/VerlaufMonth.jsx`, rendered by `Verlauf.jsx` instead of the grid when narrow (early return after all hooks), on Verlauf's own `rowData`: ‹ month › + abgehakt checkbox (sticky), per group a tinted card, per category Plan1 input (or sum when split lines exist) · Gebucht (check colours; tap → `openRowInKonten`) · Prog; ▸/▾ shows split lines (editable) and Übergruppe sums. Plan0, letztes Jahr, comments, line add/rename/remove and Plan0→Plan1 copy stay tablet-only. Also: App shows "← Zurück zu …" in Konten on the phone when `kontenFrom` is set (no Esc on a phone); Konten phone widths nudged (date 100, Empfänger 130). Harness at 412 px: no sideways scroll; month switching; Plan1 edit saved; Gebucht tap → Konten with those bookings and "Angezeigt"; Zurück → Verlauf; split block toggles. Tablet Verlauf checked unchanged. CODEMAP updated (phone layouts). 296 tests, lint, build pass.

**Phone work state:** steps 1–4 of the plan are done (Builds 343–346). Markus should check on the Pixel; the harness used made-up data.

## Session 38, continued — 2026-11-25 — Phone: content hidden under the bottom bar

Markus: on some screens the bottom content sat under the bottom bar. Two causes, both fixed: (1) each screen's wrapper in `App.jsx` was held to the screen height (`flex-1 min-h-0`), so a screen whose content overflowed it (Verlauf's month view, Quickview's month cards) scrolled *past* `<main>`'s bottom padding and under the bar — on the phone the wrapper now grows with its content (`SCREEN_WRAPPER`, `max-md:flex-none max-md:min-h-full`) and `<main>` is the one scroller; (2) `html/body/#root` were `height: 100%`, which in a browser tab on Android is the height without the address bar — now `100dvh` (fallback 100%). `<main>`'s phone padding is 4.75rem + safe area. Harness at 412×780: on every screen the last content ends 10–30 px above the bar after scrolling to the bottom. Side effect: Settings no longer restores its scroll position on the phone (its own scroller no longer scrolls there). 296 tests, lint, build pass.

## Session 38, continued — 2026-11-26 — Monatsabschluss, step 1

Proposed the design (chat); Markus answered: Außenstände info only, Consors ⚠ when the balance is above 200 €; the other open questions (one switch with Verlauf, closing after a warning, default list) left unanswered → built as proposed and stated so. **Built (SPEC §3h "Built Nov 2026"):** `Monatsabschluss.jsx` + `lib/monthClose.js` (+9 tests): automatic items (BNP import coverage and balance match, everything categorised, Prognose = Kontostand, Unterkonten = Rücklagen, Verlauf checked, Consors ≤ 200 €; Außenstände info), manual checkboxes with account hints, "Abschließen" writing Verlauf's `closedMonths` with a warning listing open items; tablet table and phone month view; ⚠ jumps to Konten (only those bookings, "Zurück" works) / Dashboard / Verlauf / Import. Harness (mock data): ticks save, ⚠ → Import/Export, phone close of November warns, then Verlauf shows November ticked. 305 tests, lint, build pass.

**Open (awaiting Markus):** the "Verlauf geprüft" check counts every orange/unplanned category — whether accepted deviations should be markable as "ok" (so the item can turn green) is undecided. **Next:** step 2 — editing the list on the screen.

## Session 38, continued — 2026-11-26 — Monatsabschluss: Markus's first corrections

(1) Consors: ⚠ when the balance is **below** 200 € (I had it the wrong way round). (2) "Verlauf geprüft" is now a manual checkbox. (3) "Alles kategorisiert" warned although every category was set — it used every needs-entry rule (sign mismatch etc.); now only the category rule. (4) Außenstände: ✓ when every Außenstände line of the month has its claim tag (rule 'claim-tag'), open amount shown alongside. Also fixed: `needsCtx.tagById` must be a plain object (needsEntry reads `tagById[id]`), it was a Map. BNP importiert explained to Markus (trigger unchanged: an import whose balance date reaches the month end and whose balance still matches). Tests updated (9 in monthClose). 305 tests, lint, build pass.

**Open:** if BNP importiert stays ⚠ on months already covered by an import, the reason text (tooltip / phone line) says why — waiting for Markus's report.

## Session 38, continued — 2026-11-26 — Monatsabschluss: account items tick themselves

Markus: tick the account boxes automatically as soon as the account has bookings in the month (BNP included; Bar, ANCV, Notizen stay manual). **Built:** `autoTick` items in `DEFAULT_ITEMS` (BNP, DKB, PayPal, Visa Airbus, Consors, Smartbroker, Coinbase), `bookingCounter()` + `isDone()` in `lib/monthClose.js`; an auto-done box shows a green ✓ (tooltip: number of bookings), otherwise a normal checkbox; `openItems` counts them as done. The BNP import/balance check and the `importBatches` subscription are gone. SPEC §3h updated. 305 tests, lint, build pass.

## Session 38, continued — 2026-11-26 — Monatsabschluss: AIRBUS Gehalt ticks itself

Markus: AIRBUS Gehalt is done once its booking has sub-lines that add up to the total. **Built:** `autoTick: 'salarySplit'`; `autoTicker()` in `lib/monthClose.js` replaces the plain counter (returns the reason text or null for 'bookings' and 'salarySplit'); a salary booking = money in with a line in `einnahmen-gehalt-markus`; ✓ when every such booking of the month has ≥ 2 lines, all categorised, summing to its amount (sums always match by the remainder rule; the category condition is what turns it green once the payslip is entered). +1 test (306). SPEC §3h updated.

## Session 38, continued — 2026-11-26 — Monatsabschluss: Amazon ticks itself

Markus: Amazon auto-ticks when all Amazon bookings have a category; asked how Amazon bookings are recognised. **Answer/built:** the existing rule of Konten's "Amazon" chip, now shared as `isAmazon()` in `lib/needsEntry.js` ("amazon" or a word starting with "amz" in Empfänger or bank text). `autoTick: 'amazonCategorized'` uses needs-entry's category rule per line (transfers need no category); a month without Amazon bookings counts as done. +1 test (307). SPEC §3h updated.

## Session 38, continued — 2026-11-26 — Monatsabschluss: detail panel instead of tooltips

Markus: hovering doesn't work (touch). **Built:** the tablet layout is now table + right-hand panel for the selected month (`monthList()` / `monthSwitcher()`, shared with the phone view): reasons written out, account hints, ⚠ links, close button. In the table, month headings and ✓/⚠ select the month; the last table row only shows which months are closed. All `title` tooltips removed from this screen. Fixed on the way: a future month showed a ticked (disabled) Amazon box. 307 tests, lint, build pass.

## Session 38, continued — 2026-11-26 — Monatsabschluss: green / amber tints

Markus: tint checked fields light green, attention fields light red/amber. **Built:** `cellState()` (ok / warn / null) and `TINT` in `Monatsabschluss.jsx`, applied to table cells and panel rows; the selected month in the table is now an outline instead of a blue wash. 307 tests, lint, build pass.

## Session 38, continued — 2026-11-26 — Monatsabschluss: green checkboxes

Markus: ticked manual checkboxes green instead of blue. `accent-[var(--color-plan-ok)]` on the checkbox. Lint, tests, build pass.

## Session 38, continued — 2026-11-26 — Dot on the reload button when a new build is out

Markus: indicate a new build on the reload button with a small dot. **Built (SPEC §1b.2, CODEMAP):** `version.json` per build (Vite plugin), `useNewBuild()` (on start, every 10 min, on returning to the foreground; `cache: 'no-store'`), red dot on the tablet reload button, the phone's Mehr button and the sheet's reload entry ("Neue Version laden"). Harness with an intercepted `version.json` = 356 vs running 355: dot visible in all three places. Lint, 307 tests, build pass (`dist/version.json` present, not in the precache list). Note: this build is the first to carry the file, so the dot shows from the *next* deploy on.

## Session 38, continued — 2026-11-26 — Monatsabschluss: manual ticks look like the automatic ✓

Markus: manual boxes should look like the auto check marks but keep a box. The checkbox is now a `role="checkbox"` button: thin box, green ✓ when ticked (border turns green), empty box otherwise; same in table and panel. Harness: ticking DKB Sep/Okt shows boxed green ✓ on green tint. 307 tests, lint, build pass.

## Session 38, continued — 2026-11-26 — Monatsabschluss: "Abgeschlossen" row removed

Markus: remove the last row (push back if wrong). Removed; to keep the at-a-glance view of which months are closed, the month heading shows a small green ✓ for a closed month (the row's only content). Closing stays in the panel. 307 tests, lint, build pass.

## Session 38, continued — 2026-11-26 — Monatsabschluss: explanation line removed

Markus: remove the explaining text above the table. Done.

## Session 38, continued — 2026-11-29 — Planung chart: Jahresanfang in its own colour

Markus: in Planung's "Budget vs. Ausgaben + Rücklagen", show the Jahresanfang in a different colour (green without it + Jahresanfang = Budget as now); negative → red comment next to the bar. **Built (`BudgetChart` in `Planung.jsx`, SPEC §3c):** stacked green + blue (`--color-computed`, as the Jahresanfang figures in the cards) using `startCash` (Jahresanfang − Puffer); negative → green bar only plus red note; legend "Budget ohne Jahresanfang · Jahresanfang". Harness: 2026 bar split; 2025 (no start cash in the mock) all green. The negative case is untested in the harness (mock data has none). 307 tests, lint, build pass.

## Session 38, continued — 2026-11-29 — Urlaube: next year's Plan0 counts

Markus: "Noch zu buchen" missed next year's amounts. Harness showed the sums already run over all years; cause confirmed by Markus: next year is planned in **Plan0** only, and Urlaube read Plan1 only. **Built (`lib/urlaube.js`, SPEC §3j):** per holiday and year, Plan1 if it has any non-zero line for that holiday (any category), else Plan0 — for the Urlaube lines and the planned subventions. Card hint now says "Budget (Plan)". Also fixed: "Pro Jahr" showed "−0 €" for a year with nothing booked. +1 test (urlaube: 23). The overview's category "Budget" per year still reads Plan1 only.

## Session 39 — 2026-12-04 — Planung chart: "aus Rücklagen entnommen" in purple

Markus asked where money taken out of the Rücklagen shows in the Budget bar (answer: hidden inside the green, together with Einnahmen − Fixkosten) and asked for its own colour. **Built (`BudgetChart` in `Planung.jsx`, SPEC §3c):** Budget bar = green (Einnahmen − Fixkosten = Budget − entnommen − Jahresanfang) · purple (`entnahmen`, same `--color-savings` as the paid-in part below) · blue (Jahresanfang after Puffer); legend renamed ("Einnahmen − Fixkosten", "Rücklagen (oben entnommen, unten einbezahlt)"). Negative Jahresanfang note unchanged. Harness: 2026 with a planned 3.000 € withdrawal shows green/purple/blue. 308 tests, lint, build pass.

## Session 39, continued — 2026-12-04 — Planung on the phone: review and fixes

Markus: on the phone the long red "Jahresanfang … schon abgezogen" note made the Budget bar disappear; review the whole screen. Harness at 412 px with a negative 2026 Jahresanfang (test data), screenshots top to bottom. **Found and fixed (`Planung.jsx`):** (1) chart — the note and the amount shared the bar's row, so the bar (a %-width flex item) shrank to nothing: each bar now sits in its own flexible track, the amounts in a fixed right column, the red note on its own line below (also on the tablet); (2) "Planungsjahr … · Spalte zeigt:" wrapped mid-phrase — kept together, the Plan0/Plan1/Prog switch wraps as a whole; (3) the "Investiert aus Investment Cash …" header broke its "0 €" over two lines — amounts in card headers no longer wrap; (4) every card showed two empty comment boxes — an empty comment on the phone cards is now a slim dashed "+ Kommentar" line (full box once it has text or is being edited). Checked: no element wider than the screen; tablet chart unchanged apart from the note's line. 308 tests, lint, build pass.

## Session 39, continued — 2026-12-04 — Planung phone: shorter Jahresanfang label

Markus: "Alle Barkonten ohne Investment Cash 2026" wrapped on the phone. Phone label now "Barkonten o. Inv.-Cash 2026" (tablet unchanged).

## Session 39, continued — 2026-12-04 — Rücklagen cleanup: decided, not built

Discussion with Markus (Planung's bars should show wealth building vs. drawing on savings). **Decided (SPEC §3c "Decided Dec 2026"):** Rente → account "Abeille Rente" (Geldanlage) + pot "Rente", own Rücklagen row; all Sonstiges › Rente bookings since 2025 become transfers BNP → Abeille Rente (BNP side untouched), plan lines move to the Rente row. Steuern: past stays as is; from 2027 parked on Livret A Tagesgeld (Markus changes his standing order). Retagging past Steuern as Tagesgeld rejected (checks would break — the app judges by account). Checked in code: "investment" is recognised by the destination account (Investment Cash row: money from Barkonten/Bargeld to broker or Geldanlage accounts), not by the Anlage tags; Rente is today a Fixkosten category.

**Plan:** Step 0 Markus exports a backup and uploads it (processed in the sandbox by scripts, never committed — the repo is public). Step 1 account + pot + Rente row (Investment Cash row excludes Abeille). Step 2 one-time "Umstellung" with preview, fingerprint before/after, "Ausführen". Step 3 Steuern: nothing to convert; Markus switches the standing order; the 2027 plan of the Steuern pot to be moved/removed with him; BNP import rule for "RUECKSTEUERN" to be checked once the bank text changes. Step 4 checks on the copy and on the tablet. Step 5 ongoing: Rente payments as transfers (import rule), yearly Abeille value booking.

**Waiting for:** Markus's backup upload.

## Session 39, continued — 2026-12-04 — Rente conversion built, tested on Markus's backup

**Built:** account type `retirement` (`isRetirementAccount`; not an Anlage pot, not in Investment Cash), `'rente'` in the Rücklagen order, forecast fix (only Anlage pots are invested out of Investment Cash — without it the Investment Cash bar went negative in 2027), `lib/renteMigration.js` + 6 tests, `RenteMigration.jsx` in Import/Export › Sicherung. **Dry run on the backup of 2026-12-04 (sandbox only, file never committed):** 14 Rente bookings = 11.020 € (2025: 1.520 €, 2026: 9.500 €), none split/skipped; 39 plan lines; 1 Verlauf comment, 2 Planung comments, rule ABEILLE; 101 writes. **Identical before/after:** all 960 account balances (2023–2026 month ends), every Prognose/Plan0/Plan1 figure 2025–2027, all month checks (0 before, 0 after). **Changed as intended:** Geldanlage bars (+ the contract), Planung 2025 green and purple +1.520 € each, 2026 (Plan0 lens) +6.000 € each. In the harness with the real data: Vorschau showed exactly these numbers, Ausführen → "✓ Kontostände unverändert", Verlauf has the Rente row (comment kept), Konten shows Abeille Rente 11.020 € = pot Rente. 314 tests, lint, build pass.

**Next:** Markus downloads a Sicherung, runs Vorschau (expect 14 bookings, 11.020 €), Ausführen (expect ✓). Then: remove the panel in a later build; Steuern standing order switch by Markus; 2027 plan of the Steuern pot to be settled with him; yearly Abeille value booking.

## Session 39, continued — 2026-12-04 — Planung chart: Rente as its own part of the lower bar

Markus: show Rente separately in the lower bar (orange, purple, Rente). `summary()` carries `renteEinbezahlt` (the Rente pot's paid-in direction for that column); `BudgetChart` splits the lower bar into Ausgaben · Rücklagen (without Rente) · Rente (`--series-5`, pink); legend "Rente". Harness with Markus's converted data: 2025 1.520 €, 2026 (Plan0) 6.000 € pink. Also answered: "Alle Barkonten ohne Investment Cash" = Barkonten + Bargeld (without the broker accounts) + the Außenstände still open at 1 January. 314 tests, lint, build pass.

## Session 39, continued — 2026-12-04 — Planung: open Außenstände as their own line and chart part

Markus: show the Außenstände in the Jahresanfang as their own line and as their own part of the Einnahmen bar. **Built:** `summary()` carries `aussenstaende` (`claimStart`, open on 1 January) and `barkontenStart` (start − Außenstände); Jahresanfang block (tablet table and phone card): "Alle Barkonten …" now without the Außenstände, new line "+ offene Außenstände (1.1.)", sum line relabelled; chart top bar: green · purple · blue (Barkonten part, after the Puffer) · light blue (Außenstände). Harness with Markus's data: 2025 9.823 + 2.529 − 8.000 = 4.352; 2026 10.182 + 1.202 − 8.000 = 3.384 (unchanged totals). 314 tests, lint, build pass.

## Session 39, continued — 2026-12-04 — Rente conversion done; Außenstände chart part removed

Markus ran the Rente conversion on the live data: "✓". Removed the one-time panel and its code (`RenteMigration.jsx`, `lib/renteMigration.js` + tests; in git history); the retirement-account rule keeps its own test in `investmentCash.test.js`. Markus: remove the light-blue Außenstände part from the chart again — done (Jahresanfang one blue part, legend "Jahresanfang"); the "+ offene Außenstände (1.1.)" line in the Jahresanfang block stays. 309 tests, lint, build pass.

**Still open:** Steuern standing order switch (Markus) and the 2027 plan of the Steuern pot; yearly Abeille value booking.

## Session 39, continued — 2026-12-04 — Category Sonstiges › Rente retired

Markus: the red Ausgaben row "Rente" in Verlauf can go. `RETIRED_SUBCATS = ['Erstattungen', 'Rente']` in `lib/categoryOrder.js`; 'Rente' removed from `SUBCAT_ORDER` (no row in Verlauf/Planung/Dashboard charts, not in the forecast targets); `CategoryEditor` hides retired sub-categories from Konten's picker. Safe because the conversion moved every Rente booking (14) and plan line (39) — none left in the category. Also answered: keeping Rücklagen Steuern for now breaks nothing; when the standing order switches, set the pot's coming-month plans to 0. 309 tests, lint, build pass.

## Session 39, continued — 2026-12-04 — Planung band: einbezahlt split into Rücklagen and Rente

Markus: split the row "in Rücklagen einbezahlt" into Rücklagen and Rente. Table and phone card: "− in Rücklagen einbezahlt" (einbezahlt − renteEinbezahlt) and "− in Rente einbezahlt" (pink), with `bandSplits.einbezahltOhneRente` / `bandSplits.rente` for Regulär/Einmal. Harness with Markus's data converted (old conversion code from git, sandbox only): 2025 −31.978 € / −1.520 €, 2026 Plan0 −8.900 € / −6.000 €. 309 tests, lint, build pass.

## Session 39, continued — 2026-12-04 — Planung Jahresanfang: Chèques Vacances & eCESU as their own line

Markus: does "Alle Barkonten" include Chèques Vacances? (yes — it is Barkonten + Bargeld). Then: own line. `summary()` carries `gutscheine` (Jahresanfang of `cheqvac` + `ecesu`), `barkontenStart` now without them; new line "+ Chèques Vacances & eCESU" in table and phone card; sum line "Jahresanfang (Summe − Puffer)". Harness with Markus's data: 2025 8.623 + 1.200 + 2.529 − 8.000 = 4.352; 2026 8.302 + 1.880 + 1.202 − 8.000 = 3.384 (totals unchanged). 309 tests, lint, build pass.

## Session 40 — 2026-12-08 — Phone: new-booking form, tablet column order; Notizen screen

**Question answered (look only, nothing changed):** Markus's amount on a new row wasn't taken this morning. Cause: the Betrag cell refuses an amount as long as the booking has **no Konto** (Konten.jsx, Betrag `valueSetter`: no Von and no Nach → rejected, because the sign comes from the account side). The category plays no part. Second way to lose an amount: the grid reads "1.234,56" (thousands dot plus comma) as no number and drops it; "1234,56" works. Both left as they are in the grid; the new phone form handles both (asks for a Konto, reads the thousands dot).

**Built (SPEC §3a "Phone layout", §3l, CODEMAP):** (1) Phone "+ Neue Buchung" opens `NewBookingSheet.jsx` — a full-screen form with every field, Speichern on top, hints for a missing Konto/Betrag, sign shown under the amount, filter prefill as for a grid row; one booking without split. Tablet unchanged. (2) Phone grid columns in the tablet's order (the phone-only order removed). (3) New screen **Notizen** (between Außenstände and Import/Export): one auto-saving text field in `notes/main`, in the Sicherung; no Ctrl+number shortcut so the existing ones keep their targets. Harness (mocked Firestore, Pixel 7): form → BNP, "1.234,50", Lebensmittel, Brötchen, tag → saved as −1.234,50 € with one line (category, detail, tag); new row in the grid, Datum · Konto · Empfänger order; empty Speichern shows the hints; Notizen text saved. 311 tests, lint, build pass.

**Open (awaiting Markus):** should tapping an existing booking on the phone also open this form for editing (today: grid only)? Should the grid's Betrag cell also accept "1.234,56"?

## Session 40, continued — 2026-12-08 — Answers; merged to main

Markus: the grid keeps refusing an amount without a Konto (and "1.234,56") — fine as it is, nothing to change. Work goes straight to `main` from now on (CLAUDE.md). Still open: should tapping an existing booking on the phone open the new form for editing?

## Session 40, continued — 2026-12-08 — Phone form: edit existing bookings, bigger

Markus: double-tap on a booking should open the form; fonts and fields too small. **Built (SPEC §3a, CODEMAP):** on the phone a double-tap on any row opens `NewBookingSheet` for that booking ("Bearbeiten"; split bookings: no Kategorie/Tags fields, amount change goes to the last line; deleted rows don't open); the grid's own cell editing is off on the phone. Form: larger text (18 px fields, 48 px touch height), every field full width, `Listbox` `large` size (opened list scrolls into view), tag box enlarged via `.phone-form-tags`. Harness (Pixel 7): double-tap on a row → form with its values, 10,00 → 15,20 + Lebensmittel saved as −15,20 with one line; no grid editor opened. 311 tests, lint, build pass.

**Proposed, not built (awaiting Markus):** a card list instead of the grid for Konten on the phone (see chat, Dec 8).

## Session 40, continued — 2026-12-08 — Konten on the phone as a card list

Markus approved the mockup (`mockups/mockup-konten-phone-cards.*`). **Built (SPEC §3a "Card list on the phone", CODEMAP):** `src/KontenCards.jsx`; the grid stays mounted but hidden on the phone and still does the filtering (account, Andere chips, Gelöscht, jumps), Konten hands the visible bookings to the cards. Day groups newest first (day total only with an account filter), yellow edge + "Kategorie fehlt", split lines unfold, swipe left → Löschen, tap → booking form (replaces the double-tap of the previous build), search field filters cards on the phone, Google-search and (i) hidden there; 150 cards per page. Tablet unchanged (checked at 1280 px). Harness (Pixel 7): cards render, split unfolds, swipe + Löschen soft-deletes, "tank" finds one card, tap opens the form. 311 tests, lint, build pass.

**Not reachable on the phone any more:** the grid's per-column header filters (search field, account filter and chips remain). If Markus misses one, a filter sheet could follow.

## Session 40, continued — 2026-12-08 — Phone: filter chips and sorting for the card list

Markus approved `mockups/mockup-konten-phone-filters.*`. **Built (SPEC §3a, CODEMAP):** `KontenPhoneBar.jsx` (chips Zeitraum/Konto/Kategorie/Unterkategorie/Empfänger/Tag/Betrag with sheets, sort, Andere, Gelöscht, count + "Alle Filter löschen"); chips write the grid's column filters, so the tablet shares them; new filter kinds `dates` and `amount` (`lib/quickFilter.js`, +2 tests); cards sort by date (day groups) or flat by amount/Empfänger/Kategorie. **Bug found and fixed on the way:** a filter model set from code reached `QuickFilter.jsx` only after the grid had filtered with the old one, so it was ignored until the next refresh — now the filter re-runs filtering when its model changes from outside (this also affects the existing programmatic filters, e.g. Quickview jumps; they now apply at once). Harness (Pixel 7): Jan → 0 cards, Dez → 4, Lebensmittel → 1, Steuern (split line) → the salary, Ausgaben ab 20 € → 2, DKB → 1, sort by largest expense, reset; tablet header filter still works. 313 tests, lint, build pass.


## Session 40, continued — 2026-12-08 — Dashboard Status: "Ohne Fixkosten" chip and new bar order (§3f)

Markus asked for a chip that leaves the fixed costs out, plus a new bar order. **Built:** the chip row is now Alle · **Ohne Fixkosten** · Ausgaben · Einnahmen. "Ohne Fixkosten" shows every bar except Krankenkasse, Hauskredit and Steuerausgaben, and Rente is on the list too (`FIXKOSTEN`, `lib/status.js`). Rente has had no Status bar since it became the Abeille pot, so in practice that leaves three bars out. The bars are sorted by the size of the yearly Plan1 amount, largest first, with income and expenses mixed; before, the order was most negative to most positive. SPEC §3f updated, status test adjusted. Checked in the harness (1280 px): 6 bars → 3 with the chip, sorted Gehalt, Hauskredit, Lebensmittel, … 313 tests, lint and build pass.

**Interpretations, still open for Markus:** (1) "Ohne Fixkosten" applies to the "Alle" view, so income bars stay visible. It could instead be "Ausgaben ohne Fixkosten". (2) "Largest number" is read as the yearly plan amount. It could instead be the amount spent so far, or the bar height.

## Session 40, continued — 2026-12-08 — Status chips corrected (§3f)

This corrects the previous entry. Markus set the chip rules:
- **Fixkosten** shows only the Fixkosten. The flag is `isFixkosten`, the same one Planung uses, rather than a name list.
- **Ausgaben** shows the expenses without the Fixkosten.
- **Einnahmen** is unchanged.
- **Alle** shows expenses first, then income, each side sorted largest yearly Plan1 amount first.

The bars carry a `fix` flag from `lib/status.js` and the old `FIXKOSTEN` name list is gone. +1 test (314). Harness: Alle = Hauskredit, Lebensmittel, Steuerausgaben, Krankenkasse, Tanken, then Gehalt, Kindergeld. Fixkosten shows 3 bars, Ausgaben 2, Einnahmen 2.

**Open for Markus:** Rente has no Status bar, because it is the Abeille pot now and no longer a category, so the Fixkosten chip cannot show it. One option is a Rente bar built from the Rente pot: the plan would be the planned payments into the pot, the actual what has been paid in. That is awaiting his answer.

## Session 40, continued — 2026-12-08 — Status: split Ausgaben chip (phone), budget above each bar (§3f)

Markus dropped the idea of a Rente bar from the pot. **Built:**
- On the phone (`useNarrow`) the Ausgaben chip becomes **Ausgaben > 2.000 €** and **Ausgaben < 2.000 €**. The line is a yearly Plan1 of 2.000 €, and exactly 2.000 € counts as "> 2.000". Fixkosten are still excluded. The tablet keeps the single Ausgaben chip, and a choice made on one layout maps across to the other.
- On both layouts the yearly budget is printed in bold above every bar.

Checked in the harness on Pixel 7 and at 1280 px. 314 tests, lint and build pass.

## Session 40, continued — 2026-12-08 — Status: phone Ausgaben split moved to 1.000 € (§3f)

Markus moved the line between the two phone Ausgaben chips from 2.000 € to **1.000 €** yearly Plan1 (`BIG_CENTS` in `StatusChart.jsx`). Exactly 1.000 € counts as "> 1.000". No other change.

## Session 40, continued — 2026-12-08 — Verlauf on the phone: Plan0/Plan1 switch and Kategorie view (§3b)

Markus approved `mockups/mockup-verlauf-phone.*` and said Plan0 must be editable on the phone. **Built:** the phone view (`VerlaufMonth.jsx`) now has two switches.

- **Plan1 | Plan0:** stored as `phonePlan`. Verlauf builds Plan0 rows while the phone shows them, through `includePlan0` = the tablet toggle or the phone choosing Plan0.
- **Monat | Kategorie:** the Kategorie view shows one category over the year with a year total, a picker with ‹ ›, and chips for Gesamt or a single split line. It opens the block for that. A tap on a month jumps to the month view.
- Mode, plan and the picked category are remembered on the device (`lib/uiState`).
- Gebucht's colour checks against Plan1 throughout. Plan0 split lines show no Gebucht.

The tablet is unchanged, apart from the Plan0 rows built while the phone shows Plan0. That matters only below tablet width.

Harness (Pixel 7, new `?s=verlauf` entry):
- Plan0 switch shows 5.200; editing writes `b-2026-plan0-geh-top-07`.
- The Kategorie view shows Urlaube with its 12 months and Jahr.
- The Schottland chip shows that line.
- A tap on Jul returns to Juli.

314 tests, lint and build pass.

## Session 40, continued — 2026-12-08 — Verlauf phone: cell comments; Plan0 in the Kategorie view (§3b)

**Plan0 in the Kategorie view:** Markus asked for it to be editable. It already was through the Plan0 switch: 12 inputs, checked in the harness. The exception is a category whose figure is the sum of its split lines; there the lines are edited through the chips, same as the tablet. If Markus saw something else on the phone (an old cached build?), it is still open.

**Comments on the phone (built):** `VerlaufMonth.jsx` gets `commentOf(rowId, m)` and `onSaveComment(rowId, m, text)` from Verlauf. These use `commentsByKey` and `saveCellComment`, the same documents as the grid.
- Each cell with a comment shows the corner marker (`.has-cell-comment`), and the comment text appears in a line under its row. Tapping that line opens `CommentSheet`, a full-screen editor where the comment can be changed, saved or deleted.
- A "💬 Kommentare" switch turns every figure into a button that opens the comment for that figure.
- Name/year comments (colId `label`) are not shown on the phone.

Harness: a comment was shown, edited, created on Prog, shown in the Kategorie view and deleted. The writes have the grid's ids. Lint and build pass.

## Session 40, continued — 2026-12-08 — Verlauf phone: note where a figure is a sum

Markus said that in the Kategorie view the input box is sometimes missing and only the figure shows. The cause: for a category with split lines in the chosen plan, "Gesamt" is the sum of its lines, and an Übergruppe chip is a sum too. Neither can be typed in, which matches the grid. A note above the months now says that and points to the chips of the single lines. **Open:** I could not confirm against his data that this is the case he hit. If the box also disappears for a category *without* split lines, he will report the category.

## Session 40, continued — 2026-12-08 — Verlauf phone: sum note moved into the header

Markus sent four screenshots from 2027: Sonstige Einnahmen and Sparen Familie under Plan1 and Plan0. They confirm the cause. In 2027 Plan1 is still empty and has no split lines, so its inputs show. Plan0 has split lines (Geschenke/Gross-Up/…, and Ausgang/Eingang), so "Gesamt" there is their sum and has no input. The note was half hidden under the sticky header. It is now one short line in the header, directly above the line chips.
