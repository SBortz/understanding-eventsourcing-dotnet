import type { View } from '../events.js';

/** The list of things to do for the publisher. Whatever fails stays on it */
export const cartsToPublish: View<string[]> = {
  name: 'carts-to-publish',
  query: q => q.matchType('CartSubmitted', 'CartPublished', 'CartPublicationFailed'),
  init: () => [],
  evolve: (open, { type, data }) => {
    switch (type) {
      case 'CartSubmitted':
        return [...open, data.cartId];
      case 'CartPublished':
        return open.filter(cartId => cartId !== data.cartId);
      default:
        return open;
    }
  },
};
