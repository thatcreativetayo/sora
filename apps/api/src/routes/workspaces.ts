import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { getCurrentUser } from '../auth/current-user.js';
import { requireWorkspaceAccess } from '../auth/workspace-access.js';
import { AppError } from '../lib/errors.js';
import { parseWithSchema } from '../lib/validation.js';
import { MembershipModel } from '../models/membership.js';
import { WorkspaceModel } from '../models/workspace.js';

const createWorkspaceSchema = z.object({
  name: z.string().trim().min(2).max(120),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(80)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
    .optional(),
  businessType: z.enum(['store', 'hospitality']),
  industry: z.string().trim().min(2).max(80),
  timezone: z.string().trim().min(1).max(64).default('UTC'),
  contactEmail: z.string().trim().email().max(254).optional(),
  phone: z.string().trim().max(40).optional(),
  address: z.string().trim().max(240).optional(),
});

function toWorkspace(workspace: {
  id: string;
  name: string;
  slug: string;
  businessType: string;
  industry: string;
  timezone: string;
  contactEmail?: string;
  phone?: string;
  address?: string;
}) {
  return {
    id: workspace.id,
    name: workspace.name,
    slug: workspace.slug,
    businessType: workspace.businessType,
    industry: workspace.industry,
    timezone: workspace.timezone,
    contactEmail: workspace.contactEmail ?? '',
    phone: workspace.phone ?? '',
    address: workspace.address ?? '',
  };
}

function isDuplicateKeyError(error: unknown): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    error.code === 11000
  );
}

function createSlug(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 80);
}

export async function workspaceRoutes(app: FastifyInstance): Promise<void> {
  app.get('/v1/workspaces', async (request) => {
    const user = await getCurrentUser(request);
    const memberships = await MembershipModel.find({
      userId: user.id,
      status: 'active',
    }).select('workspaceId role');

    const workspaces = await Promise.all(
      memberships.map(async (membership) => {
        const workspace = await WorkspaceModel.findOne({
          _id: membership.workspaceId,
          status: 'active',
        });

        return workspace
          ? { ...toWorkspace(workspace), role: membership.role }
          : null;
      }),
    );

    return { workspaces: workspaces.filter((workspace) => workspace !== null) };
  });

  app.post('/v1/workspaces', async (request, reply) => {
    const user = await getCurrentUser(request);
    const body = parseWithSchema(createWorkspaceSchema, request.body);
    const slug = body.slug ?? createSlug(body.name);

    let workspace;
    try {
      workspace = await WorkspaceModel.create({
        ...body,
        slug,
      });
    } catch (error) {
      if (isDuplicateKeyError(error)) {
        throw new AppError(409, 'WORKSPACE_SLUG_IN_USE', 'That workspace URL is already in use.');
      }
      throw error;
    }

    try {
      await MembershipModel.create({
        userId: user.id,
        workspaceId: workspace.id,
        role: 'owner',
        status: 'active',
      });
    } catch (error) {
      await WorkspaceModel.deleteOne({ _id: workspace._id });
      throw error;
    }

    return reply.code(201).send({
      workspace: { ...toWorkspace(workspace), role: 'owner' },
    });
  });

  app.get('/v1/workspaces/:workspaceId', async (request) => {
    const user = await getCurrentUser(request);
    const params = parseWithSchema(
      z.object({ workspaceId: z.string().min(1) }),
      request.params,
    );
    const { workspace, membership } = await requireWorkspaceAccess(user.id, params.workspaceId);

    return {
      workspace: { ...toWorkspace(workspace), role: membership.role },
    };
  });
}
