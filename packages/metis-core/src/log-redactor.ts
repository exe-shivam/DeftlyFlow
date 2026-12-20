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
 * Recursive secret redaction for execution logs, audit records, and error
 * payloads so credentials never leave the dispatch boundary.
 */
const REDACTED = '[REDACTED]';

const SENSITIVE_KEYS = new Set([
  'password', 'passwd', 'secret', 'token', 'apikey', 'api_key', 'api-key',
  'authorization', 'cookie', 'privatekey', 'private_key', 'private-key',
  'credential', 'accesskey', 'access_key', 'access-key', 'connectionstring',
  'connection_string', 'connection-string',
]);

function isSensitiveKey(key: string): boolean {
  const lower = key.toLowerCase();
  if (SENSITIVE_KEYS.has(lower)) return true;
  return lower.split(/[_-]/).some((part) => part === 'password' || part === 'secret' || part === 'token');
}

const INLINE_BEARER_RE = /\b(Bearer\s+)[a-z0-9._~+/=-]{8,}/gi;
const INLINE_URL_CREDS_RE = /(https?:\/\/[^:\s/]+:)([^@\s]+)(@)/gi;

export function redactString(input: string): string {
  return input
    .replace(INLINE_BEARER_RE, `$1${REDACTED}`)
    .replace(INLINE_URL_CREDS_RE, `$1${REDACTED}$3`);
}

export function redactSecrets<T>(value: T, depth = 0): T {
  if (depth > 12 || value === null || value === undefined) return value;
  if (typeof value === 'string') return redactString(value) as unknown as T;
  if (Array.isArray(value)) {
    return value.map((item) => redactSecrets(item, depth + 1)) as unknown as T;
  }
  if (typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (isSensitiveKey(k)) {
        out[k] = REDACTED;
      } else {
        out[k] = redactSecrets(v, depth + 1);
      }
    }
    return out as T;
  }
  return value;
}
