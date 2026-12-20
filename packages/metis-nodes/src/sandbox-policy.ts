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
 * Sandbox policy enforcement for author-supplied code steps. Complements the
 * isolated-vm V8 boundary with source size limits, timeout clamping, and
 * pre-flight inspection for forbidden or non-deterministic constructs.
 */
export const MAX_CODE_BYTES = 64 * 1024;
export const SANDBOX_MIN_TIMEOUT_MS = 100;
export const SANDBOX_MAX_TIMEOUT_MS = 30_000;

const BLOCKED_PATTERNS: Array<{ re: RegExp; reason: string }> = [
  { re: /\bprocess\.(?:env|exit|binding|mainModule)\b/, reason: 'access to Node process globals is forbidden' },
  { re: /\bchild_process\b/, reason: 'child_process execution is forbidden' },
  { re: /\brequire\s*\(\s*['"](?:fs|net|http|https|dns|tls|dgram|os)['"]\s*\)/, reason: 'direct Node I/O module import is forbidden' },
  { re: /\bDate\.now\s*\(/, reason: 'Date.now is non-deterministic in Temporal workflows' },
  { re: /\bMath\.random\s*\(/, reason: 'Math.random is non-deterministic in Temporal workflows' },
];

export interface SandboxAuditResult {
  allowed: boolean;
  violations: string[];
  clampedTimeoutMs: number;
}

export function clampSandboxTimeoutMs(rawMs?: number): number {
  if (rawMs === undefined || !Number.isFinite(rawMs)) return 5_000;
  return Math.max(SANDBOX_MIN_TIMEOUT_MS, Math.min(SANDBOX_MAX_TIMEOUT_MS, Math.floor(rawMs)));
}

export function auditSandboxCode(source: string, requestedTimeoutMs?: number): SandboxAuditResult {
  const violations: string[] = [];
  const bytes = Buffer.byteLength(source, 'utf8');
  if (bytes > MAX_CODE_BYTES) {
    violations.push(`code exceeds max allowed size (${bytes} > ${MAX_CODE_BYTES} bytes)`);
  }
  for (const rule of BLOCKED_PATTERNS) {
    if (rule.re.test(source)) {
      violations.push(rule.reason);
    }
  }
  return {
    allowed: violations.length === 0,
    violations,
    clampedTimeoutMs: clampSandboxTimeoutMs(requestedTimeoutMs),
  };
}
