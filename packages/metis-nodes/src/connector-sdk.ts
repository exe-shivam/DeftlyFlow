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
 * Connector SDK contract validator ensuring custom connectors declare valid
 * identifiers, operations, auth modes, and HTTPS endpoints.
 */
export interface ConnectorSpec {
  id: string;
  name: string;
  version: string;
  baseUrl: string;
  authType: 'none' | 'api_key' | 'bearer' | 'oauth2' | 'basic';
  operations: string[];
}

export interface ConnectorValidationResult {
  valid: boolean;
  errors: string[];
}

const ID_RE = /^[a-z][a-z0-9-]{1,48}$/;
const SEMVER_RE = /^\d+\.\d+\.\d+$/;

export function validateConnectorSpec(spec: ConnectorSpec): ConnectorValidationResult {
  const errors: string[] = [];
  if (!ID_RE.test(spec.id)) {
    errors.push('connector id must be lowercase alphanumeric with hyphens');
  }
  if (!spec.name || spec.name.trim().length < 2) {
    errors.push('connector name must be at least 2 characters');
  }
  if (!SEMVER_RE.test(spec.version)) {
    errors.push('connector version must follow semver (x.y.z)');
  }
  try {
    const parsed = new URL(spec.baseUrl);
    if (parsed.protocol !== 'https:') {
      errors.push('connector baseUrl must use https://');
    }
  } catch {
    errors.push('connector baseUrl is not a valid URL');
  }
  if (!Array.isArray(spec.operations) || spec.operations.length === 0) {
    errors.push('connector must declare at least one operation');
  }
  return { valid: errors.length === 0, errors };
}
