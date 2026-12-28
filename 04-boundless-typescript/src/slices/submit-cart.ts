import { Refused, type OrderedProduct, type ShopCommand } from '../events.js';

interface State {
  /** itemId → productId */
  items: Record<string, string>;
  submitted: boolean;
  inventory: Record<string, number>;
}

/**
 * The interesting one. It depends on the cart and on the stock of each product in it, which have nothing to do with each
 * other otherwise. If somebody buys the last one meanwhile, this decides again. No stream contains both.
 */
export const submitCart = ({ cartId, orderedProducts }: { cartId: string; orderedProducts: OrderedProduct[] }): ShopCommand<State> => ({
  query: q =>
    orderedProducts.reduce(
      (query, { productId }) => query.matchTypeAndKeys('InventoryChanged', { product: productId }),
      q.matchKeys({ cart: cartId })
    ),
  init: () => ({ items: {}, submitted: false, inventory: {} }),
  evolve: (state, { type, data }) => {
    switch (type) {
      case 'ItemAdded':
        return { ...state, items: { ...state.items, [data.itemId]: data.productId } };
      case 'ItemRemoved':
      case 'ItemArchived': {
        const { [data.itemId]: _, ...items } = state.items;
        return { ...state, items };
      }
      case 'CartCleared':
        return { ...state, items: {} };
      case 'CartSubmitted':
        return { ...state, submitted: true };
      case 'InventoryChanged':
        return { ...state, inventory: { ...state.inventory, [data.productId]: data.inventory } };
      default:
        return state;
    }
  },
  decide: ({ items, submitted, inventory }) => {
    if (submitted) throw new Refused('This cart has been ordered already');
    const inCart = Object.values(items).sort();
    if (inCart.length === 0) throw new Refused('The cart is empty');
    const ordered = orderedProducts.map(p => p.productId).sort();
    if (ordered.join() !== inCart.join()) throw new Refused('The cart has changed. Please look at it again');

    const left = { ...inventory };
    for (const productId of inCart) {
      left[productId] = (left[productId] ?? 0) - 1;
      if (left[productId] < 0) throw new Refused(`Not enough in stock: ${productId}`);
    }
    return [
      { type: 'CartSubmitted', data: { cartId, orderedProducts } },
      ...[...new Set(inCart)].map(productId => ({
        type: 'InventoryChanged' as const,
        data: { productId, inventory: left[productId] },
      })),
    ];
  },
});
