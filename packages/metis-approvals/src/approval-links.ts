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
 * Time-limited, HMAC-SHA256 signed approval link tokens with single-use
 * replay protection for human-in-the-loop workflow sign-off.
 */
import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';

export interface ApprovalLinkClaims {
  tokenId: string;
  executionId: string;
  nodeId: string;
  approverEmail: string;
  exp: number;
}

export function issueApprovalToken(
  secret: string,
  params: { executionId: string; nodeId: string; approverEmail: string; ttlMs?: number },
  now = Date.now(),
): { token: string; claims: ApprovalLinkClaims } {
  if (!secret || secret.length < 16) {
    throw new Error('Approval signing secret must be at least 16 characters');
  }
  const claims: ApprovalLinkClaims = {
    tokenId: randomBytes(12).toString('hex'),
    executionId: params.executionId,
    nodeId: params.nodeId,
    approverEmail: params.approverEmail.trim().toLowerCase(),
    exp: now + (params.ttlMs ?? 86_400_000),
  };
  const body = Buffer.from(JSON.stringify(claims), 'utf8').toString('base64url');
  const sig = createHmac('sha256', secret).update(body).digest('base64url');
  return { token: `${body}.${sig}`, claims };
}

export function verifyApprovalToken(
  secret: string,
  token: string,
  usedTokenIds?: Set<string>,
  now = Date.now(),
): ApprovalLinkClaims | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [body, sig] = parts;
  if (!body || !sig) return null;

  const expected = createHmac('sha256', secret).update(body).digest('base64url');
  const a = Buffer.from(sig, 'utf8');
  const b = Buffer.from(expected, 'utf8');
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;

  let claims: ApprovalLinkClaims;
  try {
    claims = JSON.parse(Buffer.from(body, 'base64url').toString('utf8')) as ApprovalLinkClaims;
  } catch {
    return null;
  }
  if (!claims.tokenId || !claims.executionId || !claims.nodeId || typeof claims.exp !== 'number') {
    return null;
  }
  if (claims.exp < now) return null;
  if (usedTokenIds?.has(claims.tokenId)) return null;
  return claims;
}
