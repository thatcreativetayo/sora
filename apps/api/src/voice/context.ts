import { CallModel, ConversationModel, MessageModel } from '../models/voice.js';
import { OfferingModel } from '../models/offering.js';
import { WorkspaceModel } from '../models/workspace.js';

export type ContextInput = { workspaceId: string; agentId: string; callerNumber: string };
export type ContextProvider = (input: ContextInput) => Promise<Record<string, unknown>>;

const business: ContextProvider = async ({ workspaceId }) => ({
  business: await WorkspaceModel.findById(workspaceId)
    .select('-_id name industry timezone phone address contactEmail')
    .lean(),
});
const offerings: ContextProvider = async ({ workspaceId }) => ({
  offerings: await OfferingModel.find({ workspaceId, active: true })
    .select('-_id name kind category description price tiers availability fulfillmentMethods')
    .limit(50)
    .lean(),
});
const history: ContextProvider = async ({ workspaceId, callerNumber }) => {
  if (!callerNumber) return {};
  const last = await ConversationModel.findOne({
    workspaceId,
    customerRef: callerNumber,
    status: 'closed',
  }).sort({ createdAt: -1 });
  if (!last) return {};
  const messages = await MessageModel.find({ conversationId: last._id })
    .sort({ createdAt: -1 })
    .limit(6)
    .select('-_id role content')
    .lean();
  return { previousConversation: messages.reverse() };
};

export const contextProviders: ContextProvider[] = [business, offerings, history];

export async function buildContext(input: ContextInput, providers = contextProviders) {
  const parts = await Promise.allSettled(providers.map((p) => p(input)));
  return Object.assign(
    {},
    ...parts.map((p) => (p.status === 'fulfilled' ? p.value : {})),
  ) as Record<string, unknown>;
}

export const recordHandoff = (conversationId: string, reason: string) =>
  CallModel.updateOne({ conversationId }, { handoffReason: reason });
