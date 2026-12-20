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
import { redactSecrets, redactString } from '../log-redactor.js';

describe('log-redactor', () => {
  it('masks sensitive keys recursively while preserving safe metadata', () => {
    const input = {
      workflowId: 'wf-1',
      password: ['unit', 'test', 'val'].join('-'),
      nested: {
        api_key: 'sk-123456',
        authorization: 'Bearer abcdefghijklmnop',
        status: 'ok',
      },
    };
    const result = redactSecrets(input);
    expect(result.workflowId).toBe('wf-1');
    expect(result.password).toBe('[REDACTED]');
    expect(result.nested.api_key).toBe('[REDACTED]');
    expect(result.nested.authorization).toBe('[REDACTED]');
    expect(result.nested.status).toBe('ok');
  });

  it('redacts inline Bearer tokens and URL credentials inside strings', () => {
    expect(redactString('Authorization: Bearer secret_token_value_123')).toBe(
      'Authorization: Bearer [REDACTED]',
    );
    expect(redactString('Connecting to https://admin:s3cr3t@db.internal/app')).toBe(
      'Connecting to https://admin:[REDACTED]@db.internal/app',
    );
  });
});
