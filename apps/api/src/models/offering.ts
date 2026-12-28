import mongoose, { type InferSchemaType } from 'mongoose';

const priceSchema = new mongoose.Schema(
  {
    amount: { type: Number, min: 0, required: true },
    currency: { type: String, trim: true, uppercase: true, default: 'USD' },
    unit: { type: String, trim: true, maxlength: 40, default: 'each' },
  },
  { _id: false },
);

const tierSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    description: { type: String, trim: true, maxlength: 500, default: '' },
    capacity: { type: Number, min: 1 },
    quantity: { type: Number, min: 0 },
    price: { type: priceSchema },
    features: [{ type: String, trim: true, maxlength: 120 }],
    rules: [{ type: String, trim: true, maxlength: 240 }],
  },
  { _id: true },
);

const availabilitySchema = new mongoose.Schema(
  {
    timezone: { type: String, trim: true, default: 'UTC' },
    windows: [
      {
        day: { type: Number, min: 0, max: 6, required: true },
        start: { type: String, required: true },
        end: { type: String, required: true },
      },
    ],
    blackoutDates: [{ type: String, trim: true }],
  },
  { _id: false },
);

const offeringSchema = new mongoose.Schema(
  {
    workspaceId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Workspace',
      required: true,
      index: true,
    },
    kind: {
      type: String,
      enum: ['product', 'resource', 'service'],
      required: true,
    },
    name: { type: String, required: true, trim: true, maxlength: 120 },
    category: { type: String, trim: true, maxlength: 80, default: '' },
    description: { type: String, trim: true, maxlength: 2000, default: '' },
    active: { type: Boolean, default: true, required: true },
    price: { type: priceSchema },
    tiers: { type: [tierSchema], default: [] },
    capacity: { type: Number, min: 1 },
    quantity: { type: Number, min: 0 },
    fulfillmentMethods: {
      type: [
        {
          type: String,
          enum: ['delivery', 'pickup', 'onsite', 'remote'],
        },
      ],
      default: [],
    },
    availability: {
      type: availabilitySchema,
      default: () => ({}),
    },
    attributes: {
      type: Map,
      of: String,
      default: {},
    },
  },
  { timestamps: true, versionKey: false },
);

offeringSchema.index({
  workspaceId: 1,
  kind: 1,
  active: 1,
  createdAt: -1,
});
offeringSchema.index({ workspaceId: 1, name: 1 });

export type Offering = InferSchemaType<typeof offeringSchema>;
export const OfferingModel =
  mongoose.models.Offering ?? mongoose.model('Offering', offeringSchema);
