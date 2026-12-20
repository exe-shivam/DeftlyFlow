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
import { issueApprovalToken, verifyApprovalToken } from '../approval-links.js';

describe('approval-links', () => {
  const secret = 'deftlyflow-test-signing-secret-012345';

  it('verifies valid tokens and rejects tampering, expiry, and replay', () => {
    const used = new Set<string>();
    const { token, claims } = issueApprovalToken(
      secret,
      { executionId: 'exec-1', nodeId: 'approve-1', approverEmail: 'Lead@Deftly.Dev', ttlMs: 5000 },
      1000,
    );

    const verified = verifyApprovalToken(secret, token, used, 2000);
    expect(verified).not.toBeNull();
    expect(verified?.approverEmail).toBe('lead@deftly.dev');

    expect(verifyApprovalToken(secret, `${token}x`, used, 2000)).toBeNull();
    expect(verifyApprovalToken(secret, token, used, 7000)).toBeNull();

    used.add(claims.tokenId);
    expect(verifyApprovalToken(secret, token, used, 2000)).toBeNull();
  });
});
