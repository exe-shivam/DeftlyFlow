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

/**
 * Sliding-window HTTP API rate limiter for DeftlyFlow. Complements
 * LoginRateLimit by protecting workflow, execution, and approval endpoints
 * against bursts and automated scraping.
 */
import type { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';

export interface ApiRateLimitPolicy {
  maxRequests: number;
  windowMs: number;
}

export interface RateLimitDecision {
  allowed: boolean;
  limit: number;
  remaining: number;
  retryAfterSeconds: number;
}

export const DEFAULT_API_RATE_LIMIT: ApiRateLimitPolicy = {
  maxRequests: 180,
  windowMs: 60_000,
};

export class SlidingWindowRateLimiter {
  private readonly buckets = new Map<string, number[]>();

  constructor(private readonly policy: ApiRateLimitPolicy = DEFAULT_API_RATE_LIMIT) {}

  check(key: string, now: number = Date.now()): RateLimitDecision {
    const cutoff = now - this.policy.windowMs;
    const existing = this.buckets.get(key) ?? [];
    const active = existing.filter((ts) => ts >= cutoff);

    if (active.length >= this.policy.maxRequests) {
      const oldest = active[0] ?? now;
      const retryAfterSeconds = Math.max(1, Math.ceil((this.policy.windowMs - (now - oldest)) / 1000));
      this.buckets.set(key, active);
      return { allowed: false, limit: this.policy.maxRequests, remaining: 0, retryAfterSeconds };
    }

    active.push(now);
    this.buckets.set(key, active);
    if (this.buckets.size > 4096) {
      this.sweep(cutoff);
    }
    return {
      allowed: true,
      limit: this.policy.maxRequests,
      remaining: Math.max(0, this.policy.maxRequests - active.length),
      retryAfterSeconds: 0,
    };
  }

  private sweep(cutoff: number): void {
    for (const [k, list] of this.buckets.entries()) {
      const kept = list.filter((ts) => ts >= cutoff);
      if (kept.length === 0) this.buckets.delete(k);
      else this.buckets.set(k, kept);
    }
  }

  reset(): void {
    this.buckets.clear();
  }
}

export function registerApiRateLimit(
  app: FastifyInstance,
  policy: ApiRateLimitPolicy = DEFAULT_API_RATE_LIMIT,
): SlidingWindowRateLimiter {
  const limiter = new SlidingWindowRateLimiter(policy);
  app.addHook('onRequest', async (request: FastifyRequest, reply: FastifyReply) => {
    if (!request.url.startsWith('/api/')) return;
    if (request.url === '/api/health') return;
    const decision = limiter.check(request.ip || 'unknown');
    reply.header('x-ratelimit-limit', String(decision.limit));
    reply.header('x-ratelimit-remaining', String(decision.remaining));
    if (!decision.allowed) {
      reply.header('retry-after', String(decision.retryAfterSeconds));
      return reply.code(429).send({ error: 'Rate limit exceeded. Please retry later.' });
    }
  });
  return limiter;
}
