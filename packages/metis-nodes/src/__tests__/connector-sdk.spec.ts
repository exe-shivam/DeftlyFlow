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
import { validateConnectorSpec } from '../connector-sdk.js';

describe('connector-sdk', () => {
  it('accepts valid HTTPS connector definitions', () => {
    const res = validateConnectorSpec({
      id: 'stripe-billing',
      name: 'Stripe Billing',
      version: '1.2.0',
      baseUrl: 'https://api.stripe.com/v1',
      authType: 'bearer',
      operations: ['createInvoice', 'getCharge'],
    });
    expect(res.valid).toBe(true);
  });

  it('rejects insecure HTTP endpoints, bad semver, and empty operations', () => {
    const res = validateConnectorSpec({
      id: 'Bad_ID',
      name: 'X',
      version: '1.0',
      baseUrl: 'http://insecure.example',
      authType: 'api_key',
      operations: [],
    });
    expect(res.valid).toBe(false);
    expect(res.errors.length).toBeGreaterThanOrEqual(4);
  });
});
