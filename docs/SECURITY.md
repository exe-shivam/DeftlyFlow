# DeftlyFlow Security Model

See also root `SECURITY.md` for upstream Metis security boundaries preserved by DeftlyFlow.

## Core Security Controls

1. **Refusal of Default Admin Secret:** `assertServableSecret` refuses to start on the published default secret (`metis`) unless `METIS_INSECURE_DEMO=true` is explicitly set for throwaway local stacks.
2. **AES-256-GCM Credential Vault:** Write-only through the API; `{{secrets.*}}` references resolve only at activity dispatch time. `credential-policy.ts` enforces reference syntax and rotation age checks.
3. **V8 Isolate Sandbox + Policy Audit:** JS/TS code steps run in fresh `isolated-vm` isolates (32 MB heap, 5 s default / 30 s max timeout, no network/fs, `Date.now` and `Math.random` denied). `sandbox-policy.ts` enforces a 64 KB source cap and flags forbidden constructs prior to execution. Unsandboxed Python stays off by default (`METIS_PYTHON`).
4. **API Hardening:** `security-headers.ts` sets `X-Request-ID`, `nosniff`, `DENY`, `Referrer-Policy`, `CORP`, `Permissions-Policy`, and `no-store`. `api-rate-limit.ts` adds sliding-window throttling alongside `LoginRateLimit`.
5. **Secret Redaction:** `log-redactor.ts` recursively masks sensitive keys, inline `Bearer` tokens, and URL credentials.
6. **SSRF & Webhook Replay Protection:** Outbound HTTP and `failure-notifier.ts` block non-HTTPS, loopback, RFC1918, link-local, metadata, and IPv6 local targets. `webhook-security.ts` verifies HMAC-SHA256 signatures with a 300 s replay window.
7. **Approval Link Integrity:** `approval-links.ts` signs time-limited approval tokens with HMAC-SHA256, constant-time comparison, and single-use `tokenId` replay tracking.
8. **Workspace Isolation & RBAC:** `workspace-manager.ts` and `rbac-policy.ts` enforce org/workspace membership and strict `owner > admin > editor > viewer` hierarchy.
