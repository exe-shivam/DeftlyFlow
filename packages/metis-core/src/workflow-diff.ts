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
 * Structural diff between two workflow definition versions for change review
 * and rollback verification.
 */
export interface DiffNode {
  id: string;
  type?: string;
  [key: string]: unknown;
}

export interface DiffEdge {
  source: string;
  target: string;
  sourceHandle?: string | null;
  targetHandle?: string | null;
  [key: string]: unknown;
}

export interface DiffableWorkflow {
  nodes: DiffNode[];
  edges: DiffEdge[];
}

export interface WorkflowDiffResult {
  addedNodes: string[];
  removedNodes: string[];
  modifiedNodes: string[];
  addedEdges: string[];
  removedEdges: string[];
  hasChanges: boolean;
}

function stableJson(value: unknown): string {
  if (value === null || typeof value !== 'object') return JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map(stableJson).join(',')}]`;
  const entries = Object.entries(value as Record<string, unknown>)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([k, v]) => `${JSON.stringify(k)}:${stableJson(v)}`);
  return `{${entries.join(',')}}`;
}

function edgeKey(edge: DiffEdge): string {
  return `${edge.source}:${edge.sourceHandle ?? ''}->${edge.target}:${edge.targetHandle ?? ''}`;
}

export function diffWorkflowDefinitions(
  before: DiffableWorkflow,
  after: DiffableWorkflow,
): WorkflowDiffResult {
  const beforeNodes = new Map(before.nodes.map((n) => [n.id, n]));
  const afterNodes = new Map(after.nodes.map((n) => [n.id, n]));

  const addedNodes: string[] = [];
  const removedNodes: string[] = [];
  const modifiedNodes: string[] = [];

  for (const [id, node] of afterNodes.entries()) {
    const prev = beforeNodes.get(id);
    if (!prev) {
      addedNodes.push(id);
    } else if (stableJson(prev) !== stableJson(node)) {
      modifiedNodes.push(id);
    }
  }
  for (const id of beforeNodes.keys()) {
    if (!afterNodes.has(id)) removedNodes.push(id);
  }

  const beforeEdges = new Set(before.edges.map(edgeKey));
  const afterEdges = new Set(after.edges.map(edgeKey));
  const addedEdges = [...afterEdges].filter((k) => !beforeEdges.has(k)).sort();
  const removedEdges = [...beforeEdges].filter((k) => !afterEdges.has(k)).sort();

  addedNodes.sort();
  removedNodes.sort();
  modifiedNodes.sort();

  return {
    addedNodes,
    removedNodes,
    modifiedNodes,
    addedEdges,
    removedEdges,
    hasChanges:
      addedNodes.length > 0 ||
      removedNodes.length > 0 ||
      modifiedNodes.length > 0 ||
      addedEdges.length > 0 ||
      removedEdges.length > 0,
  };
}
