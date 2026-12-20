# Workflow Engine & Durability - DeftlyFlow

DeftlyFlow preserves Temporal as its durable execution substrate (`packages/metis-engine` + `packages/metis-orchestrator`).

- **Pre-execution validation:** Upstream `validateDefinition` (DAG cycle detection via Kahn's algorithm, missing endpoints, trigger rules) + DeftlyFlow `runPreflightValidation` (node/edge limits, disconnected node warnings, plaintext secret blocking).
- **Retry policies:** `clampRetryPolicy` bounds `maximumAttempts` (1..10), `initialIntervalMs` (100..60000 ms), `backoffCoefficient` (1..5), and `maximumIntervalMs` (up to 300000 ms).
- **Timeouts:** `clampStepTimeoutMs` (1 s..10 min) and `clampWorkflowTimeoutMs` (1 s..7 days).
- **Cancellation:** `CancellationController` captures the first operator reason idempotently alongside Temporal's cooperative `helixCancelSignal`.
- **Observability:** `buildExecutionTimeline`, `summarizeWorkflowHealth` (p50/p95, retry average, health state), and `classifyWorkflowError` (retryable vs terminal + recovery hint).
- **Version control:** `diffWorkflowDefinitions`, `createImmutableSnapshot`, `promoteSnapshot` (`draft -> staging -> production`), and `buildRollbackSnapshot`.
