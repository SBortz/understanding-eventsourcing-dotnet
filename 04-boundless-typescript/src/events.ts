/**
 * Everything that can happen in the shop, and what connects it
 */

import type { Command, ConsistencyConfig, Event, StateProjection } from 'boundlessdb';

export type ShopEvent =
  | Event<'CartCreated', { cartId: string }>
  | Event<'ItemAdded', Item & { cartId: string }>
  | Event<'ItemRemoved', { cartId: string; itemId: string }>
  // The shop takes an item out, because its price is not right any more
  | Event<'ItemArchived', { cartId: string; itemId: string }>
  | Event<'CartCleared', { cartId: string }>
  | Event<'CartSubmitted', { cartId: string; orderedProducts: OrderedProduct[] }>
  | Event<'CartPublished', { cartId: string }>
  | Event<'CartPublicationFailed', { cartId: string; reason: string }>
  // These two come from the warehouse and from pricing
  | Event<'InventoryChanged', { productId: string; inventory: number }>
  | Event<'PriceChanged', { productId: string; oldPrice: number; newPrice: number }>;

export type Item = { itemId: string; productId: string; description?: string; image?: string; price: number };
export type OrderedProduct = { productId: string; totalPrice: number };

export type ShopCommand<State> = Command<ShopEvent, State>;
export type View<State> = StateProjection<ShopEvent, State> & Required<Pick<StateProjection<ShopEvent, State>, 'query'>>;

const cart = { name: 'cart', path: 'data.cartId' } as const;
const product = { name: 'product', path: 'data.productId' } as const;

/** Keys instead of streams: an item belongs to its cart and to its product */
export const consistency: ConsistencyConfig = {
  eventTypes: {
    CartCreated: { keys: [cart] },
    ItemAdded: { keys: [cart, product] },
    ItemRemoved: { keys: [cart] },
    ItemArchived: { keys: [cart] },
    CartSubmitted: { keys: [cart] },
    CartCleared: { keys: [cart] },
    CartPublished: { keys: [cart] },
    CartPublicationFailed: { keys: [cart] },
    InventoryChanged: { keys: [product] },
    PriceChanged: { keys: [product] },
  },
};

/** The shop says no. The message is for the person at the screen */
export class Refused extends Error {}
