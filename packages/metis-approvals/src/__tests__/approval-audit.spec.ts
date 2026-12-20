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
import { ApprovalAuditLog } from '../approval-audit.js';

describe('approval-audit', () => {
  it('records immutable approval lifecycle entries and detects terminal decisions', () => {
    const log = new ApprovalAuditLog();
    log.record({ executionId: 'e1', nodeId: 'n1', outcome: 'requested', actor: 'system' });
    expect(log.hasTerminalDecision('e1', 'n1')).toBe(false);

    log.record({ executionId: 'e1', nodeId: 'n1', outcome: 'escalated', actor: 'sla-timer' });
    expect(log.hasTerminalDecision('e1', 'n1')).toBe(false);

    log.record({ executionId: 'e1', nodeId: 'n1', outcome: 'approved', actor: 'lead@deftly.dev', comment: 'LGTM' });
    expect(log.hasTerminalDecision('e1', 'n1')).toBe(true);
    expect(log.forExecution('e1')).toHaveLength(3);
  });
});
