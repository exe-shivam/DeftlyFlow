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
import {
  assertWorkspacePermission,
  canAssignRole,
  hasWorkspacePermission,
} from '../rbac-policy.js';

describe('rbac-policy', () => {
  it('enforces hierarchical permissions across roles', () => {
    expect(hasWorkspacePermission('viewer', 'workflow:read')).toBe(true);
    expect(hasWorkspacePermission('viewer', 'workflow:write')).toBe(false);
    expect(hasWorkspacePermission('editor', 'workflow:publish')).toBe(true);
    expect(hasWorkspacePermission('editor', 'workflow:rollback')).toBe(false);
    expect(hasWorkspacePermission('admin', 'audit:read')).toBe(true);
    expect(hasWorkspacePermission('admin', 'member:role')).toBe(false);
    expect(hasWorkspacePermission('owner', 'member:role')).toBe(true);
  });

  it('prevents non-owners from assigning or modifying admin/owner roles', () => {
    expect(canAssignRole('admin', 'editor', 'viewer')).toBe(true);
    expect(canAssignRole('admin', 'editor', 'admin')).toBe(false);
    expect(canAssignRole('admin', 'admin', 'editor')).toBe(false);
    expect(canAssignRole('owner', 'admin', 'editor')).toBe(true);
    expect(canAssignRole('owner', 'owner', 'admin')).toBe(false);
    expect(() => assertWorkspacePermission('viewer', 'credential:manage')).toThrow(/not permitted/);
  });
});
