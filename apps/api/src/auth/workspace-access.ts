import mongoose from 'mongoose';
import { AppError } from '../lib/errors.js';
import { MembershipModel } from '../models/membership.js';
import { WorkspaceModel } from '../models/workspace.js';

export async function requireWorkspaceAccess(userId: string, workspaceId: string) {
  if (!mongoose.isValidObjectId(workspaceId)) {
    throw new AppError(404, 'WORKSPACE_NOT_FOUND', 'This workspace is unavailable.');
  }

  const membership = await MembershipModel.findOne({
    userId,
    workspaceId,
    status: 'active',
  });

  if (!membership) {
    throw new AppError(404, 'WORKSPACE_NOT_FOUND', 'This workspace is unavailable.');
  }

  const workspace = await WorkspaceModel.findOne({
    _id: workspaceId,
    status: 'active',
  });

  if (!workspace) {
    throw new AppError(404, 'WORKSPACE_NOT_FOUND', 'This workspace is unavailable.');
  }

  return { workspace, membership };
}
