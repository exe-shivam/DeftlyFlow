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
 * Retry policy clamping and bounded exponential backoff calculator matching
 * Temporal activity retry semantics.
 */
export interface RetryPolicy {
  maximumAttempts: number;
  initialIntervalMs: number;
  backoffCoefficient: number;
  maximumIntervalMs: number;
}

export const DEFAULT_RETRY_POLICY: RetryPolicy = {
  maximumAttempts: 3,
  initialIntervalMs: 1_000,
  backoffCoefficient: 2,
  maximumIntervalMs: 60_000,
};

export function clampRetryPolicy(raw: Partial<RetryPolicy>): RetryPolicy {
  const maximumAttempts = Math.max(1, Math.min(10, Math.floor(raw.maximumAttempts ?? DEFAULT_RETRY_POLICY.maximumAttempts)));
  const initialIntervalMs = Math.max(100, Math.min(60_000, Math.floor(raw.initialIntervalMs ?? DEFAULT_RETRY_POLICY.initialIntervalMs)));
  const backoffCoefficient = Math.max(1, Math.min(5, raw.backoffCoefficient ?? DEFAULT_RETRY_POLICY.backoffCoefficient));
  const maximumIntervalMs = Math.max(initialIntervalMs, Math.min(300_000, Math.floor(raw.maximumIntervalMs ?? DEFAULT_RETRY_POLICY.maximumIntervalMs)));
  return { maximumAttempts, initialIntervalMs, backoffCoefficient, maximumIntervalMs };
}

export function retryDelayForAttempt(policy: RetryPolicy, attempt: number): number {
  const safeAttempt = Math.max(1, Math.floor(attempt));
  const computed = policy.initialIntervalMs * policy.backoffCoefficient ** (safeAttempt - 1);
  return Math.min(policy.maximumIntervalMs, Math.round(computed));
}
