import type { ShopCommand } from '../events.js';

/** Whether there is anything to clear */
type State = boolean;

export const clearCart = ({ cartId }: { cartId: string }): ShopCommand<State> => ({
  query: q => q.matchTypeAndKeys(['ItemAdded', 'CartCleared', 'CartSubmitted'], { cart: cartId }),
  init: () => false,
  evolve: (_, { type }) => type === 'ItemAdded',
  decide: hasItems => (hasItems ? [{ type: 'CartCleared', data: { cartId } }] : []),
});
