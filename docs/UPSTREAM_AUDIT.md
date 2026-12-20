# Upstream Forensic Audit - `mindlynx-ai/metis`

- **Upstream Repository:** `https://github.com/mindlynx-ai/metis`
- **Original Maintainer:** `mindlynx-ai` (Seillen Ltd)
- **Audited Commit SHA:** `6a093265651c8d9cf8d509a7614eceb4586610e9`
- **Branch:** `main`
- **License:** Apache License 2.0 (`Copyright 2026 Seillen Ltd`)
- **Audit Date:** 2026-12-20

## 1. Monorepo Architecture

Upstream Metis is a TypeScript monorepo (`packages/*`) backed by Temporal, Fastify, React/Vite, and SQLite (`node:sqlite`, with optional PostgreSQL adapter):

| Package | Role |
|---|---|
| `packages/metis-ports` | Hexagonal ports & local adapters (`ExecutionPort`, `IdentityPort`, `CredentialPort`, `DataSourcePort`, `EventSink`, `NodeHandlerRegistry`) |
| `packages/metis-catalogue` | Open node catalogue (`nodeTypes.v1.json`) and connector metadata (`connectors.v1.json`) |
| `packages/metis-data-gateway` | Unified `DataGateway` with `sqlite-adapter.ts`, `postgres-adapter.ts`, `memory-adapter.ts`, `workflow-store.ts`, `audit-store.ts` |
| `packages/metis-engine` | Temporal workflows (`helixWorkflow.ts`, `helixApiWorkflow.ts`), DAG walker, Kahn cycle validation, loop/switch/merge/filter nodes, activity factory |
| `packages/metis-orchestrator` | `TemporalExecutionAdapter`, `ScheduleService`, `WebhookIngress`, `ConnectorPoller`, `OutboundWebhooks`, `StatusReconciler`, `SocketHub`, `SelfHealing` |
| `packages/metis-nodes` | Node handlers: `http-node.ts` (with SSRF guard), `code-node.ts` (`isolated-vm` 32 MB / 5 s default), `python-runner.ts` (unsandboxed, opt-in via `METIS_PYTHON`), `postgres-*`, `mysql-*`, `sqlserver-*`, `snowflake-*`, `s3-*`, `sendgrid-node.ts`, `connector-node.ts` |
| `packages/metis-approvals` | Human-in-the-loop approval node (`approval-node.ts`, `approval-decision.ts`) using Temporal signals & SLA timeouts |
| `packages/metis-core` | Fastify control plane: auth/session gate, `LoginRateLimit`, workflow CRUD, execution read/lifecycle routes, audit routes, connections, OAuth, triggers, schedules |
| `packages/metis-cli` | CLI (`init`, `up`, `run`, MCP server, managed Temporal dev server downloader) |
| `packages/metis-editor` | React + Vite visual node-graph editor, light/dark themes, keyboard operability, Playwright E2E suites |

## 2. Structural Quality Gates (`gates/`)

1. `gate1-module-boundary.mjs` - open packages never import gated modules.
2. `gate2-no-aws-sdk.mjs` - open build has no AWS SDK dependency.
3. `gate3-catalogue-tier.mjs` - only `tier: "open"` node types ship.
4. `gate4-identifier-scan.mjs` - leak scanner for internal infra names/secrets.
5. `gate5-standalone-boot.mjs` - compose runs only Temporal + app.
6. `gate6-doc-allowlist.mjs` - tracked markdown files must be explicitly allowlisted.
7. `gate7-generated-docs.mjs` - generated node docs match catalogue.

Also enforced: `scripts/check-headers.mjs` (Apache-2.0 header on every source file) and `scripts/check-style.mjs` (no em dash, no deferred-work markers).

## 3. Identified Gaps & Extension Opportunities for DeftlyFlow

1. **No Workflow Rollback / Version Diff / Environment Promotion API:** `workflow-store.ts` stores versioned items and changesets, but `metis-core` lacks version diffing, rollback-to-version, and immutable promotion helpers.
2. **No Secure Approval Links / External Tokenized Sign-Off:** `metis-approvals` handles Temporal signals inside authenticated sessions, but lacks time-limited HMAC-signed approval link tokens for external reviewers without full editor accounts.
3. **No Retry Analytics / Execution Timeline Summarizer:** Execution logs carry `activityAttempt`, but there is no dedicated timeline/retry-analytics/workflow-health aggregator API for operators.
4. **No Generic API Rate Limiter Beyond Login:** `LoginRateLimit` protects `/api/auth/login`, leaving workflow/execution/trigger mutation routes without a reusable sliding-window HTTP rate limiter.
5. **No Dedicated Multi-Workspace Management & RBAC Policy Helper:** `metis-core` is single-tenant per deployment; adding workspace isolation, invitation tokens, and explicit RBAC policy evaluation enables business team workflows without breaking single-tenant compatibility.
6. **Sandbox Security Policy Hardening & SSRF Defense Tests:** While `code-node.ts` uses `isolated-vm` and `http-node.ts` checks private IPs, adding centralized sandbox policy enforcement (code size limits, timeout clamping, dangerous pattern audit helper, deterministic sandbox verification) and explicit SSRF/webhook replay test coverage strengthens the boundary.
7. **No DeftlyFlow Branding, Unified Deployment & Technical Documentation Suite:** Upstream README, package metadata, compose stack, and UI carry Metis branding.
