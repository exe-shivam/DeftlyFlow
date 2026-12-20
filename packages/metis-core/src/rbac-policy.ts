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
 * Role-based access control (RBAC) policy matrix for DeftlyFlow workspaces.
 * Separates authorization rules cleanly from HTTP route handlers.
 */
export type WorkspaceRole = 'owner' | 'admin' | 'editor' | 'viewer';

export type WorkspaceAction =
  | 'workflow:read'
  | 'workflow:write'
  | 'workflow:publish'
  | 'workflow:rollback'
  | 'execution:read'
  | 'execution:start'
  | 'execution:cancel'
  | 'approval:decide'
  | 'credential:manage'
  | 'member:invite'
  | 'member:remove'
  | 'member:role'
  | 'audit:read'
  | 'workspace:settings';

const ROLE_RANK: Record<WorkspaceRole, number> = {
  viewer: 1,
  editor: 2,
  admin: 3,
  owner: 4,
};

const ACTION_MIN_ROLE: Record<WorkspaceAction, WorkspaceRole> = {
  'workflow:read': 'viewer',
  'execution:read': 'viewer',
  'workflow:write': 'editor',
  'workflow:publish': 'editor',
  'execution:start': 'editor',
  'execution:cancel': 'editor',
  'approval:decide': 'editor',
  'workflow:rollback': 'admin',
  'credential:manage': 'admin',
  'member:invite': 'admin',
  'member:remove': 'admin',
  'member:role': 'owner',
  'audit:read': 'admin',
  'workspace:settings': 'admin',
};

export function hasWorkspacePermission(role: WorkspaceRole, action: WorkspaceAction): boolean {
  const required = ACTION_MIN_ROLE[action];
  return ROLE_RANK[role] >= ROLE_RANK[required];
}

export function canAssignRole(actorRole: WorkspaceRole, targetCurrent: WorkspaceRole, nextRole: WorkspaceRole): boolean {
  if (targetCurrent === 'owner') return false;
  if (nextRole === 'owner') return false;
  if (actorRole === 'owner') return true;
  if (actorRole === 'admin') {
    return targetCurrent !== 'admin' && nextRole !== 'admin';
  }
  return false;
}

export function assertWorkspacePermission(role: WorkspaceRole, action: WorkspaceAction): void {
  if (!hasWorkspacePermission(role, action)) {
    throw new Error(`Role '${role}' is not permitted to perform '${action}'`);
  }
}
