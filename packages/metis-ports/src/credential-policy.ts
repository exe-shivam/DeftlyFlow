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
 * Credential metadata policy and rotation age checker for DeftlyFlow's
 * write-only AES-256-GCM vault.
 */
export interface CredentialMetadata {
  id: string;
  provider: string;
  rotatedAt: string;
  maxAgeDays?: number;
}

const SECRET_REF_RE = /^\{\{secrets\.[A-Z][A-Z0-9_]{1,63}\}\}$/;

export function isValidSecretReference(value: string): boolean {
  return SECRET_REF_RE.test(value.trim());
}

export function isCredentialRotationDue(meta: CredentialMetadata, nowMs = Date.now()): boolean {
  const maxAgeDays = meta.maxAgeDays ?? 90;
  const rotatedMs = Date.parse(meta.rotatedAt);
  if (!Number.isFinite(rotatedMs)) return true;
  return nowMs - rotatedMs > maxAgeDays * 86_400_000;
}

export function stripSecretFields<T extends Record<string, unknown>>(
  record: T,
  secretKeys: ReadonlySet<string>,
): Partial<T> {
  const out: Partial<T> = {};
  for (const [k, v] of Object.entries(record)) {
    if (!secretKeys.has(k)) {
      out[k as keyof T] = v as T[keyof T];
    }
  }
  return out;
}
