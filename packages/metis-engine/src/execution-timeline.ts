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
 * Transforms raw execution log rows into an ordered operator timeline with
 * per-step attempt counts, duration hints, and terminal status.
 */
export interface RawTimelineEvent {
  nodeId: string;
  nodeType?: string;
  status: string;
  sequence: number;
  timestamp: string;
  activityAttempt?: number;
  message?: string;
}

export interface TimelineEntry {
  nodeId: string;
  nodeType: string;
  status: string;
  attempts: number;
  startedAt: string;
  finishedAt: string;
  durationMs: number;
  lastMessage?: string;
}

export function buildExecutionTimeline(events: RawTimelineEvent[]): TimelineEntry[] {
  const sorted = [...events].sort((a, b) => a.sequence - b.sequence);
  const grouped = new Map<string, TimelineEntry>();

  for (const ev of sorted) {
    const attempt = Math.max(1, ev.activityAttempt ?? 1);
    const existing = grouped.get(ev.nodeId);
    if (!existing) {
      grouped.set(ev.nodeId, {
        nodeId: ev.nodeId,
        nodeType: ev.nodeType ?? 'unknown',
        status: ev.status,
        attempts: attempt,
        startedAt: ev.timestamp,
        finishedAt: ev.timestamp,
        durationMs: 0,
        ...(ev.message ? { lastMessage: ev.message } : {}),
      });
    } else {
      existing.status = ev.status;
      existing.attempts = Math.max(existing.attempts, attempt);
      existing.finishedAt = ev.timestamp;
      const start = Date.parse(existing.startedAt);
      const end = Date.parse(existing.finishedAt);
      if (Number.isFinite(start) && Number.isFinite(end) && end >= start) {
        existing.durationMs = end - start;
      }
      if (ev.message) existing.lastMessage = ev.message;
    }
  }

  return [...grouped.values()];
}
