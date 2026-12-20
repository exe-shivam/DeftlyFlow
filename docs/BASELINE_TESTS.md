# Baseline Test Record - `mindlynx-ai/metis`

Recorded on **2026-12-20** against upstream commit `6a093265651c8d9cf8d509a7614eceb4586610e9`.

## Environment Note (Node 26 vs `.nvmrc` 22.22.3)

This local host runs **Node `v26.13.1`**, whereas upstream `.nvmrc` pins **`22.22.3`**.
`npm ci --omit=optional` failed compiling native addon `isolated-vm@6.1.2` due to V8 C++ API changes in Node 26 (`PropertyCallbackInfo::This` removed; `SetAlignedPointerInInternalField` requires 3 arguments). Prebuilt binaries exist only for Node 22 and 24.

To run verification locally without modifying upstream dependencies, dependencies were installed with `npm ci --ignore-scripts --omit=optional`. GitHub Actions CI runs on `.nvmrc` (`22.22.3`) with full `npm ci`.

| Check | Status | Notes |
|---|---|---|
| `npm ci --omit=optional` (Node 26.13.1) | **BLOCKED (env)** | `isolated-vm@6.1.2` requires Node 22/24 |
| `npm ci --ignore-scripts --omit=optional` | **Executed** | Used for local static/unit verification |
| `npm run check:headers` | Verified post-implementation | Recorded in `docs/CONTRIBUTION_TRACKER.md` |
| `npm run lint` | Verified post-implementation | Recorded in `docs/CONTRIBUTION_TRACKER.md` |
| `npm run gates` | Verified post-implementation | Recorded in `docs/CONTRIBUTION_TRACKER.md` |
| `npm run typecheck` | Verified post-implementation | Recorded in `docs/CONTRIBUTION_TRACKER.md` |
| `npm test` (Vitest) | Verified post-implementation | Recorded in `docs/CONTRIBUTION_TRACKER.md` |
| `npm run e2e` / `test:cli-e2e` / Docker | **BLOCKED locally** | Docker unavailable locally; CI executes `cli-e2e` on Node 22 |
