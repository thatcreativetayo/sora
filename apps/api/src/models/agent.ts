import mongoose, { type InferSchemaType } from 'mongoose';

const hoursWindowSchema = new mongoose.Schema({
  day: { type: Number, min: 0, max: 6, required: true },
  start: { type: String, required: true },
  end: { type: String, required: true },
}, { _id: false });

const configSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 80 },
  purpose: { type: String, required: true, trim: true, maxlength: 500 },
  instructions: { type: String, required: true, trim: true, maxlength: 12000 },
  greeting: { type: String, required: true, trim: true, maxlength: 1000 },
  tone: { type: String, enum: ['professional', 'friendly', 'warm', 'concise', 'upbeat'], default: 'friendly' },
  fallbackMessage: { type: String, required: true, trim: true, maxlength: 1000 },
  voice: { type: String, trim: true, default: 'default', maxlength: 80 },
  language: { type: String, trim: true, default: 'en-US', maxlength: 35 },
  timezone: { type: String, trim: true, default: 'UTC', maxlength: 64 },
  businessHours: { type: [hoursWindowSchema], default: [] },
  afterHoursBehavior: { type: String, enum: ['message', 'handoff', 'voicemail'], default: 'message' },
  afterHoursMessage: { type: String, trim: true, default: '', maxlength: 1000 },
}, { _id: false });

const publishedVersionSchema = new mongoose.Schema({
  version: { type: Number, required: true },
  config: { type: configSchema, required: true },
  publishedAt: { type: Date, required: true },
  publishedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
}, { _id: false });

const agentSchema = new mongoose.Schema({
  workspaceId: { type: mongoose.Schema.Types.ObjectId, ref: 'Workspace', required: true, index: true },
  status: { type: String, enum: ['draft', 'published'], default: 'draft', required: true },
  config: { type: configSchema, required: true },
  version: { type: Number, default: 0, min: 0, required: true },
  publishedVersion: { type: publishedVersionSchema, default: null },
  versionHistory: { type: [publishedVersionSchema], default: [] },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
}, { timestamps: true, versionKey: false });

agentSchema.index({ workspaceId:  1, status: 1, updatedAt: -1 });
agentSchema.index({ workspaceId: 1, createdAt: -1 });

export type Agent = InferSchemaType<typeof agentSchema>;
export const AgentModel =
  (mongoose.models.Agent as mongoose.Model<Agent> | undefined) ??
  mongoose.model<Agent>('Agent', agentSchema);
