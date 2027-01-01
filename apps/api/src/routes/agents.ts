import mongoose from 'mongoose';
import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { getCurrentUser } from '../auth/current-user.js';
import { requireWorkspaceAccess } from '../auth/workspace-access.js';
import { AppError } from '../lib/errors.js';
import { parseWithSchema } from '../lib/validation.js';
import { AgentModel } from '../models/agent.js';

const windowSchema = z.object({
  day: z.number().int().min(0).max(6),
  start: z.string().regex(/^([01]\\d|2[0-3]):[0-5]\\d$/),
  end: z.string().regex(/^([01]\\d|2[0-3]):[0-5]\\d$/),
}).refine((value) => value.start < value.end, { message: 'End time must be later than start time.' });

const configSchema = z.object({
  name: z.string().trim().min(2).max(80),
  purpose: z.string().trim().min(3).max(500),
  instructions: z.string().trim().min(10).max(12000),
  greeting: z.string().trim().min(2).max(1000),
  tone: z.enum(['professional', 'friendly', 'warm', 'concise', 'upbeat']).default('friendly'),
  fallbackMessage: z.string().trim().min(2).max(1000),
  voice: z.string().trim().min(1).max(80).default('default'),
  language: z.string().trim().min(2).max(35).default('en-US'),
  timezone: z.string().trim().min(1).max(64).default('UTC'),
  businessHours: z.array(windowSchema).max(70).default([]),
  afterHoursBehavior: z.enum(['message', 'handoff', 'voicemail']).default('message'),
  afterHoursMessage: z.string().trim().max(1000).default(''),
});

const workspaceParams = z.object({ workspaceId: z.string().min(1) });
const agentParams = z.object({ workspaceId: z.string().min(1), agentId: z.string().min(1) });

async function authorize(request: Parameters<typeof getCurrentUser>[0], workspaceId: string) {
  const user = await getCurrentUser(request);
  const access = await requireWorkspaceAccess(user.id, workspaceId);
  return { user, ...access };
}

function assertCanManage(role: string): void {
  if (!['owner', 'admin'].includes(role)) {
    throw new AppError(403, 'INSUFFICIENT_ROLE', 'Only workspace admins can manage agents.');
  }
}

function serialize(agent: any) {
  const value = typeof agent.toObject === 'function' ? agent.toObject() : agent;
  return {
    ...value,
    id: String(value._id),
    workspaceId: String(value.workspaceId),
    createdBy: String(value.createdBy),
    updatedBy: String(value.updatedBy),
  };
}

async function findAgent(workspaceId: string, agentId: string) {
  if (!mongoose.isValidObjectId(agentId)) {
    throw new AppError(404, 'AGENT_NOT_FOUND', 'This agent is unavailable.');
  }
  const agent = await AgentModel.findOne({ _id: agentId, workspaceId });
  if (!agent) throw new AppError(404, 'AGENT_NOT_FOUND', 'This agent is unavailable.');
  return agent;
}

export async function agentRoutes(app: FastifyInstance): Promise<void> {
  app.get('/v1/workspaces/:workspaceId/agents', async (request) => {
    const params = parseWithSchema(workspaceParams, request.params);
    await authorize(request, params.workspaceId);
    const agents = await AgentModel.find({ workspaceId: params.workspaceId }).sort({ updatedAt: -1 }).lean();
    return { agents: agents.map(serialize) };
  });

  app.post('/v1/workspaces/:workspaceId/agents', async (request, reply) => {
    const params = parseWithSchema(workspaceParams, request.params);
    const { user, membership } = await authorize(request, params.workspaceId);
    assertCanManage(membership.role);
    const config = parseWithSchema(configSchema, request.body);
    const agent = await AgentModel.create({
      workspaceId: params.workspaceId,
      config,
      status: 'draft',
      createdBy: user.id,
      updatedBy: user.id,
    });
    return reply.code(201).send({ agent: serialize(agent) });
  });

  app.get('/v1/workspaces/:workspaceId/agents/:agentId', async (request) => {
    const params = parseWithSchema(agentParams, request.params);
    await authorize(request, params.workspaceId);
    return { agent: serialize(await findAgent(params.workspaceId, params.agentId)) };
  });

  app.patch('/v1/workspaces/:workspaceId/agents/:agentId', async (request) => {
    const params = parseWithSchema(agentParams, request.params);
    const { user, membership } = await authorize(request, params.workspaceId);
    assertCanManage(membership.role);
    const config = parseWithSchema(configSchema, request.body);
    const agent = await findAgent(params.workspaceId, params.agentId);
    agent.config = config as any;
    agent.status = 'draft';
    agent.updatedBy = new mongoose.Types.ObjectId(user.id) as any;
    await agent.save();
    return { agent: serialize(agent) };
  });

  app.post('/v1/workspaces/:workspaceId/agents/:agentId/publish', async (request) => {
    const params = parseWithSchema(agentParams, request.params);
    const { user, membership } = await authorize(request, params.workspaceId);
    assertCanManage(membership.role);
    const agent = await findAgent(params.workspaceId, params.agentId);
    const config = parseWithSchema(configSchema, agent.config.toObject());
    const nextVersion = agent.version + 1;
    const snapshot = {
      version: nextVersion,
      config: config as any,
      publishedAt: new Date(),
      publishedBy: user.id,
    };
    agent.version = nextVersion;
    agent.status = 'published';
    agent.publishedVersion = snapshot as any;
    agent.versionHistory.push(snapshot as any);
    agent.updatedBy = new mongoose.Types.ObjectId(user.id) as any;
    await agent.save();
    return { agent: serialize(agent) };
  });

  app.post('/v1/workspaces/:workspaceId/agents/:agentId/unpublish', async (request) => {
    const params = parseWithSchema(agentParams, request.params);
    const { user, membership } = await authorize(request, params.workspaceId);
    assertCanManage(membership.role);
    const agent = await findAgent(params.workspaceId, params.agentId);
    agent.status = 'draft';
    agent.updatedBy = new mongoose.Types.ObjectId(user.id) as any;
    await agent.save();
    return { agent: serialize(agent) };
  });

  app.get('/v1/workspaces/:workspaceId/agents/:agentId/published', async (request) => {
    const params = parseWithSchema(agentParams, request.params);
    await authorize(request, params.workspaceId);
    const agent = await findAgent(params.workspaceId, params.agentId);
    if (!agent.publishedVersion || agent.status !== 'published') {
      throw new AppError(409, 'AGENT_NOT_PUBLISHED', 'This agent does not have an active published version.');
    }
    return {
      agentId: String(agent._id),
      version: agent.publishedVersion.version,
      config: agent.publishedVersion.config,
      publishedAt: agent.publishedVersion.publishedAt,
    };
  });
}
