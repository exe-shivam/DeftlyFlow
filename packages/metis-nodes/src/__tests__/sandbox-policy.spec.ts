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
import { auditSandboxCode, MAX_CODE_BYTES } from '../sandbox-policy.js';

describe('sandbox-policy', () => {
  it('allows clean deterministic code and clamps timeouts', () => {
    const res = auditSandboxCode('return { id: helpers.uuid(), sum: input.a + input.b };', 999_999);
    expect(res.allowed).toBe(true);
    expect(res.clampedTimeoutMs).toBe(30_000);
  });

  it('flags escape attempts, non-determinism, and oversized payloads', () => {
    const res = auditSandboxCode('const fs = require("fs"); return Date.now() + Math.random();');
    expect(res.allowed).toBe(false);
    expect(res.violations.length).toBeGreaterThanOrEqual(3);

    const huge = auditSandboxCode('a'.repeat(MAX_CODE_BYTES + 1));
    expect(huge.allowed).toBe(false);
    expect(huge.violations[0]).toMatch(/exceeds max allowed size/);
  });
});
