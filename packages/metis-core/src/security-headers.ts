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
 * Security response headers and validated X-Request-ID propagation for
 * DeftlyFlow's Fastify control plane.
 */
import { randomBytes } from 'node:crypto';
import type { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';

const REQUEST_ID_RE = /^[A-Za-z0-9._-]{1,64}$/;

export function resolveRequestId(incoming: unknown): string {
  if (typeof incoming === 'string' && REQUEST_ID_RE.test(incoming)) {
    return incoming;
  }
  return `req_${randomBytes(8).toString('hex')}`;
}

export function applySecurityHeaders(reply: FastifyReply, path: string): void {
  if (!reply.hasHeader('x-content-type-options')) {
    reply.header('x-content-type-options', 'nosniff');
  }
  if (!reply.hasHeader('x-frame-options')) {
    reply.header('x-frame-options', 'DENY');
  }
  if (!reply.hasHeader('referrer-policy')) {
    reply.header('referrer-policy', 'same-origin');
  }
  if (!reply.hasHeader('cross-origin-resource-policy')) {
    reply.header('cross-origin-resource-policy', 'same-origin');
  }
  if (!reply.hasHeader('permissions-policy')) {
    reply.header('permissions-policy', 'camera=(), microphone=(), geolocation=(), payment=(), usb=()');
  }
  if (path.startsWith('/api/') && !reply.hasHeader('cache-control')) {
    reply.header('cache-control', 'no-store');
  }
}

export function registerSecurityHeaders(app: FastifyInstance): void {
  app.addHook('onRequest', async (request: FastifyRequest, reply: FastifyReply) => {
    const requestId = resolveRequestId(request.headers['x-request-id']);
    reply.header('x-request-id', requestId);
    applySecurityHeaders(reply, request.url);
  });
}
