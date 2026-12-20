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
import { diffWorkflowDefinitions } from '../workflow-diff.js';

describe('workflow-diff', () => {
  it('detects added, removed, and modified nodes and edges deterministically', () => {
    const before = {
      nodes: [
        { id: 'n1', type: 'http', config: { url: 'https://a.example' } },
        { id: 'n2', type: 'noop' },
      ],
      edges: [{ source: 'n1', target: 'n2' }],
    };
    const after = {
      nodes: [
        { id: 'n1', type: 'http', config: { url: 'https://b.example' } },
        { id: 'n3', type: 'filter' },
      ],
      edges: [{ source: 'n1', target: 'n3' }],
    };
    const diff = diffWorkflowDefinitions(before, after);
    expect(diff.hasChanges).toBe(true);
    expect(diff.addedNodes).toEqual(['n3']);
    expect(diff.removedNodes).toEqual(['n2']);
    expect(diff.modifiedNodes).toEqual(['n1']);
    expect(diff.addedEdges).toEqual(['n1:->n3:']);
    expect(diff.removedEdges).toEqual(['n1:->n2:']);
  });

  it('reports no changes when object key order differs', () => {
    const a = { nodes: [{ id: 'n1', b: 2, a: 1 }], edges: [] };
    const b = { nodes: [{ a: 1, b: 2, id: 'n1' }], edges: [] };
    expect(diffWorkflowDefinitions(a, b).hasChanges).toBe(false);
  });
});
