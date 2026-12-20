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
  isCredentialRotationDue,
  isValidSecretReference,
  stripSecretFields,
} from '../credential-policy.js';

describe('credential-policy', () => {
  it('validates {{secrets.*}} syntax and strips secret fields from metadata', () => {
    expect(isValidSecretReference('{{secrets.STRIPE_KEY}}')).toBe(true);
    expect(isValidSecretReference('raw-secret')).toBe(false);
    expect(
      stripSecretFields({ host: 'db.local', password: 'pw' }, new Set(['password'])),
    ).toEqual({ host: 'db.local' });
  });

  it('flags stale or unparseable credential rotation timestamps', () => {
    const old = Date.parse('2026-01-01T00:00:00.000Z');
    expect(isCredentialRotationDue({ id: 'c1', provider: 'pg', rotatedAt: '2026-01-01T00:00:00.000Z', maxAgeDays: 90 }, old + 100 * 86_400_000)).toBe(true);
    expect(isCredentialRotationDue({ id: 'c1', provider: 'pg', rotatedAt: '2026-01-01T00:00:00.000Z', maxAgeDays: 90 }, old + 10 * 86_400_000)).toBe(false);
    expect(isCredentialRotationDue({ id: 'c1', provider: 'pg', rotatedAt: 'not-a-date' })).toBe(true);
  });
});
