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
 * Immutable version snapshots, rollback planning, and environment promotion
 * gates (draft -> staging -> production) for DeftlyFlow workflows.
 */
import { createHash } from 'node:crypto';
import type { DiffableWorkflow } from './workflow-diff.js';

export type WorkflowEnvironment = 'draft' | 'staging' | 'production';

export interface ImmutableSnapshot {
  version: number;
  environment: WorkflowEnvironment;
  digest: string;
  publishedBy: string;
  publishedAt: string;
  definition: DiffableWorkflow;
}

const VALID_PROMOTION: Record<WorkflowEnvironment, WorkflowEnvironment[]> = {
  draft: ['staging'],
  staging: ['production'],
  production: [],
};

export function snapshotDigest(definition: DiffableWorkflow): string {
  return createHash('sha256').update(JSON.stringify(definition)).digest('hex');
}

export function createImmutableSnapshot(
  version: number,
  environment: WorkflowEnvironment,
  definition: DiffableWorkflow,
  publishedBy: string,
  now: Date = new Date(),
): ImmutableSnapshot {
  const cloned = structuredClone(definition);
  return Object.freeze({
    version,
    environment,
    digest: snapshotDigest(cloned),
    publishedBy,
    publishedAt: now.toISOString(),
    definition: cloned,
  });
}

export function canPromote(from: WorkflowEnvironment, to: WorkflowEnvironment): boolean {
  return VALID_PROMOTION[from].includes(to);
}

export function promoteSnapshot(
  snapshot: ImmutableSnapshot,
  target: WorkflowEnvironment,
  promotedBy: string,
  nextVersion: number,
  now: Date = new Date(),
): ImmutableSnapshot {
  if (!canPromote(snapshot.environment, target)) {
    throw new Error(`Invalid promotion path: ${snapshot.environment} -> ${target}`);
  }
  return createImmutableSnapshot(nextVersion, target, snapshot.definition, promotedBy, now);
}

export function buildRollbackSnapshot(
  history: ImmutableSnapshot[],
  targetVersion: number,
  actor: string,
  nextVersion: number,
  now: Date = new Date(),
): ImmutableSnapshot {
  const match = history.find((s) => s.version === targetVersion);
  if (!match) {
    throw new Error(`Cannot rollback: version ${targetVersion} not found`);
  }
  return createImmutableSnapshot(nextVersion, match.environment, match.definition, actor, now);
}
