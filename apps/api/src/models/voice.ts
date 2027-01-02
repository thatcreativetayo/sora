import mongoose from 'mongoose';

const { Schema } = mongoose;
const id = { type: Schema.Types.ObjectId, required: true };
const opts = { timestamps: true, versionKey: false } as const;
const model = (name: string, schema: mongoose.Schema) =>
  (mongoose.models[name] as mongoose.Model<any> | undefined) ?? mongoose.model<any>(name, schema);

const agent = new Schema(
  {
    workspaceId: id,
    draft: { type: Schema.Types.Mixed, required: true },
    published: Schema.Types.Mixed,
    version: { type: Number, default: 0 },
  },
  opts,
);
agent.index({ workspaceId: 1 });

const call = new Schema(
  {
    workspaceId: id,
    agentId: id,
    agentVersion: Number,
    snapshot: Schema.Types.Mixed,
    twilioCallSid: { type: String, required: true, unique: true },
    twilioSessionId: String,
    from: String,
    to: String,
    status: { type: String, default: 'ringing' },
    endedAt: Date,
    durationSeconds: Number,
    failureReason: String,
    handoffReason: String,
    conversationId: id,
  },
  opts,
);
call.index({ workspaceId: 1, createdAt: -1 });

const conversation = new Schema(
  {
    workspaceId: id,
    agentId: id,
    callId: id,
    customerRef: String,
    status: { type: String, default: 'open' },
    endedAt: Date,
    summary: { type: String, default: '' },
  },
  opts,
);
conversation.index({ workspaceId: 1, customerRef: 1, createdAt: -1 });

const message = new Schema(
  { conversationId: id, role: String, content: String, meta: Schema.Types.Mixed },
  opts,
);
message.index({ conversationId: 1, createdAt: 1 });

const toolExecution = new Schema(
  {
    conversationId: id,
    name: String,
    input: Schema.Types.Mixed,
    status: String,
    durationMs: Number,
  },
  opts,
);
toolExecution.index({ conversationId: 1, createdAt: 1 });

export const AgentModel = model('Agent', agent);
export const CallModel = model('Call', call);
export const ConversationModel = model('Conversation', conversation);
export const MessageModel = model('Message', message);
export const ToolExecutionModel = model('ToolExecution', toolExecution);
export const voiceModels = [
  AgentModel,
  CallModel,
  ConversationModel,
  MessageModel,
  ToolExecutionModel,
];
