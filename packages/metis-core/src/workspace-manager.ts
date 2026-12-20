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
 * Business workspace registry with organization scoping, invitations,
 * RBAC enforcement, and cross-workspace isolation.
 */
import { createHash, randomBytes } from 'node:crypto';
import { canAssignRole, hasWorkspacePermission, type WorkspaceAction, type WorkspaceRole } from './rbac-policy.js';

export interface WorkspaceRecord {
  id: string;
  orgId: string;
  name: string;
  slug: string;
  createdAt: string;
}

export interface WorkspaceInvitation {
  id: string;
  workspaceId: string;
  email: string;
  role: Exclude<WorkspaceRole, 'owner'>;
  tokenHash: string;
  expiresAt: number;
  accepted: boolean;
}

const SLUG_RE = /^[a-z0-9](?:[a-z0-9-]{1,46}[a-z0-9])$/;

function hashToken(raw: string): string {
  return createHash('sha256').update(raw).digest('hex');
}

export class WorkspaceManager {
  private readonly workspaces = new Map<string, WorkspaceRecord>();
  private readonly members = new Map<string, Map<string, WorkspaceRole>>();
  private readonly invitations = new Map<string, WorkspaceInvitation>();

  createWorkspace(orgId: string, name: string, slug: string, ownerUserId: string): WorkspaceRecord {
    const cleanSlug = slug.trim().toLowerCase();
    if (!SLUG_RE.test(cleanSlug)) {
      throw new Error('Workspace slug must be 3-48 lowercase alphanumeric characters or hyphens');
    }
    for (const ws of this.workspaces.values()) {
      if (ws.orgId === orgId && ws.slug === cleanSlug) {
        throw new Error(`Workspace slug '${cleanSlug}' already exists in org '${orgId}'`);
      }
    }
    const id = `ws_${randomBytes(8).toString('hex')}`;
    const record: WorkspaceRecord = {
      id,
      orgId,
      name: name.trim(),
      slug: cleanSlug,
      createdAt: new Date().toISOString(),
    };
    this.workspaces.set(id, record);
    this.members.set(id, new Map([[ownerUserId, 'owner']]));
    return record;
  }

  roleOf(workspaceId: string, userId: string): WorkspaceRole | undefined {
    return this.members.get(workspaceId)?.get(userId);
  }

  requirePermission(workspaceId: string, userId: string, action: WorkspaceAction): WorkspaceRole {
    const role = this.roleOf(workspaceId, userId);
    if (!role) {
      throw new Error('Access denied: not a member of this workspace');
    }
    if (!hasWorkspacePermission(role, action)) {
      throw new Error(`Access denied: role '${role}' cannot perform '${action}'`);
    }
    return role;
  }

  inviteMember(
    workspaceId: string,
    actorId: string,
    email: string,
    role: Exclude<WorkspaceRole, 'owner'>,
    ttlMs = 7 * 86_400_000,
    now = Date.now(),
  ): { invitationId: string; rawToken: string } {
    this.requirePermission(workspaceId, actorId, 'member:invite');
    const rawToken = randomBytes(24).toString('base64url');
    const invitationId = `inv_${randomBytes(8).toString('hex')}`;
    this.invitations.set(invitationId, {
      id: invitationId,
      workspaceId,
      email: email.trim().toLowerCase(),
      role,
      tokenHash: hashToken(rawToken),
      expiresAt: now + ttlMs,
      accepted: false,
    });
    return { invitationId, rawToken };
  }

  acceptInvitation(rawToken: string, userId: string, userEmail: string, now = Date.now()): WorkspaceRecord {
    const digest = hashToken(rawToken);
    const inv = [...this.invitations.values()].find((i) => i.tokenHash === digest);
    if (!inv || inv.accepted || inv.expiresAt < now) {
      throw new Error('Invitation token is invalid or expired');
    }
    if (inv.email !== userEmail.trim().toLowerCase()) {
      throw new Error('Invitation email does not match authenticated user');
    }
    inv.accepted = true;
    this.members.get(inv.workspaceId)?.set(userId, inv.role);
    return this.workspaces.get(inv.workspaceId)!;
  }

  updateMemberRole(workspaceId: string, actorId: string, targetUserId: string, nextRole: WorkspaceRole): void {
    const actorRole = this.requirePermission(workspaceId, actorId, 'member:role');
    const targetRole = this.roleOf(workspaceId, targetUserId);
    if (!targetRole) throw new Error('Member not found');
    if (!canAssignRole(actorRole, targetRole, nextRole)) {
      throw new Error('Role change is not permitted');
    }
    this.members.get(workspaceId)?.set(targetUserId, nextRole);
  }

  removeMember(workspaceId: string, actorId: string, targetUserId: string): void {
    const actorRole = this.requirePermission(workspaceId, actorId, 'member:remove');
    const targetRole = this.roleOf(workspaceId, targetUserId);
    if (!targetRole) throw new Error('Member not found');
    if (targetRole === 'owner') throw new Error('Workspace owner cannot be removed');
    if (targetRole === 'admin' && actorRole !== 'owner') {
      throw new Error('Only owner may remove an admin');
    }
    this.members.get(workspaceId)?.delete(targetUserId);
  }
}
