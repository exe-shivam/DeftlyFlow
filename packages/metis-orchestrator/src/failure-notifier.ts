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
 * SSRF-safe failure notification URL validator and payload builder for
 * DeftlyFlow workflow failure alerts.
 */
import { isIP } from 'node:net';

export interface FailureAlertPayload {
  event: 'workflow.execution.failed';
  workflowId: string;
  executionId: string;
  errorCategory: string;
  message: string;
  occurredAt: string;
}

const FORBIDDEN_HOSTNAMES = new Set(['localhost', 'metadata.google.internal', 'metadata']);

function isPrivateIpv4(ip: string): boolean {
  const parts = ip.split('.').map(Number);
  if (parts.length !== 4 || parts.some((n) => Number.isNaN(n))) return true;
  const [a, b] = parts as [number, number, number, number];
  return (
    a === 0 ||
    a === 10 ||
    a === 127 ||
    (a === 100 && b >= 64 && b <= 127) ||
    (a === 169 && b === 254) ||
    (a === 172 && b >= 16 && b <= 31) ||
    (a === 192 && b === 168)
  );
}

export function isSafeNotificationUrl(rawUrl: string): boolean {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    return false;
  }
  if (parsed.protocol !== 'https:') return false;
  if (parsed.username || parsed.password) return false;
  const host = parsed.hostname.replace(/^\[|\]$/g, '').toLowerCase();
  if (!host || FORBIDDEN_HOSTNAMES.has(host)) return false;
  const ipVer = isIP(host);
  if (ipVer === 4 && isPrivateIpv4(host)) return false;
  if (ipVer === 6 && (host === '::1' || host.startsWith('fc') || host.startsWith('fd') || host.startsWith('fe80'))) {
    return false;
  }
  return true;
}

export function buildFailureAlertPayload(params: Omit<FailureAlertPayload, 'event' | 'occurredAt'>, now = new Date()): FailureAlertPayload {
  return {
    event: 'workflow.execution.failed',
    workflowId: params.workflowId,
    executionId: params.executionId,
    errorCategory: params.errorCategory,
    message: params.message.slice(0, 500),
    occurredAt: now.toISOString(),
  };
}
