import websocket from '@fastify/websocket';
import type { FastifyInstance, FastifyRequest } from 'fastify';
import mongoose from 'mongoose';
import { z } from 'zod';
import { getCurrentUser } from '../auth/current-user.js';
import { requireWorkspaceAccess } from '../auth/workspace-access.js';
import { env } from '../config/env.js';
import { AppError } from '../lib/errors.js';
import {
  AgentModel,
  CallModel,
  ConversationModel,
  MessageModel,
  ToolExecutionModel,
} from '../models/voice.js';
import { buildContext, recordHandoff } from './context.js';
import { openAiCompatible } from './provider.js';
import { Session, type AgentSnapshot } from './session.js';
import { ToolRegistry } from './tools.js';
import { isTwilio, relayTwiml } from './twilio.js';

/** Other modules register their tools here. */
export const voiceTools = new ToolRegistry()
  .register({
    name: 'get_current_time',
    description: 'Get the current date and time in UTC.',
    schema: z.object({}),
    execute: async () => ({ utc: new Date().toISOString() }),
  })
  .register({
    name: 'request_human_follow_up',
    description: 'Record that the caller needs a person. This does not transfer the call.',
    schema: z.object({ reason: z.string().min(1).max(300) }),
    execute: async ({ reason }, ctx) => {
      await recordHandoff(ctx.conversationId, reason);
      return { recorded: true, transferred: false };
    },
  });

const agentSchema = z.object({
  name: z.string().trim().min(1).max(80),
  instructions: z.string().trim().min(1).max(4000),
  tone: z.string().max(80).default('friendly'),
  greeting: z.string().trim().min(1).max(300),
  language: z.string().max(20).default('en-US'),
  voice: z.string().max(100).optional(),
  fallback: z.string().max(300).default('Sorry, I cannot help with that right now.'),
  tools: z.array(z.string()).max(20).default([]),
});
const end = async (callSid: string, status: string, durationSeconds?: number) => {
  const call = await CallModel.findOneAndUpdate(
    { twilioCallSid: callSid },
    { status, endedAt: new Date(), ...(durationSeconds !== undefined ? { durationSeconds } : {}) },
  );
  if (call)
    await ConversationModel.updateOne(
      { _id: call.conversationId },
      { status: 'closed', endedAt: new Date() },
    );
};

export async function voiceRoutes(app: FastifyInstance) {
  await app.register(websocket, { options: { maxPayload: 64 * 1024 } });
  app.addContentTypeParser(
    'application/x-www-form-urlencoded',
    { parseAs: 'string' },
    (_req, body, done) => done(null, Object.fromEntries(new URLSearchParams(body as string))),
  );

  async function owned(request: FastifyRequest) {
    const user = await getCurrentUser(request);
    const { workspaceId, agentId } = request.params as { workspaceId: string; agentId?: string };
    const { membership } = await requireWorkspaceAccess(String(user.id), workspaceId);
    if (membership.role === 'member')
      throw new AppError(403, 'FORBIDDEN', 'You cannot manage agents.');
    return { workspaceId, agentId };
  }

  app.post('/v1/workspaces/:workspaceId/agents', async (request, reply) => {
    const { workspaceId } = await owned(request);
    const agent = await AgentModel.create({ workspaceId, draft: agentSchema.parse(request.body) });
    return reply.code(201).send({ agent: { id: agent.id, draft: agent.draft } });
  });

  app.post('/v1/workspaces/:workspaceId/agents/:agentId/publish', async (request) => {
    const { workspaceId, agentId } = await owned(request);
    const agent =
      mongoose.isValidObjectId(agentId) &&
      (await AgentModel.findOne({ _id: agentId, workspaceId }));
    if (!agent) throw new AppError(404, 'AGENT_NOT_FOUND', 'This agent is unavailable.');
    agent.published = agent.draft;
    agent.version += 1;
    await agent.save();
    return { agent: { id: agent.id, version: agent.version } };
  });

  const publicUrl = env.PUBLIC_URL?.replace(/\/$/, '');
  const verify = (request: FastifyRequest) => {
    if (
      !publicUrl ||
      !isTwilio(
        env.TWILIO_AUTH_TOKEN,
        request.headers['x-twilio-signature'],
        publicUrl + request.url,
        request.body as Record<string, string>,
      )
    )
      throw new AppError(403, 'INVALID_SIGNATURE', 'Request rejected.');
    return request.body as Record<string, string>;
  };

  app.post('/v1/voice/:agentId/incoming', async (request, reply) => {
    const body = verify(request);
    const { agentId } = request.params as { agentId: string };
    const agent = mongoose.isValidObjectId(agentId) && (await AgentModel.findById(agentId));
    if (!agent || !agent.published)
      throw new AppError(404, 'AGENT_NOT_FOUND', 'No published agent.');
    const conversationId = new mongoose.Types.ObjectId();
    const call = await CallModel.findOneAndUpdate(
      { twilioCallSid: body.CallSid },
      {
        $setOnInsert: {
          workspaceId: agent.workspaceId,
          agentId,
          agentVersion: agent.version,
          snapshot: agent.published,
          from: body.From,
          to: body.To,
          conversationId,
        },
      },
      { upsert: true, new: true },
    );
    await ConversationModel.updateOne(
      { _id: call.conversationId },
      {
        $setOnInsert: {
          workspaceId: call.workspaceId,
          agentId: call.agentId,
          callId: call._id,
          customerRef: body.From,
        },
      },
      { upsert: true },
    );
    const s = call.snapshot as AgentSnapshot;
    return reply.type('text/xml').send(
      relayTwiml({
        ...s,
        url: `${publicUrl!.replace(/^http/, 'ws')}/v1/voice/relay`,
        action: `${publicUrl}/v1/voice/ended`,
      }),
    );
  });

  app.post('/v1/voice/ended', async (request, reply) => {
    const body = verify(request);
    const failed = body.SessionStatus === 'failed' || body.CallStatus === 'failed';
    await end(
      body.CallSid!,
      failed ? 'failed' : 'completed',
      body.SessionDuration ? Number(body.SessionDuration) : undefined,
    );
    return reply.type('text/xml').send('<Response/>');
  });

  app.get(
    '/v1/voice/relay',
    {
      websocket: true,
      preValidation: async (request) => {
        const url = publicUrl?.replace(/^http/, 'ws') + request.url;
        if (
          !publicUrl ||
          !isTwilio(env.TWILIO_AUTH_TOKEN, request.headers['x-twilio-signature'], url)
        )
          throw new AppError(403, 'INVALID_SIGNATURE', 'Request rejected.');
      },
    },
    (socket, request) => {
      let session: Session | undefined;
      let callSid = '';
      let partial = '';
      const log = (error: unknown) => request.log.error({ err: error }, 'Voice session error');

      async function setup(m: Record<string, any>) {
        // Atomic claim: a replayed or unknown CallSid gets nothing.
        const call = await CallModel.findOneAndUpdate(
          { twilioCallSid: m.callSid, status: 'ringing' },
          { status: 'in-progress', twilioSessionId: m.sessionId },
        );
        if (!call || !env.AI_API_KEY || !env.AI_MODEL) return socket.close(1011);
        callSid = m.callSid;
        const ids = {
          workspaceId: String(call.workspaceId),
          agentId: String(call.agentId),
          conversationId: String(call.conversationId),
        };
        session = new Session({
          agent: call.snapshot,
          ids,
          context: await buildContext({ ...ids, callerNumber: call.from ?? '' }),
          tools: voiceTools,
          provider: openAiCompatible({
            baseUrl: env.AI_BASE_URL,
            apiKey: env.AI_API_KEY,
            model: env.AI_MODEL,
            maxTokens: env.AI_MAX_TOKENS,
            timeoutMs: env.AI_TIMEOUT_MS,
          }),
          store: {
            message: (role, content, meta) =>
              MessageModel.create({ conversationId: ids.conversationId, role, content, meta }),
            tool: (name, r, durationMs) =>
              ToolExecutionModel.create({
                conversationId: ids.conversationId,
                name,
                input: r.input,
                status: r.status,
                durationMs,
              }),
          },
          send: (message) => socket.readyState === 1 && socket.send(JSON.stringify(message)),
          onError: log,
        });
      }

      // Messages are handled in order so a prompt cannot overtake setup.
      let queue: Promise<unknown> = Promise.resolve();
      socket.on('message', (data) => {
        queue = queue
          .then(async () => {
            const m = JSON.parse(String(data));
            if (m.type === 'setup' && !session) await setup(m);
            else if (m.type === 'prompt') {
              partial += m.voicePrompt ?? '';
              if (!m.last) return;
              void session?.prompt(partial);
              partial = '';
            } else if (m.type === 'interrupt') session?.interrupt(m.utteranceUntilInterrupt ?? '');
            else if (m.type === 'error') log(new Error(m.description));
          })
          .catch(log);
      });
      socket.on('close', () => {
        void queue
          .then(async () => {
            await session?.close();
            if (callSid) await end(callSid, 'completed');
          })
          .catch(log);
      });
    },
  );
}
