# Sora architecture

## Architecture style

Sora starts as a modular monolith. The web application and API are separate deployable apps, while API capabilities stay in one process until operational evidence justifies extraction.

## Workspace boundaries

- `apps/web` — Next.js App Router UI. It calls the API and owns presentation, browser interactions, and client-side state.
- `apps/api` — Fastify HTTP boundary, configuration, request validation, application services, persistence, and external-provider adapters.
- `packages/shared` — provider-independent TypeScript contracts shared by the web and API. Do not put database models or server secrets here.

## API module boundaries

- `config/` — validated process configuration. Never read environment variables ad hoc in route handlers.
- `routes/` — HTTP routes, status codes, request/response mapping. Keep business logic out of route handlers.
- `lib/` — reusable HTTP-independent primitives such as errors and Zod parsing.
- `models/` — Mongoose schemas, model exports, and declared indexes.
- `plugins/` — infrastructure lifecycle such as MongoDB connections.
- `services/` — business use cases; add a service when a feature needs orchestration or reusable business logic.
- `providers/` — external integrations such as Twilio and AI vendors. Keep provider-specific SDKs behind adapters.
- `test/` — unit, HTTP, and opt-in integration tests.

## Request validation

Validate untrusted input at the API boundary with Zod. Use `parseWithSchema(schema, input)` before passing values to services. Invalid input raises an `AppError` with HTTP 400 and code `VALIDATION_ERROR`. Do not trust client-side validation.

## Error response contract

All API errors use this shape:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "A human-readable explanation."
  }
}
```

Use stable machine-readable codes. Production responses hide unexpected server error details; full errors are written to structured server logs.

## Configuration and secrets

- Load process configuration once through `config/env.ts`.
- Keep secrets in local `.env` files or the deployment platform's secret manager.
- Commit only `.env.example`; never log credentials or paste them into source control.
- `MONGODB_URI` is required to start the API. Startup exits with a clear error when it is missing or MongoDB cannot be reached.
- `WEB_ORIGIN`, `HOST`, `PORT`, and `NODE_ENV` are parsed and validated at startup.

## Logging

Fastify's structured logger is the API logger. Use request-scoped `request.log` for request context and the app logger for process lifecycle events. Never log authorization headers, cookies, API keys, or raw sensitive customer content.

## MongoDB and indexes

Mongoose schemas declare indexes next to the model definition. Automatic index creation is disabled at runtime. The database plugin explicitly creates declared indexes after connecting. This is additive and avoids using destructive `syncIndexes()` during application startup.

Use a dedicated disposable database for integration tests. The MongoDB persistence test is opt-in through `MONGODB_TEST_URI`.

## Health checks

- `GET /health/live` reports whether the API process is alive.
- `GET /health/ready` reports whether the API can serve database-dependent traffic. It returns HTTP 503 while MongoDB is disconnected.

## Delivery

CI installs from the committed pnpm lockfile, runs lint, typecheck, tests, and production builds. Production deployment provider is intentionally not selected yet; deployment must supply the same validated environment and expose the readiness endpoint to its health checker.
