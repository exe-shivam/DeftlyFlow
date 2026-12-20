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

/**
 * Append-only approval audit log tracking requests, approvals, rejections,
 * and SLA expirations for compliance reporting.
 */
export type ApprovalAuditOutcome = 'requested' | 'approved' | 'rejected' | 'expired' | 'escalated';

export interface ApprovalAuditEntry {
  executionId: string;
  nodeId: string;
  outcome: ApprovalAuditOutcome;
  actor: string;
  comment?: string;
  recordedAt: string;
}

export class ApprovalAuditLog {
  private readonly entries: ApprovalAuditEntry[] = [];

  record(entry: Omit<ApprovalAuditEntry, 'recordedAt'>, now = new Date()): ApprovalAuditEntry {
    const frozen: ApprovalAuditEntry = Object.freeze({
      ...entry,
      recordedAt: now.toISOString(),
    });
    this.entries.push(frozen);
    return frozen;
  }

  forExecution(executionId: string): ApprovalAuditEntry[] {
    return this.entries.filter((e) => e.executionId === executionId);
  }

  hasTerminalDecision(executionId: string, nodeId: string): boolean {
    return this.entries.some(
      (e) =>
        e.executionId === executionId &&
        e.nodeId === nodeId &&
        (e.outcome === 'approved' || e.outcome === 'rejected' || e.outcome === 'expired'),
    );
  }
}
