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
import { classifyWorkflowError } from '../error-classifier.js';

describe('error-classifier', () => {
  it('classifies transient vs non-retryable errors accurately', () => {
    expect(classifyWorkflowError('Request timed out after 5000ms')).toMatchObject({ category: 'timeout', retryable: true });
    expect(classifyWorkflowError('HTTP 429 Too Many Requests')).toMatchObject({ category: 'rate_limit', retryable: true });
    expect(classifyWorkflowError('401 Unauthorized: invalid credential')).toMatchObject({ category: 'auth', retryable: false });
    expect(classifyWorkflowError('Date.now is not available in the code sandbox')).toMatchObject({ category: 'sandbox', retryable: false });
    expect(classifyWorkflowError('the graph has a cycle')).toMatchObject({ category: 'validation', retryable: false });
  });
});
