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
import { buildExecutionTimeline } from '../execution-timeline.js';

describe('execution-timeline', () => {
  it('groups events by node, tracks max retry attempt, and computes duration', () => {
    const timeline = buildExecutionTimeline([
      { nodeId: 'n1', nodeType: 'http', status: 'running', sequence: 1, timestamp: '2026-12-20T10:00:00.000Z', activityAttempt: 1 },
      { nodeId: 'n1', nodeType: 'http', status: 'retrying', sequence: 2, timestamp: '2026-12-20T10:00:01.000Z', activityAttempt: 2, message: '502' },
      { nodeId: 'n1', nodeType: 'http', status: 'completed', sequence: 3, timestamp: '2026-12-20T10:00:03.500Z', activityAttempt: 2, message: '200 OK' },
      { nodeId: 'n2', nodeType: 'noop', status: 'completed', sequence: 4, timestamp: '2026-12-20T10:00:04.000Z' },
    ]);
    expect(timeline).toHaveLength(2);
    expect(timeline[0]).toMatchObject({
      nodeId: 'n1',
      status: 'completed',
      attempts: 2,
      durationMs: 3500,
      lastMessage: '200 OK',
    });
  });
});
