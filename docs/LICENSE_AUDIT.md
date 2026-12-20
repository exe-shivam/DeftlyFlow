# License Audit - DeftlyFlow

- **Audit Date:** 2026-12-20
- **Upstream Commit:** `6a093265651c8d9cf8d509a7614eceb4586610e9` (`mindlynx-ai/metis`)
- **License:** Apache License 2.0 (preserved in `LICENSE` and `NOTICE`)

## 1. Compliance Checks

| Item | Status | Notes |
|---|---|---|
| `LICENSE` (Apache-2.0) | Preserved | Unmodified upstream license text |
| `NOTICE` (`Copyright 2026 Seillen Ltd`) | Preserved | Unmodified upstream notice |
| Source file headers | Verified via `npm run check:headers` | All new files carry Apache-2.0 header |
| Gate 2 (no AWS SDK) | Verified via `npm run gates` | Zero cloud-vendor SDK lock-in |
| Gate 3 (catalogue tier) | Verified via `npm run gates` | Only `tier: "open"` nodes ship |
| Gate 6 (doc allowlist) | Updated for DeftlyFlow docs | Explicitly allowlisted |

## 2. Core Dependencies

- `@temporalio/*` (MIT)
- `fastify` (MIT)
- `zod` (MIT)
- `isolated-vm` (MIT, optional native addon)
- `pg`, `mysql2` (MIT)
- `react`, `react-dom`, `vite` (MIT)
- `vitest`, `typescript`, `eslint`, `@playwright/test` (MIT / Apache-2.0)
- Optional `tedious` / `@azure/identity` (MIT, omitted under `npm ci --omit=optional`)

## 3. Verdict

**COMPLIANT** under Apache License 2.0.
