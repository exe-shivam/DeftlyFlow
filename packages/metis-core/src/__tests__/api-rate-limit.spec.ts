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
import { SlidingWindowRateLimiter, registerApiRateLimit } from '../api-rate-limit.js';

describe('api-rate-limit', () => {
  it('allows up to maxRequests and resets after the window passes', () => {
    const limiter = new SlidingWindowRateLimiter({ maxRequests: 2, windowMs: 1000 });
    expect(limiter.check('ip1', 0).allowed).toBe(true);
    expect(limiter.check('ip1', 100).remaining).toBe(0);
    const blocked = limiter.check('ip1', 200);
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSeconds).toBeGreaterThanOrEqual(1);
    expect(limiter.check('ip2', 200).allowed).toBe(true);
    expect(limiter.check('ip1', 1500).allowed).toBe(true);
  });

  it('returns 429 with Retry-After header when Fastify hook trips', async () => {
    const app = Fastify();
    registerApiRateLimit(app, { maxRequests: 1, windowMs: 60_000 });
    app.get('/api/workflows', async () => ({ items: [] }));

    expect((await app.inject({ method: 'GET', url: '/api/workflows' })).statusCode).toBe(200);
    const second = await app.inject({ method: 'GET', url: '/api/workflows' });
    expect(second.statusCode).toBe(429);
    expect(Number(second.headers['retry-after'])).toBeGreaterThanOrEqual(1);
  });
});
