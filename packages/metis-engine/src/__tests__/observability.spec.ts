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
import { summarizeWorkflowHealth } from '../observability.js';

describe('observability', () => {
  it('computes success rate, retry averages, percentiles, and health state', () => {
    const empty = summarizeWorkflowHealth([]);
    expect(empty.health).toBe('unknown');

    const healthy = summarizeWorkflowHealth([
      { status: 'completed', durationMs: 100, retryCount: 0 },
      { status: 'completed', durationMs: 200, retryCount: 0 },
      { status: 'completed', durationMs: 500, retryCount: 1 },
    ]);
    expect(healthy.health).toBe('healthy');
    expect(healthy.successRatePct).toBe(100);
    expect(healthy.p50Ms).toBe(200);
    expect(healthy.p95Ms).toBe(500);

    const critical = summarizeWorkflowHealth([
      { status: 'failed', durationMs: 300, retryCount: 3 },
      { status: 'failed', durationMs: 400, retryCount: 2 },
    ]);
    expect(critical.health).toBe('critical');
    expect(critical.totalRetries).toBe(5);
  });
});
