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
 * Pre-execution safety validation supplementing structural DAG checks:
 * detects oversized graphs, plaintext secret assignments inside workflow
 * definitions, and disconnected nodes.
 */
import type { WorkflowDefinition } from './types.js';

export interface PreflightOptions {
  maxNodes?: number;
  maxEdges?: number;
}

export interface PreflightReport {
  ok: boolean;
  warnings: string[];
  errors: string[];
}

const PLAINTEXT_SECRET_KEY_RE = /^(?:password|secret|api_?key|access_?token|private_?key)$/i;

function scanForPlaintextSecrets(obj: unknown, path: string, errors: string[]): void {
  if (obj === null || typeof obj !== 'object') return;
  if (Array.isArray(obj)) {
    obj.forEach((item, i) => scanForPlaintextSecrets(item, `${path}[${i}]`, errors));
    return;
  }
  for (const [k, v] of Object.entries(obj as Record<string, unknown>)) {
    if (PLAINTEXT_SECRET_KEY_RE.test(k) && typeof v === 'string' && v.trim().length > 0) {
      if (!v.includes('{{secrets.')) {
        errors.push(`plaintext secret detected at ${path}.${k}; use {{secrets.*}} reference instead`);
      }
    } else {
      scanForPlaintextSecrets(v, `${path}.${k}`, errors);
    }
  }
}

export function runPreflightValidation(
  definition: WorkflowDefinition,
  options: PreflightOptions = {},
): PreflightReport {
  const maxNodes = options.maxNodes ?? 200;
  const maxEdges = options.maxEdges ?? 500;
  const errors: string[] = [];
  const warnings: string[] = [];

  if (definition.nodes.length > maxNodes) {
    errors.push(`workflow exceeds maximum node count (${definition.nodes.length} > ${maxNodes})`);
  }
  if (definition.edges.length > maxEdges) {
    errors.push(`workflow exceeds maximum edge count (${definition.edges.length} > ${maxEdges})`);
  }

  for (const node of definition.nodes) {
    scanForPlaintextSecrets(node.config ?? {}, `node.${node.id}.config`, errors);
  }

  if (definition.nodes.length > 1) {
    const connected = new Set<string>();
    for (const e of definition.edges) {
      connected.add(e.source);
      connected.add(e.target);
    }
    for (const n of definition.nodes) {
      if (!connected.has(n.id)) {
        warnings.push(`node "${n.id}" is disconnected from the workflow graph`);
      }
    }
  }

  return { ok: errors.length === 0, warnings, errors };
}
