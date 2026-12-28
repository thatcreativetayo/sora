# Deployment skeleton

The repository includes a container build for each app and a Compose stack for a single-host pilot.

## Run the complete stack locally

Requires Docker with Compose:

```bash
docker compose up --build
```

- Dashboard: http://localhost:3000
- API liveness: http://localhost:4000/health/live
- API readiness: http://localhost:4000/health/ready

Compose starts MongoDB with a persistent named volume and waits for its health check before starting the API.

## Separate container builds

Build from the repository root so pnpm can see the workspace and lockfile:

```bash
docker build -f Dockerfile.api -t sora-api .
docker build -f Dockerfile.web -t sora-web .
```

## Production requirements

Before exposing this stack publicly:

- Replace the Compose MongoDB service with a managed MongoDB deployment and a private connection string.
- Set `WEB_ORIGIN` to the real dashboard origin.
- Put credentials in the hosting provider's secret manager; never bake them into images.
- Configure HTTPS at the ingress or reverse proxy.
- Route health checks to `/health/ready` for the API.
- Configure backups, resource limits, log retention, and monitoring.
- Review CORS, trusted proxy settings, rate limits, and deployment-specific security before launch.

This is a deployment starting point, not a hardened production topology.
