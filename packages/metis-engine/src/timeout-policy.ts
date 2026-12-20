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
 * Execution and step timeout budget clamping and deadline calculation.
 */
export const MIN_STEP_TIMEOUT_MS = 1_000;
export const DEFAULT_STEP_TIMEOUT_MS = 30_000;
export const MAX_STEP_TIMEOUT_MS = 600_000;
export const MAX_WORKFLOW_TIMEOUT_MS = 7 * 86_400_000;

export function clampStepTimeoutMs(rawMs?: number): number {
  if (rawMs === undefined || !Number.isFinite(rawMs)) return DEFAULT_STEP_TIMEOUT_MS;
  return Math.max(MIN_STEP_TIMEOUT_MS, Math.min(MAX_STEP_TIMEOUT_MS, Math.floor(rawMs)));
}

export function clampWorkflowTimeoutMs(rawMs?: number): number {
  if (rawMs === undefined || !Number.isFinite(rawMs)) return 86_400_000;
  return Math.max(MIN_STEP_TIMEOUT_MS, Math.min(MAX_WORKFLOW_TIMEOUT_MS, Math.floor(rawMs)));
}

export function remainingBudgetMs(startedAtMs: number, budgetMs: number, nowMs = Date.now()): number {
  return Math.max(0, startedAtMs + budgetMs - nowMs);
}

export function isDeadlineExceeded(startedAtMs: number, budgetMs: number, nowMs = Date.now()): boolean {
  return remainingBudgetMs(startedAtMs, budgetMs, nowMs) === 0;
}
