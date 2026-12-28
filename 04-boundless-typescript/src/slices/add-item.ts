import { Refused, type Item, type ShopCommand } from '../events.js';

export const MAX_ITEMS = 3;

interface State {
  exists: boolean;
  submitted: boolean;
  items: string[];
}

export const addItem = ({ cartId, ...item }: Item & { cartId: string }): ShopCommand<State> => ({
  query: q => q.matchKeys({ cart: cartId }),
  init: () => ({ exists: false, submitted: false, items: [] }),
  evolve: (state, { type, data }) => {
    switch (type) {
      case 'CartCreated':
        return { ...state, exists: true };
      case 'ItemAdded':
        return { ...state, items: [...state.items, data.itemId] };
      case 'ItemRemoved':
      case 'ItemArchived':
        return { ...state, items: state.items.filter(id => id !== data.itemId) };
      case 'CartCleared':
        return { ...state, items: [] };
      case 'CartSubmitted':
        return { ...state, submitted: true };
      default:
        return state;
    }
  },
  decide: ({ exists, submitted, items }) => {
    if (items.includes(item.itemId)) return []; // the button was pressed twice
    if (submitted) throw new Refused('This cart has been ordered already');
    if (items.length >= MAX_ITEMS) throw new Refused(`A cart holds at most ${MAX_ITEMS} items`);
    return [
      ...(exists ? [] : [{ type: 'CartCreated' as const, data: { cartId } }]),
      { type: 'ItemAdded', data: { cartId, ...item } },
    ];
  },
});
