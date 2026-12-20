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
import { WorkspaceManager } from '../workspace-manager.js';

describe('workspace-manager', () => {
  it('isolates workspaces, binds invitations to email, and enforces RBAC', () => {
    const mgr = new WorkspaceManager();
    const ws1 = mgr.createWorkspace('org-1', 'Alpha', 'alpha-team', 'u-owner');
    const ws2 = mgr.createWorkspace('org-1', 'Beta', 'beta-team', 'u-other');

    expect(() => mgr.requirePermission(ws2.id, 'u-owner', 'workflow:read')).toThrow(/Access denied/);

    const { rawToken } = mgr.inviteMember(ws1.id, 'u-owner', 'dev@deftly.dev', 'editor');
    expect(() => mgr.acceptInvitation(rawToken, 'u-evil', 'evil@deftly.dev')).toThrow(/does not match/);

    const joined = mgr.acceptInvitation(rawToken, 'u-dev', 'dev@deftly.dev');
    expect(joined.id).toBe(ws1.id);
    expect(mgr.requirePermission(ws1.id, 'u-dev', 'workflow:publish')).toBe('editor');
    expect(() => mgr.requirePermission(ws1.id, 'u-dev', 'audit:read')).toThrow(/Access denied/);
    expect(() => mgr.acceptInvitation(rawToken, 'u-dev', 'dev@deftly.dev')).toThrow(/invalid or expired/);

    mgr.removeMember(ws1.id, 'u-owner', 'u-dev');
    expect(mgr.roleOf(ws1.id, 'u-dev')).toBeUndefined();
  });
});
