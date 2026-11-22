# `fnc-shared` Project Instructions

Before editing any files, always read `CONVENTIONS.md` in the repository root.

---

## 1. Pure Static Data & Schema Repository (No Calculation Engines)

`fnc-shared` is strictly a lightweight, zero-build repository for:

1. **Shared static reference datasets** under `data/`:
   - Current datasets: `data/cards.json`, `data/federal-tax-laws.json`, `data/state-tax-laws.json`, `data/historical-returns.json`, and the cache-busting registry `data/manifest.json`.
   - Planned/future static reference datasets when migrated (e.g., `issuers.json`, `mcc-lookup.json`).
2. **Shared cross-app schemas & lightweight runtime primitives** under `src/`:
   - Profile schema (`fnc-profile.v1.json` in `src/schema.js` / `src/schema.d.ts`)
   - Cross-app URL hash handoff (`src/handoff.js` / `src/handoff.d.ts`)
   - Shared bug report dialog (`src/bugReporter.js` / `src/bugReporter.d.ts`)
   - Stale-while-revalidate CDN loader (`src/dataLoader.js` / `src/dataLoader.d.ts`)

**Hard Rule — No Calculation Engines:**
- Do **NOT** add, port, or maintain application calculation engines (`retirementEngine.js`, `cardOptimizerEngine.js`, `solver.ts`, tax calculators, Monte Carlo simulators, or optimization solvers) inside `fnc-shared`.
- All simulation, tax, optimization, and solver engines remain local to their respective consuming apps:
  - `fnc-retirement-engine` (FNC Retirement Engine)
  - `fnc-cardimizer` (Cardimizer)
  - `fnc-oracle` (FNC Oracle)

---

## 2. Dataset Ownership & `/export-to-shared/` Ingestion Workflow

### Dataset Ownership

Each dataset is built, maintained, and validated locally in its owning application before migrating into `fnc-shared`:

| Dataset(s) | Owning App | Notes |
|---|---|---|
| `cards.json` (and future `issuers.json`, `mcc-lookup.json`) | `fnc-cardimizer` | Credit card catalogs, issuers, and MCC/category reference data |
| `historical-returns.json`, `federal-tax-laws.json`, `state-tax-laws.json` | `fnc-retirement-engine` | Historical market return series and IRS/ACA/state tax tables |
| `fnc-profile.v1.json` (`src/schema.js`) | Cross-app (`fnc-oracle`, `fnc-retirement-engine`, `fnc-cardimizer`) | Coordinated across all three consuming apps; changes require multi-app compatibility review |

### `/export-to-shared/` Ingestion Workflow

When migrating dataset updates from an owning app into `fnc-shared`:

1. **Build & validate in the owning app first:** Author and validate the dataset locally inside the owning app, staging the exportable files in that app's `/export-to-shared/` directory alongside `EXPORT_MANIFEST.json` (recording dataset filenames, `schemaVersion`, timestamps/checksums, and verification metadata).
2. **Manually migrate into `fnc-shared`:** Copy the staged export from the owning app's `/export-to-shared/` folder into `fnc-shared/data/`, or apply targeted updates using the Node.js helpers in `scripts/` (`scripts/update-returns.js`, `scripts/update-taxes.js`, `scripts/upsert-card.js`). Never hand-edit large JSON files directly when a patch script exists.
3. **Preserve backward-compatible schemas:**
   - Keep existing top-level keys, field names, and `schemaVersion` intact for non-breaking updates.
   - Only increment `schemaVersion` for breaking schema changes, and coordinate the bump across all consuming apps (`fetchSharedDataset` ignores payloads whose `schemaVersion !== expectedSchemaVersion`).
   - Validate JSON syntax (no trailing commas), schema conformance against `CONVENTIONS.md`, and dataset integrity fields (e.g., `period` and SHA-256 `checksum` in `data/historical-returns.json`).
4. **Always update `data/manifest.json`:**
   - Stamp `data/manifest.json` with a fresh Unix timestamp (seconds) for every modified or newly added dataset via `node scripts/update-manifest.js <filename.json ...>` (already called automatically by `scripts/update-returns.js`, `scripts/update-taxes.js`, and `scripts/upsert-card.js`).
   - Keeping `data/manifest.json` accurate ensures both **runtime CDN consumers** (`CDN_BASE_URL` fetching `manifest.json` with `{ cache: 'no-store' }` and `?v=<timestamp>`) and **build-time package consumers** (`npm update fnc-shared --package-lock-only`) stay in sync.
5. **Confirm external figures:** If an update depends on newly released tax brackets, IRS/ACA limits, contribution caps, or credit card terms not explicitly provided in the prompt, flag which figures were assumed so the user can verify them before pushing to GitHub.

---

## 3. Repo & Lockfile Hygiene

- **Keep `bun.lock` and `bun.lockb` excluded/untracked:** Ensure `bunfig.toml` (disabling Bun lockfile generation) and `.gitignore` (`bun.lock`, `bun.lockb`) keep Bun lockfiles out of git history.
- **Stay lightweight and dependency-free:**
  - Keep `package.json` free of runtime `"dependencies"` (only minimal `devDependencies` for typechecking, currently `@types/node` and `typescript`).
  - Keep `src/` plain ES2022 `.js` + `.d.ts` with explicit `.js` relative imports and zero build step so jsDelivr CDN (`https://cdn.jsdelivr.net/gh/frugalnotcheap/fnc-shared@main/...`) and GitHub tarball installs (`npm install` / `npm update fnc-shared --package-lock-only`) remain fast and clean.
  - Run `npm run lint` (`tsc --noEmit`) after modifying `src/` or `scripts/`.