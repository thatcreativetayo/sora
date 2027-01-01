import mongoose from 'mongoose';
import { AppError } from '../lib/errors.js';
import { AgentModel } from '../models/agent.js';

export async function resolvePublishedAgent(workspaceId: string, agentId: string) {
  if (!mongoose.isValidObjectId(workspaceId) || !mongoose.isValidObjectId(agentId)) {
    throw new AppError(404, 'AGENT_NOT_FOUND', 'This published agent is unavailable.');
  }

  const agent = await AgentModel.findOne({
    _id: agentId,
    workspaceId,
    status: 'published',
  }).lean();

  if (!agent?.publishedVersion) {
    throw new AppError(404, 'AGENT_NOT_PUBLISHED', 'This agent has no active published version.');
  }

  return {
    agentId: String(agent._id),
    workspaceId: String(agent.workspaceId),
    version: agent.publishedVersion.version,
    config: agent.publishedVersion.config,
    publishedAt: agent.publishedVersion.publishedAt,
  };
}
