import type { ShopCommand } from '../events.js';

type State = 'nothing to publish' | 'open' | 'published';

/** Remembers whether the shipping service has taken the order. `problem` says why it has not */
export const publishCart = ({ cartId, problem }: { cartId: string; problem?: string }): ShopCommand<State> => ({
  query: q => q.matchTypeAndKeys(['CartSubmitted', 'CartPublished'], { cart: cartId }),
  init: () => 'nothing to publish',
  evolve: (_, { type }) => (type === 'CartPublished' ? 'published' : 'open'),
  decide: state => {
    if (state !== 'open') return [];
    return problem
      ? [{ type: 'CartPublicationFailed', data: { cartId, reason: problem } }]
      : [{ type: 'CartPublished', data: { cartId } }];
  },
});
