import type { View } from '../events.js';

/** productId → the price of today, for products whose price has changed */
export const changedPrices: View<Record<string, number>> = {
  name: 'changed-prices',
  query: q => q.matchType('PriceChanged'),
  init: () => ({}),
  evolve: (prices, { type, data }) => (type === 'PriceChanged' ? { ...prices, [data.productId]: data.newPrice } : prices),
};
