import mongoose, { type InferSchemaType } from 'mongoose';

const membershipSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    workspaceId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Workspace',
      required: true,
    },
    role: {
      type: String,
      enum: ['owner', 'admin', 'member'],
      required: true,
      default: 'member',
    },
    status: {
      type: String,
      enum: ['active', 'invited', 'suspended'],
      required: true,
      default: 'active',
    },
  },
  { timestamps: true, versionKey: false },
);

membershipSchema.index({ userId: 1, workspaceId: 1 }, { unique: true });
membershipSchema.index({ workspaceId: 1, role: 1, status: 1 });

export type Membership = InferSchemaType<typeof membershipSchema>;
export const MembershipModel =
  (mongoose.models.Membership as mongoose.Model<Membership> | undefined) ??
  mongoose.model<Membership>('Membership', membershipSchema);
