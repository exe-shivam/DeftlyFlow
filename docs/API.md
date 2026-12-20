# API Overview - DeftlyFlow

Core HTTP control plane lives in `packages/metis-core`:

- `POST /api/auth/login` - Authenticate (protected by `LoginRateLimit`)
- `GET /api/health` - Liveness check (exempt from `api-rate-limit.ts`)
- Workflow CRUD, version publish, execution start/signal/cancel/describe/read, connections, data resources, schedules, triggers, OAuth, and audit routes (all existing upstream Fastify endpoints preserved).

DeftlyFlow control-plane additions exported from `@mindlynx/metis-core`:
- `registerSecurityHeaders(app)` - Enabled by default in `buildCoreServer()` (`X-Request-ID`, `nosniff`, `DENY`, `Referrer-Policy`, `CORP`, `Permissions-Policy`, `no-store`).
- `registerApiRateLimit(app, policy)` - Opt-in via `deps.apiRateLimit` on `buildCoreServer()`.
- `redactSecrets` / `redactString` - Recursive secret masking utility.
- `diffWorkflowDefinitions`, `createImmutableSnapshot`, `promoteSnapshot`, `buildRollbackSnapshot`.
- `WorkspaceManager`, `hasWorkspacePermission`, `canAssignRole`.
