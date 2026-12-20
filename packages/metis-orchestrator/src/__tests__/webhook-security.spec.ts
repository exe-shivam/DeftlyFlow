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
import { signWebhookBody, verifyWebhookSignatureWithReplayGuard } from '../webhook-security.js';

describe('webhook-security', () => {
  it('accepts fresh valid signatures and rejects tampered or replayed payloads', () => {
    const secret = 'whsec_test_123456';
    const body = JSON.stringify({ event: 'execution.failed' });
    const ts = 1_700_000_000;
    const sig = signWebhookBody(secret, ts, body);

    expect(
      verifyWebhookSignatureWithReplayGuard({
        secret,
        timestampSeconds: ts,
        signatureHex: sig,
        rawBody: body,
        nowSeconds: ts + 60,
      }),
    ).toBe(true);

    // Outside 300s replay window
    expect(
      verifyWebhookSignatureWithReplayGuard({
        secret,
        timestampSeconds: ts,
        signatureHex: sig,
        rawBody: body,
        nowSeconds: ts + 301,
      }),
    ).toBe(false);

    // Tampered body
    expect(
      verifyWebhookSignatureWithReplayGuard({
        secret,
        timestampSeconds: ts,
        signatureHex: sig,
        rawBody: '{"event":"tampered"}',
        nowSeconds: ts + 10,
      }),
    ).toBe(false);
  });
});
