# Workspaces & RBAC - DeftlyFlow

`WorkspaceManager` (`packages/metis-core/src/workspace-manager.ts`) and `rbac-policy.ts` provide organization-scoped workspaces, email-bound hashed invitations, and hierarchical RBAC:

| Action | Owner | Admin | Editor | Viewer |
|---|---|---|---|---|
| `workflow:read`, `execution:read` | Yes | Yes | Yes | Yes |
| `workflow:write`, `workflow:publish`, `execution:start`, `execution:cancel`, `approval:decide` | Yes | Yes | Yes | No |
| `workflow:rollback`, `credential:manage`, `member:invite`, `member:remove`, `audit:read`, `workspace:settings` | Yes | Yes | No | No |
| `member:role` (change/assign roles) | Yes | No | No | No |

Note: `WorkspaceManager` is implemented and unit-tested as a reusable domain module. Wiring full multi-tenant persistence tables into `sqlite-adapter.ts` / `postgres-adapter.ts` is documented as partial/planned in `docs/ROADMAP.md`.
