# Agent builder

Agents are workspace-owned and tenant-scoped. Each workspace can create multiple agents.

## Configuration

The draft configuration contains identity and purpose, instructions, greeting, tone, fallback message, voice, language, timezone, weekly business-hour windows, and after-hours behaviour. Store and Hospitality are not separate agent types; the same agent schema works across both business modes.

## Lifecycle and versioning

- New agents start as `draft`.
- Saving configuration updates the editable draft and moves the agent to `draft`.
- Publishing validates the configuration, increments the version, and stores a snapshot in both `publishedVersion` and `versionHistory`.
- Editing a published agent does not mutate its previous published snapshot. It creates a new draft configuration.
- Publishing again creates a new immutable version.
- Unpublishing disables the active published version without deleting its history.

## API

All routes require an authenticated workspace member. Only owners and admins can create, update, publish, or unpublish.

- `GET /v1/workspaces/:workspaceId/agents`
- `POST /v1/workspaces/:workspaceId/agents`
- `GET /v1/workspaces/:workspaceId/agents/:agentId`
- `PATCH /v1/workspaces/:workspaceId/agents/:agentId`
- `POST /v1/workspaces/:workspaceId/agents/:agentId/publish`
- `POST /v1/workspaces/:workspaceId/agents/:agentId/unpublish`
- `GET /v1/workspaces/:workspaceId/agents/:agentId/published`

The published endpoint returns the active snapshot only. It is an authenticated dashboard endpoint for now; the Twilio runtime will consume the same published snapshot through a dedicated server-side resolver when the call runtime is implemented.

## Safety and trust boundaries

Instructions are not tool permissions. The eventual call runtime must independently enforce workspace membership, enabled capabilities, and domain-service permissions. A caller request must not be represented as a confirmed order or reservation unless the relevant business system verifies it.
