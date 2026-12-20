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
import { clampRetryPolicy, retryDelayForAttempt } from '../retry-policy.js';

describe('retry-policy', () => {
  it('clamps extreme retry policy values to safe bounds', () => {
    const clamped = clampRetryPolicy({
      maximumAttempts: 999,
      initialIntervalMs: 1,
      backoffCoefficient: 20,
      maximumIntervalMs: 9_999_999,
    });
    expect(clamped).toEqual({
      maximumAttempts: 10,
      initialIntervalMs: 100,
      backoffCoefficient: 5,
      maximumIntervalMs: 300_000,
    });
  });

  it('computes exponential backoff capped at maximumIntervalMs', () => {
    const policy = clampRetryPolicy({ initialIntervalMs: 500, backoffCoefficient: 2, maximumIntervalMs: 1500 });
    expect(retryDelayForAttempt(policy, 1)).toBe(500);
    expect(retryDelayForAttempt(policy, 2)).toBe(1000);
    expect(retryDelayForAttempt(policy, 3)).toBe(1500);
    expect(retryDelayForAttempt(policy, 5)).toBe(1500);
  });
});
