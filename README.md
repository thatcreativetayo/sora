# Sora

Sora is a multi-tenant AI voice customer service platform. Businesses can configure phone agents to answer customer questions, capture leads, handle booking requests, and route calls to a human when needed.

> **Status:** Early development. The current repository is a foundation, not a production-ready service.

## Repository structure

- `apps/web` — Next.js dashboard
- `apps/api` — Fastify API and application services
- `packages/shared` — shared types and contracts

## Stack

- TypeScript and pnpm workspaces
- Next.js, React, and Tailwind CSS
- Fastify
- MongoDB and Mongoose
- Twilio Conversation Relay (integration to come)

## Requirements

- Node.js 22+
- pnpm 10+

## Local development

```bash
pnpm install
cp .env.example .env
```

Set `MONGODB_URI` in `.env`, then start the applications:

```bash
pnpm dev
```

The web app runs on port 3000 and the API on port 4000.

## Useful commands

| Command | Purpose |
| --- | --- |
| `pnpm dev` | Run web and API |
| `pnpm dev:web` | Run the web app |
| `pnpm dev:api` | Run the API |
| `pnpm typecheck` | Typecheck workspaces |
| `pnpm test` | Run tests |
| `pnpm build` | Build applications |
| `pnpm format` | Format files |

## License

A license has not been selected yet. Do not treat this repository as open-source licensed until one is added.
