import { WorkspaceModel } from './workspace.js';

export { WorkspaceModel };
export type { Workspace } from './workspace.js';

/**
 * Create declared indexes explicitly after connecting.
 * This keeps index creation predictable in production and avoids
 * relying on Mongoose's automatic background index management.
 */
export async function createModelIndexes(): Promise<void> {
  await WorkspaceModel.createIndexes();
}
