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
import { runPreflightValidation } from '../preflight-validation.js';
import type { WorkflowDefinition } from '../types.js';

describe('preflight-validation', () => {
  it('blocks plaintext secrets while allowing {{secrets.*}} placeholders', () => {
    const bad: WorkflowDefinition = {
      nodes: [{ id: 'http1', type: 'http', config: { apiKey: 'raw-key-123' } }],
      edges: [],
    };
    const rBad = runPreflightValidation(bad);
    expect(rBad.ok).toBe(false);
    expect(rBad.errors[0]).toMatch(/plaintext secret/);

    const good: WorkflowDefinition = {
      nodes: [{ id: 'http1', type: 'http', config: { apiKey: '{{secrets.MY_API_KEY}}' } }],
      edges: [],
    };
    expect(runPreflightValidation(good).ok).toBe(true);
  });

  it('enforces graph size caps and warns on disconnected nodes', () => {
    const def: WorkflowDefinition = {
      nodes: [{ id: 'a', type: 'noop' }, { id: 'b', type: 'noop' }],
      edges: [],
    };
    const r = runPreflightValidation(def, { maxNodes: 1 });
    expect(r.ok).toBe(false);
    expect(r.warnings).toHaveLength(2);
  });
});
