import { MembershipModel } from './membership.js';
import { OfferingModel } from './offering.js';
import { SessionModel } from './session.js';
import { UserModel } from './user.js';
import { WorkspaceModel } from './workspace.js';

import { voiceModels } from './voice.js';

export { MembershipModel, OfferingModel, SessionModel, UserModel, WorkspaceModel };
export type { Membership } from './membership.js';
export type { Offering } from './offering.js';
export type { Session } from './session.js';
export type { User } from './user.js';
export type { Workspace } from './workspace.js';

/**
 * Create declared indexes explicitly after connecting.
 * This keeps index creation predictable in production and avoids
 * relying on Mongoose's automatic background index management.
 */
export async function createModelIndexes(): Promise<void> {
  await Promise.all([
    ...voiceModels.map((m) => m.createIndexes()),
    WorkspaceModel.createIndexes(),
    UserModel.createIndexes(),
    SessionModel.createIndexes(),
    MembershipModel.createIndexes(),
    OfferingModel.createIndexes(),
  ]);
}
