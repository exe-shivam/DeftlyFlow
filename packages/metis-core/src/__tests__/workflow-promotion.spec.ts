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
  buildRollbackSnapshot,
  canPromote,
  createImmutableSnapshot,
  promoteSnapshot,
} from '../workflow-promotion.js';

describe('workflow-promotion', () => {
  const v1Def = { nodes: [{ id: 'start', type: 'signal' }], edges: [] };
  const v2Def = { nodes: [{ id: 'start', type: 'signal' }, { id: 'end', type: 'noop' }], edges: [{ source: 'start', target: 'end' }] };

  it('enforces draft -> staging -> production promotion order', () => {
    const draft = createImmutableSnapshot(1, 'draft', v1Def, 'alice');
    expect(canPromote('draft', 'production')).toBe(false);
    expect(() => promoteSnapshot(draft, 'production', 'alice', 2)).toThrow(/Invalid promotion/);

    const staging = promoteSnapshot(draft, 'staging', 'alice', 2);
    expect(staging.environment).toBe('staging');
    expect(staging.digest).toBe(draft.digest);

    const prod = promoteSnapshot(staging, 'production', 'bob', 3);
    expect(prod.environment).toBe('production');
    expect(prod.version).toBe(3);
  });

  it('builds rollback snapshot preserving historical digest', () => {
    const s1 = createImmutableSnapshot(1, 'production', v1Def, 'alice');
    const s2 = createImmutableSnapshot(2, 'production', v2Def, 'alice');
    const rollback = buildRollbackSnapshot([s1, s2], 1, 'admin', 3);
    expect(rollback.version).toBe(3);
    expect(rollback.digest).toBe(s1.digest);
    expect(() => buildRollbackSnapshot([s1, s2], 99, 'admin', 4)).toThrow(/not found/);
  });
});
