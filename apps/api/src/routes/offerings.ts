import mongoose from 'mongoose';
import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { getCurrentUser } from '../auth/current-user.js';
import { requireWorkspaceAccess } from '../auth/workspace-access.js';
import { AppError } from '../lib/errors.js';
import { parseWithSchema } from '../lib/validation.js';
import { OfferingModel } from '../models/offering.js';

const priceSchema = z.object({
  amount: z.number().min(0),
  currency: z.string().trim().length(3).default('USD'),
  unit: z.string().trim().max(40).default('each'),
});

const tierSchema = z.object({
  name: z.string().trim().min(1).max(80),
  description: z.string().trim().max(500).optional(),
  capacity: z.number().int().min(1).optional(),
  quantity: z.number().int().min(0).optional(),
  price: priceSchema.optional(),
  features: z.array(z.string().trim().max(120)).max(30).default([]),
  rules: z.array(z.string().trim().max(240)).max(30).default([]),
});

const availabilitySchema = z.object({
  timezone: z.string().trim().min(1).max(64).default('UTC'),
  windows: z
    .array(
      z.object({
        day: z.number().int().min(0).max(6),
        start: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
        end: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
      }),
    )
    .max(70)
    .default([]),
  blackoutDates: z.array(z.string().date()).max(500).default([]),
});

const createOfferingSchema = z.object({
  kind: z.enum(['product', 'resource', 'service']),
  name: z.string().trim().min(1).max(120),
  category: z.string().trim().max(80).optional(),
  description: z.string().trim().max(2000).optional(),
  active: z.boolean().default(true),
  price: priceSchema.optional(),
  tiers: z.array(tierSchema).max(100).default([]),
  capacity: z.number().int().min(1).optional(),
  quantity: z.number().int().min(0).optional(),
  fulfillmentMethods: z
    .array(z.enum(['delivery', 'pickup', 'onsite', 'remote']))
    .max(4)
    .default([]),
  availability: availabilitySchema.optional(),
  attributes: z.record(z.string(), z.string()).default({}),
});

const updateOfferingSchema = createOfferingSchema.partial();

const workspaceParams = z.object({ workspaceId: z.string().min(1) });
const offeringParams = z.object({
  workspaceId: z.string().min(1),
  offeringId: z.string().min(1),
});

async function authorize(
  request: Parameters<typeof getCurrentUser>[0],
  workspaceId: string,
) {
  const user = await getCurrentUser(request);
  const access = await requireWorkspaceAccess(user.id, workspaceId);
  return { user, ...access };
}

function assertCanManage(role: string): void {
  if (!['owner', 'admin'].includes(role)) {
    throw new AppError(
      403,
      'INSUFFICIENT_ROLE',
      'Only workspace admins can manage offerings.',
    );
  }
}

export async function offeringRoutes(app: FastifyInstance): Promise<void> {
  app.get('/v1/workspaces/:workspaceId/offerings', async (request) => {
    const params = parseWithSchema(workspaceParams, request.params);
    await authorize(request, params.workspaceId);
    const offerings = await OfferingModel.find({
      workspaceId: params.workspaceId,
    })
      .sort({ createdAt: -1 })
      .lean();
    return { offerings };
  });

  app.post('/v1/workspaces/:workspaceId/offerings', async (request, reply) => {
    const params = parseWithSchema(workspaceParams, request.params);
    const { membership } = await authorize(request, params.workspaceId);
    assertCanManage(membership.role);
    const body = parseWithSchema(createOfferingSchema, request.body);
    const offering = await OfferingModel.create({
      ...body,
      workspaceId: params.workspaceId,
    });
    return reply.code(201).send({ offering });
  });

  app.patch(
    '/v1/workspaces/:workspaceId/offerings/:offeringId',
    async (request) => {
      const params = parseWithSchema(offeringParams, request.params);
      const { membership } = await authorize(request, params.workspaceId);
      assertCanManage(membership.role);
      if (!mongoose.isValidObjectId(params.offeringId)) {
        throw new AppError(
          404,
          'OFFERING_NOT_FOUND',
          'This offering is unavailable.',
        );
      }

      const body = parseWithSchema(updateOfferingSchema, request.body);
      const offering = await OfferingModel.findOneAndUpdate(
        { _id: params.offeringId, workspaceId: params.workspaceId },
        { $set: body },
        { new: true, runValidators: true },
      );
      if (!offering) {
        throw new AppError(
          404,
          'OFFERING_NOT_FOUND',
          'This offering is unavailable.',
        );
      }
      return { offering };
    },
  );

  app.delete(
    '/v1/workspaces/:workspaceId/offerings/:offeringId',
    async (request, reply) => {
      const params = parseWithSchema(offeringParams, request.params);
      const { membership } = await authorize(request, params.workspaceId);
      assertCanManage(membership.role);
      if (!mongoose.isValidObjectId(params.offeringId)) {
        throw new AppError(
          404,
          'OFFERING_NOT_FOUND',
          'This offering is unavailable.',
        );
      }

      const result = await OfferingModel.deleteOne({
        _id: params.offeringId,
        workspaceId: params.workspaceId,
      });
      if (!result.deletedCount) {
        throw new AppError(
          404,
          'OFFERING_NOT_FOUND',
          'This offering is unavailable.',
        );
      }
      return reply.code(204).send();
    },
  );
}
