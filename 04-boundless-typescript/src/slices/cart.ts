import type { Item, View } from '../events.js';

export interface Cart {
  cartId: string;
  items: Item[];
  totalPrice: number;
}

const withItems = (cart: Cart, items: Item[]): Cart => ({
  ...cart,
  items,
  // In cents, because 0.1 + 0.2 is not 0.3
  totalPrice: items.reduce((sum, item) => sum + Math.round(item.price * 100), 0) / 100,
});

/** What the customer sees. One for each cart */
export const cart: View<Cart> = {
  name: 'cart',
  query: q => q.matchType('CartCreated', 'ItemAdded', 'ItemRemoved', 'ItemArchived', 'CartCleared'),
  key: event => ('cartId' in event.data ? event.data.cartId : undefined),
  init: () => ({ cartId: '', items: [], totalPrice: 0 }),
  evolve: (cart, { type, data }) => {
    switch (type) {
      case 'CartCreated':
        return { ...cart, cartId: data.cartId };
      case 'ItemAdded': {
        const { cartId: _, ...item } = data;
        return withItems(cart, [...cart.items, item]);
      }
      case 'ItemRemoved':
      case 'ItemArchived':
        return withItems(cart, cart.items.filter(item => item.itemId !== data.itemId));
      case 'CartCleared':
        return withItems(cart, []);
      default:
        return cart;
    }
  },
};
