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
 * Aggregate workflow health, success rate, retry rate, and latency percentiles
 * computed from execution metadata.
 */
export interface ExecutionMetricSample {
  status: string;
  durationMs: number;
  retryCount: number;
}

export interface WorkflowHealthSummary {
  totalRuns: number;
  succeeded: number;
  failed: number;
  cancelled: number;
  successRatePct: number;
  totalRetries: number;
  avgRetriesPerRun: number;
  p50Ms: number;
  p95Ms: number;
  health: 'healthy' | 'degraded' | 'critical' | 'unknown';
}

function percentile(sorted: number[], p: number): number {
  if (sorted.length === 0) return 0;
  const idx = Math.min(sorted.length - 1, Math.max(0, Math.ceil((p / 100) * sorted.length) - 1));
  return sorted[idx]!;
}

export function summarizeWorkflowHealth(samples: ExecutionMetricSample[]): WorkflowHealthSummary {
  const totalRuns = samples.length;
  if (totalRuns === 0) {
    return {
      totalRuns: 0,
      succeeded: 0,
      failed: 0,
      cancelled: 0,
      successRatePct: 0,
      totalRetries: 0,
      avgRetriesPerRun: 0,
      p50Ms: 0,
      p95Ms: 0,
      health: 'unknown',
    };
  }
  const succeeded = samples.filter((s) => s.status === 'completed').length;
  const failed = samples.filter((s) => s.status === 'failed').length;
  const cancelled = samples.filter((s) => s.status === 'cancelled').length;
  const totalRetries = samples.reduce((acc, s) => acc + Math.max(0, s.retryCount), 0);
  const durations = samples.map((s) => Math.max(0, s.durationMs)).sort((a, b) => a - b);
  const successRatePct = Number(((succeeded / totalRuns) * 100).toFixed(1));
  const avgRetriesPerRun = Number((totalRetries / totalRuns).toFixed(2));

  let health: WorkflowHealthSummary['health'] = 'healthy';
  if (successRatePct < 80) health = 'critical';
  else if (successRatePct < 95 || avgRetriesPerRun > 1) health = 'degraded';

  return {
    totalRuns,
    succeeded,
    failed,
    cancelled,
    successRatePct,
    totalRetries,
    avgRetriesPerRun,
    p50Ms: percentile(durations, 50),
    p95Ms: percentile(durations, 95),
    health,
  };
}
