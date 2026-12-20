# Deployment Guide - DeftlyFlow

## Quickstart (Docker Compose)

From the repository root:

```bash
docker compose -f compose/docker-compose.yml up --build
```

- Editor & API: `http://127.0.0.1:3000`
- Temporal Web UI: `http://127.0.0.1:8233`

Both ports bind to `127.0.0.1` by default, and Temporal gRPC (`7233`) stays on the private Docker bridge network.

## Production Checklist

1. Use `compose/docker-compose.prod.yml` and configure `compose/.env` from `compose/.env.example`.
2. Set a strong `METIS_ADMIN_SECRET` (never use the demo secret or `METIS_INSECURE_DEMO=true` in production).
3. Terminate HTTPS via Caddy, Nginx, or your load balancer in front of port `3000`.
4. Leave `METIS_PYTHON` unset unless workflow authors are fully trusted.
5. Back up both the SQLite data volume (`/data`) and Temporal persistence volume regularly.
6. Upgrade by pulling the latest commit, rebuilding the image, and restarting `docker compose`.
