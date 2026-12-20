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
import { buildFailureAlertPayload, isSafeNotificationUrl } from '../failure-notifier.js';

describe('failure-notifier', () => {
  it('blocks private, loopback, metadata, and non-HTTPS notification URLs', () => {
    expect(isSafeNotificationUrl('https://hooks.deftly.dev/alerts')).toBe(true);
    expect(isSafeNotificationUrl('http://hooks.deftly.dev/alerts')).toBe(false);
    expect(isSafeNotificationUrl('https://127.0.0.1/hook')).toBe(false);
    expect(isSafeNotificationUrl('https://169.254.169.254/latest/meta-data/')).toBe(false);
    expect(isSafeNotificationUrl('https://10.0.0.5/hook')).toBe(false);
    expect(isSafeNotificationUrl('https://[::1]/hook')).toBe(false);
    expect(isSafeNotificationUrl('https://user:pass@hooks.deftly.dev/hook')).toBe(false);
  });

  it('builds bounded failure alert payloads', () => {
    const alert = buildFailureAlertPayload({
      workflowId: 'wf-1',
      executionId: 'ex-1',
      errorCategory: 'timeout',
      message: 'x'.repeat(1000),
    });
    expect(alert.event).toBe('workflow.execution.failed');
    expect(alert.message).toHaveLength(500);
  });
});
