# Sora

Sora is a multi-tenant AI voice customer service platform. Businesses can configure phone agents to answer customer questions, capture leads, handle booking requests, and route calls to a human when needed.

> **Status:** Early development. The current repository is a foundation, not a production-ready service.

## Repository structure

- `apps/web` — Next.js dashboard
- `apps/api` — Fastify API, configuration, database connection, and application services
- `packages/shared` — shared types and contracts

## Stack

- TypeScript and pnpm workspaces
- Next.js, React, and Tailwind CSS
- Fastify 5
- MongoDB and Mongoose 8
- Twilio Conversation Relay (integration to come)

## Requirements

- Node.js 22+
- pnpm 10+
- MongoDB 7+ (local instance or MongoDB Atlas)

## Local development

Install dependencies and create your local environment file:

```bash
pnpm install
cp .env.example .env
```

Set `MONGODB_URI` in `.env`. The API intentionally exits with a clear configuration error if it is missing or the database cannot be reached.

Start both applications:

```bash
pnpm dev
```

- Web dashboard: http://localhost:3000
- API: http://localhost:4000
- Liveness: http://localhost:4000/health/live
- Readiness: http://localhost:4000/health/ready

The readiness endpoint returns `503` until MongoDB is connected.

## Verification

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

The MongoDB persistence integration test is skipped by default. To run it against a disposable test database, set `MONGODB_TEST_URI`:

```bash
MONGODB_TEST_URI=mongodb://127.0.0.1:27017/sora_test pnpm --filter @sora/api test
```

The integration test creates a uniquely named workspace, reads it back, and deletes it. Use a dedicated test database; do not point it at production data.

## Useful commands

| Command | Purpose |
| --- | --- |
| `pnpm dev` | Run web and API |
| `pnpm dev:web` | Run the web app |
| `pnpm dev:api` | Run the API |
| `pnpm lint` | Check formatting and lint conventions |
| `pnpm typecheck` | Typecheck workspaces |
| `pnpm test` | Run tests |
| `pnpm build` | Build applications |
| `pnpm format` | Format files |

## License

Sora is licensed under the MIT License. See [LICENSE](./LICENSE).
