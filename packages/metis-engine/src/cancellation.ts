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
 * Cooperative cancellation state tracker matching Temporal's
 * helixCancelSignal semantics so in-flight workflows can drain cleanly.
 */
export interface CancellationState {
  requested: boolean;
  reason?: string;
  requestedBy?: string;
  requestedAt?: string;
}

export class CancellationController {
  private state: CancellationState = { requested: false };

  requestCancel(reason = 'cancelled by operator', requestedBy = 'system', now = new Date()): CancellationState {
    if (!this.state.requested) {
      this.state = {
        requested: true,
        reason,
        requestedBy,
        requestedAt: now.toISOString(),
      };
    }
    return this.snapshot();
  }

  isCancelled(): boolean {
    return this.state.requested;
  }

  snapshot(): CancellationState {
    return { ...this.state };
  }

  throwIfCancelled(): void {
    if (this.state.requested) {
      throw new Error(`Execution cancelled: ${this.state.reason ?? 'no reason provided'}`);
    }
  }
}
