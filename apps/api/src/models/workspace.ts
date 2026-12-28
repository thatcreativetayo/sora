import mongoose, { type InferSchemaType } from 'mongoose';

const workspaceSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    slug: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      match: /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    },
    status: {
      type: String,
      enum: ['active', 'suspended'],
      default: 'active',
      required: true,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

workspaceSchema.index({ slug: 1 }, { unique: true });
workspaceSchema.index({ status: 1, createdAt: -1 });

export type Workspace = InferSchemaType<typeof workspaceSchema>;

export const WorkspaceModel =
  mongoose.models.Workspace ?? mongoose.model('Workspace', workspaceSchema);
