# Voice engine (`apps/api/src/voice`)

- Create an agent: `POST /v1/workspaces/:id/agents`, then `POST .../agents/:agentId/publish`.
- In Twilio, set the number's voice webhook (POST) to `PUBLIC_URL/v1/voice/<agentId>/incoming`.
- Add tools: `voiceTools.register({ name, description, schema, execute })`, then list the name in the agent's `tools`. Tools must scope queries by `ctx.workspaceId`.
- Add context: push a `ContextProvider` onto `contextProviders`.
- Handoff is recorded on the call (`handoffReason`). No live transfer exists yet.
