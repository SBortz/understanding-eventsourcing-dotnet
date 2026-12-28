import type { OrderedProduct, View } from '../events.js';

export interface Order {
  cartId: string;
  orderedProducts: OrderedProduct[];
  totalPrice: number;
}

/** For the owner of the shop */
export const orders: View<Order[]> = {
  name: 'orders',
  query: q => q.matchType('CartSubmitted'),
  init: () => [],
  evolve: (list, { type, data }) => {
    if (type !== 'CartSubmitted') return list;
    const { cartId, orderedProducts } = data;
    const cents = orderedProducts.reduce((sum, p) => sum + Math.round(p.totalPrice * 100), 0);
    return [...list, { cartId, orderedProducts, totalPrice: cents / 100 }];
  },
};
