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
 * Classifies workflow execution errors into actionable categories with
 * retryability flags and operator recovery guidance.
 */
export type ErrorCategory =
  | 'timeout'
  | 'network'
  | 'auth'
  | 'validation'
  | 'sandbox'
  | 'rate_limit'
  | 'unknown';

export interface ClassifiedError {
  category: ErrorCategory;
  retryable: boolean;
  recoveryHint: string;
}

export function classifyWorkflowError(message: string): ClassifiedError {
  const lower = message.toLowerCase();
  if (/timeout|timed out|deadline exceeded|etimedout/.test(lower)) {
    return {
      category: 'timeout',
      retryable: true,
      recoveryHint: 'Increase step timeout or inspect upstream service latency.',
    };
  }
  if (/429|rate limit|too many requests/.test(lower)) {
    return {
      category: 'rate_limit',
      retryable: true,
      recoveryHint: 'Increase retry backoff interval or lower concurrency.',
    };
  }
  if (/econnrefused|econnreset|enotfound|fetch failed|502|503|504/.test(lower)) {
    return {
      category: 'network',
      retryable: true,
      recoveryHint: 'Verify target reachability and allow Temporal retry policy to recover.',
    };
  }
  if (/401|403|unauthorized|forbidden|invalid credential|missing secret/.test(lower)) {
    return {
      category: 'auth',
      retryable: false,
      recoveryHint: 'Rotate or update the connector credential in the vault.',
    };
  }
  if (/date\.now is not available|math\.random is not available|isolate|memory limit/.test(lower)) {
    return {
      category: 'sandbox',
      retryable: false,
      recoveryHint: 'Use deterministic helpers (helpers.uuid, helpers.hash) and stay within 32 MB.',
    };
  }
  if (/invalid|schema|missing node|cycle|plaintext secret/.test(lower)) {
    return {
      category: 'validation',
      retryable: false,
      recoveryHint: 'Fix the workflow definition before retrying execution.',
    };
  }
  return {
    category: 'unknown',
    retryable: false,
    recoveryHint: 'Inspect structured step logs and Temporal event history.',
  };
}
