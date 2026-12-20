# Testing Guide - DeftlyFlow

## Standard Quality Bar (Node 22.22.3 / CI)

```bash
npm ci
npm run build
npm run typecheck
npm run lint
npm run check:headers
npm run gates
npm test
```

## Targeted DeftlyFlow Verification

```bash
npx vitest run \
  packages/metis-core/src/__tests__/security-headers.spec.ts \
  packages/metis-core/src/__tests__/api-rate-limit.spec.ts \
  packages/metis-core/src/__tests__/log-redactor.spec.ts \
  packages/metis-core/src/__tests__/rbac-policy.spec.ts \
  packages/metis-core/src/__tests__/workflow-diff.spec.ts \
  packages/metis-core/src/__tests__/workflow-promotion.spec.ts \
  packages/metis-core/src/__tests__/workspace-manager.spec.ts \
  packages/metis-approvals/src/__tests__/approval-links.spec.ts \
  packages/metis-approvals/src/__tests__/approval-audit.spec.ts \
  packages/metis-engine/src/__tests__/preflight-validation.spec.ts \
  packages/metis-engine/src/__tests__/retry-policy.spec.ts \
  packages/metis-engine/src/__tests__/timeout-policy.spec.ts \
  packages/metis-engine/src/__tests__/cancellation.spec.ts \
  packages/metis-engine/src/__tests__/execution-timeline.spec.ts \
  packages/metis-engine/src/__tests__/observability.spec.ts \
  packages/metis-engine/src/__tests__/error-classifier.spec.ts \
  packages/metis-nodes/src/__tests__/sandbox-policy.spec.ts \
  packages/metis-nodes/src/__tests__/connector-sdk.spec.ts \
  packages/metis-ports/src/__tests__/credential-policy.spec.ts \
  packages/metis-orchestrator/src/__tests__/webhook-security.spec.ts \
  packages/metis-orchestrator/src/__tests__/failure-notifier.spec.ts
```

Note: `isolated-vm@6.1.2` requires Node 22 or 24 (`.nvmrc` pins `22.22.3`).
