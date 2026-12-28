# Sora

Sora is a multi-tenant AI voice customer service platform. Businesses can configure phone agents to answer customer questions, capture leads, handle booking requests, and route calls to a human when needed.

## Status

Early development. The repository is being established; product capabilities are not yet production-ready.

## Planned architecture

- `apps/web` — Next.js dashboard
- `apps/api` — Fastify API and application services
- `packages/config` — shared TypeScript and tooling configuration
- `packages/shared` — shared schemas and types

## Stack

- TypeScript
- pnpm workspaces
- Next.js and Tailwind CSS
- Fastify
- MongoDB and Mongoose
- Twilio Conversation Relay

## Development

Requirements: Node.js 22 or newer and pnpm 10 or newer.

```bash
pnpm install
pnpm dev
```

Copy `.env.example` to `.env` and configure the required values before starting the API.

## License

This project is currently unlicensed. A license will be added before public hackathon submission.