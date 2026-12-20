# Security Baseline - `mindlynx-ai/metis`

Audited against commit `6a093265651c8d9cf8d509a7614eceb4586610e9` on **2026-12-20**.

## 1. Existing Controls (To Preserve)

1. **Default Admin Secret Refusal:** `assertServableSecret` refuses to serve on the published default secret (`metis`) unless `METIS_INSECURE_DEMO=true` is explicitly set.
2. **Credential Vault:** AES-256-GCM encrypted vault (`.metis/credentials.enc`) with fresh IV per write, atomic rename, `0600` key file (plus best-effort `icacls` on Windows). Secret-flagged fields are write-only through the API; `{{secrets.*}}` resolves only at activity dispatch time.
3. **JS/TS Code Sandbox (`packages/metis-nodes/src/code-node.ts`):** Fresh `isolated-vm` V8 isolate per invocation, 32 MB heap limit, 5 s default timeout (30 s max), no network/filesystem bridged, `Date.now` and `Math.random` denied for Temporal determinism.
4. **Python Node Off by Default:** Unsandboxed Python runs only if an operator explicitly sets `METIS_PYTHON`.
5. **Outbound SSRF Guard:** Author-supplied outbound URLs checked against private/link-local ranges on DNS resolution and redirect hops.
6. **Webhook Verification:** HMAC-SHA256 raw-body verification, `x-hub-signature-256`, and standard-webhooks with 300 s replay window; constant-time compare; fails closed when secret is missing.
7. **Login Rate Limiting:** `LoginRateLimit` (`10` failures per `15` min per IP+username pair).
8. **Loopback Binding:** Compose publishes ports `3000` and `8233` bound to `127.0.0.1` and keeps Temporal gRPC (`7233`) on an internal bridge network.

## 2. Security Risks & Hardening Targets for DeftlyFlow

- Add reusable sliding-window **HTTP API rate limiting** for workflow/execution/approval mutation routes (not only `/api/auth/login`).
- Add **HMAC-signed, time-limited approval tokens** with constant-time verification and single-use replay protection.
- Add **workspace isolation & RBAC authorization checks** preventing cross-workspace workflow/execution access.
- Add **execution log secret redaction** ensuring bearer tokens, API keys, passwords, and connection strings never leak into logs or timelines.
- Add **security response headers middleware** (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Cross-Origin-Resource-Policy`, `Cache-Control: no-store` on API routes).
- Preserve all upstream `isolated-vm`, `assertServableSecret`, and `SSRF` protections without weakening any default.
