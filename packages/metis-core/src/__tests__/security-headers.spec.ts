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
import Fastify from 'fastify';
import { registerSecurityHeaders, resolveRequestId } from '../security-headers.js';

describe('security-headers', () => {
  it('propagates valid X-Request-ID and replaces invalid values', () => {
    expect(resolveRequestId('trace-001_ok')).toBe('trace-001_ok');
    expect(resolveRequestId('bad\r\ninjection')).toMatch(/^req_[0-9a-f]{16}$/);
    expect(resolveRequestId(undefined)).toMatch(/^req_[0-9a-f]{16}$/);
  });

  it('sets defensive HTTP headers and no-store on /api/ routes', async () => {
    const app = Fastify();
    registerSecurityHeaders(app);
    app.get('/api/ping', async () => ({ ok: true }));

    const res = await app.inject({ method: 'GET', url: '/api/ping' });
    expect(res.statusCode).toBe(200);
    expect(res.headers['x-request-id']).toMatch(/^req_[0-9a-f]{16}$/);
    expect(res.headers['x-content-type-options']).toBe('nosniff');
    expect(res.headers['x-frame-options']).toBe('DENY');
    expect(res.headers['referrer-policy']).toBe('same-origin');
    expect(res.headers['cross-origin-resource-policy']).toBe('same-origin');
    expect(res.headers['cache-control']).toBe('no-store');
  });
});
