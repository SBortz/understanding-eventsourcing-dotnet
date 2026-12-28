import type { ShopCommand } from '../events.js';

/** itemId → productId */
type State = Record<string, string>;

/** Takes a product out of a cart, because its price has changed. Sent by the price watcher, not by a person */
export const archiveItem = ({ cartId, productId }: { cartId: string; productId: string }): ShopCommand<State> => ({
  query: q => q.matchKeys({ cart: cartId }),
  init: () => ({}),
  evolve: (items, { type, data }) => {
    switch (type) {
      case 'ItemAdded':
        return { ...items, [data.itemId]: data.productId };
      case 'ItemRemoved':
      case 'ItemArchived': {
        const { [data.itemId]: _, ...others } = items;
        return others;
      }
      case 'CartCleared':
      case 'CartSubmitted':
        return {};
      default:
        return items;
    }
  },
  decide: items =>
    Object.keys(items)
      .filter(itemId => items[itemId] === productId)
      .map(itemId => ({ type: 'ItemArchived', data: { cartId, itemId } })),
});
