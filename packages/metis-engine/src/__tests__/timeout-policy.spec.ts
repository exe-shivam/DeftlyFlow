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
  clampStepTimeoutMs,
  clampWorkflowTimeoutMs,
  isDeadlineExceeded,
  remainingBudgetMs,
} from '../timeout-policy.js';

describe('timeout-policy', () => {
  it('clamps step and workflow timeouts to safe bounds', () => {
    expect(clampStepTimeoutMs(10)).toBe(1_000);
    expect(clampStepTimeoutMs(undefined)).toBe(30_000);
    expect(clampStepTimeoutMs(99_999_999)).toBe(600_000);
    expect(clampWorkflowTimeoutMs(999_999_999_999)).toBe(7 * 86_400_000);
  });

  it('tracks remaining budget and deadline expiration accurately', () => {
    expect(remainingBudgetMs(1_000, 5_000, 2_500)).toBe(3_500);
    expect(isDeadlineExceeded(1_000, 5_000, 5_999)).toBe(false);
    expect(isDeadlineExceeded(1_000, 5_000, 6_000)).toBe(true);
  });
});
