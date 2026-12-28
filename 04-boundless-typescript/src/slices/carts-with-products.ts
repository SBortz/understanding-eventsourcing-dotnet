import type { View } from '../events.js';

export interface ProductInCart {
  cartId: string;
  itemId: string;
  productId: string;
  price: number;
}

/** For the price watcher: which products are in open carts, and at which price */
export const cartsWithProducts: View<ProductInCart[]> = {
  name: 'carts-with-products',
  query: q => q.matchType('ItemAdded', 'ItemRemoved', 'ItemArchived', 'CartCleared', 'CartSubmitted'),
  init: () => [],
  evolve: (list, { type, data }) => {
    switch (type) {
      case 'ItemAdded': {
        const { cartId, itemId, productId, price } = data;
        return [...list, { cartId, itemId, productId, price }];
      }
      case 'ItemRemoved':
      case 'ItemArchived':
        return list.filter(entry => entry.itemId !== data.itemId);
      case 'CartCleared':
      case 'CartSubmitted':
        return list.filter(entry => entry.cartId !== data.cartId);
      default:
        return list;
    }
  },
};
