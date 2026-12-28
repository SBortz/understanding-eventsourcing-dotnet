import { Refused, type ShopCommand } from '../events.js';

/** The items that are in the cart now */
type State = string[];

export const removeItem = ({ cartId, itemId }: { cartId: string; itemId: string }): ShopCommand<State> => ({
  query: q => q.matchKeys({ cart: cartId }),
  init: () => [],
  evolve: (items, { type, data }) => {
    switch (type) {
      case 'ItemAdded':
        return [...items, data.itemId];
      case 'ItemRemoved':
      case 'ItemArchived':
        return items.filter(id => id !== data.itemId);
      case 'CartCleared':
      case 'CartSubmitted':
        return [];
      default:
        return items;
    }
  },
  decide: items => {
    if (!items.includes(itemId)) throw new Refused('This item is not in the cart');
    return [{ type: 'ItemRemoved', data: { cartId, itemId } }];
  },
});
