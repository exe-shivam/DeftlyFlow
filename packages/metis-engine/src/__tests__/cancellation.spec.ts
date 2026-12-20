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
import { CancellationController } from '../cancellation.js';

describe('cancellation', () => {
  it('captures the first cancellation reason idempotently and throws when checked', () => {
    const ctrl = new CancellationController();
    expect(ctrl.isCancelled()).toBe(false);
    expect(() => ctrl.throwIfCancelled()).not.toThrow();

    ctrl.requestCancel('operator stop', 'alice');
    ctrl.requestCancel('duplicate', 'bob');
    expect(ctrl.isCancelled()).toBe(true);
    expect(ctrl.snapshot().reason).toBe('operator stop');
    expect(ctrl.snapshot().requestedBy).toBe('alice');
    expect(() => ctrl.throwIfCancelled()).toThrow(/operator stop/);
  });
});
