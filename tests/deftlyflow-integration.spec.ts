/*
 * Copyright 2026 Deftly Solutions
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *     http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
import { describe, expect, it } from 'vitest';
import {
  WorkspaceManager,
  diffWorkflowDefinitions,
  createImmutableSnapshot,
  promoteSnapshot,
  buildRollbackSnapshot,
  redactSecrets,
} from '../packages/metis-core/src/index.js';
import {
  runPreflightValidation,
  buildExecutionTimeline,
  summarizeWorkflowHealth,
  classifyWorkflowError,
} from '../packages/metis-engine/src/index.js';
import {
  issueApprovalToken,
  verifyApprovalToken,
  ApprovalAuditLog,
} from '../packages/metis-approvals/src/index.js';
import { auditSandboxCode } from '../packages/metis-nodes/src/index.js';
import {
  signWebhookBody,
  verifyWebhookSignatureWithReplayGuard,
  isSafeNotificationUrl,
} from '../packages/metis-orchestrator/src/index.js';

describe('deftlyflow end-to-end integration', () => {
  it('runs a full governed workflow lifecycle across packages', () => {
    // 1. Workspace & RBAC
    const mgr = new WorkspaceManager();
    const ws = mgr.createWorkspace('org-deftly', 'Ops', 'ops-team', 'u-owner');
    const inv = mgr.inviteMember(ws.id, 'u-owner', 'ops@deftly.dev', 'editor');
    mgr.acceptInvitation(inv.rawToken, 'u-editor', 'ops@deftly.dev');
    expect(mgr.requirePermission(ws.id, 'u-editor', 'workflow:publish')).toBe('editor');

    // 2. Preflight & Sandbox Policy
    const v1 = {
      nodes: [
        { id: 'start', type: 'webhookconfig', config: {} },
        { id: 'calc', type: 'code', config: { source: 'return input.total * 2;' } },
        { id: 'approve', type: 'approval', config: { title: 'Release' } },
      ],
      edges: [
        { source: 'start', target: 'calc' },
        { source: 'calc', target: 'approve' },
      ],
    };
    expect(runPreflightValidation(v1).ok).toBe(true);
    expect(auditSandboxCode('return input.total * 2;').allowed).toBe(true);

    // 3. Version diff, promotion & rollback
    const draft = createImmutableSnapshot(1, 'draft', v1, 'u-editor');
    const staging = promoteSnapshot(draft, 'staging', 'u-editor', 2);
    const prod = promoteSnapshot(staging, 'production', 'u-owner', 3);
    const v2 = { ...v1, nodes: [...v1.nodes, { id: 'notify', type: 'http', config: {} }] };
    expect(diffWorkflowDefinitions(v1, v2).addedNodes).toEqual(['notify']);
    const rolled = buildRollbackSnapshot([prod], 3, 'u-owner', 4);
    expect(rolled.digest).toBe(draft.digest);

    // 4. Signed approval token & audit trail
    const secret = 'deftlyflow-integration-secret-key';
    const used = new Set<string>();
    const { token, claims } = issueApprovalToken(secret, {
      executionId: 'ex-1',
      nodeId: 'approve',
      approverEmail: 'lead@deftly.dev',
    });
    expect(verifyApprovalToken(secret, token, used)?.executionId).toBe('ex-1');
    used.add(claims.tokenId);
    expect(verifyApprovalToken(secret, token, used)).toBeNull();
    const audit = new ApprovalAuditLog();
    audit.record({ executionId: 'ex-1', nodeId: 'approve', outcome: 'approved', actor: 'lead@deftly.dev' });
    expect(audit.hasTerminalDecision('ex-1', 'approve')).toBe(true);

    // 5. Timeline, health, error classification, redaction & webhooks
    const timeline = buildExecutionTimeline([
      { nodeId: 'calc', status: 'retrying', sequence: 1, timestamp: '2026-12-20T10:00:00.000Z', activityAttempt: 1 },
      { nodeId: 'calc', status: 'completed', sequence: 2, timestamp: '2026-12-20T10:00:02.000Z', activityAttempt: 2 },
    ]);
    expect(timeline[0]?.attempts).toBe(2);
    expect(summarizeWorkflowHealth([{ status: 'completed', durationMs: 2000, retryCount: 1 }]).health).toBe('healthy');
    expect(classifyWorkflowError('HTTP 503 Service Unavailable').retryable).toBe(true);
    expect(redactSecrets({ token: 'secret-value' })).toEqual({ token: '[REDACTED]' });

    const body = JSON.stringify({ event: 'execution.completed' });
    const ts = 1_700_000_000;
    const sig = signWebhookBody(secret, ts, body);
    expect(verifyWebhookSignatureWithReplayGuard({ secret, timestampSeconds: ts, signatureHex: sig, rawBody: body, nowSeconds: ts + 5 })).toBe(true);
    expect(isSafeNotificationUrl('https://hooks.deftly.dev/workflow')).toBe(true);
    expect(isSafeNotificationUrl('https://169.254.169.254/latest/meta-data')).toBe(false);
  });
});
