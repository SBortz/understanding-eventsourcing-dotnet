import type { View } from '../events.js';

/** What the catalog shows: productId → how many there are */
export const inventory: View<Record<string, number>> = {
  name: 'inventory',
  query: q => q.matchType('InventoryChanged'),
  init: () => ({}),
  evolve: (stock, { type, data }) => (type === 'InventoryChanged' ? { ...stock, [data.productId]: data.inventory } : stock),
};
