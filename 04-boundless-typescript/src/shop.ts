/**
 * The whole shop, wherever it runs: on a Node server, as serverless functions, or in the browser. It only needs a store.
 */

import type { EventStore, StoredEvent } from 'boundlessdb';
import { consistency, type ShopEvent, type View } from './events.js';
import { addItem } from './slices/add-item.js';
import { archiveItem } from './slices/archive-item.js';
import { cart, type Cart } from './slices/cart.js';
import { cartsToPublish } from './slices/carts-to-publish.js';
import { cartsWithProducts } from './slices/carts-with-products.js';
import { changedPrices } from './slices/changed-prices.js';
import { clearCart } from './slices/clear-cart.js';
import { inventory } from './slices/inventory.js';
import { orders } from './slices/orders.js';
import { publishCart } from './slices/publish-cart.js';
import { removeItem } from './slices/remove-item.js';
import { submitCart } from './slices/submit-cart.js';

/** The names are those of the model */
export const commands = {
  AddItem: addItem,
  RemoveItem: removeItem,
  ClearCart: clearCart,
  SubmitCart: submitCart,
  ArchiveItem: archiveItem,
  PublishCart: publishCart,
};
export const views = {
  Inventory: inventory,
  Cart: cart,
  ChangedPrices: changedPrices,
  CartsWithProducts: cartsWithProducts,
  CartsToPublish: cartsToPublish,
  Orders: orders,
};

type Commands = typeof commands;
/** What a person may do. The other two are sent by the shop itself */
export type CustomerCommand = Exclude<keyof Commands, 'ArchiveItem' | 'PublishCart'>;
export const isCustomerCommand = (name: string): name is CustomerCommand =>
  Object.hasOwn(commands, name) && name !== 'ArchiveItem' && name !== 'PublishCart';

type DataOf<Type extends ShopEvent['type']> = Extract<ShopEvent, { type: Type }>['data'];
/** What other systems report */
export type OutsideEvent = 'InventoryChanged' | 'PriceChanged';
export const isOutsideEvent = (name: string): name is OutsideEvent => name === 'InventoryChanged' || name === 'PriceChanged';

/** Folds the events when somebody asks. With a long log, let `store.projection()` keep the state instead */
export function fold<State>(view: View<State>, events: StoredEvent<ShopEvent>[]): State {
  return events.reduce<State>((state, event) => view.evolve(state, event) ?? view.init(), view.init());
}

export interface ShopOptions {
  /** Hands an order over to the shipping service. Throws if that does not work */
  deliver?: (cartId: string) => Promise<void>;
}

export function createShop(store: EventStore, { deliver = async () => {} }: ShopOptions = {}) {
  const read = async <State>(view: View<State>): Promise<State> =>
    fold(view, (await view.query(store.query<ShopEvent>()).read()).events);

  /** Takes everything out of the carts that is there at an old price */
  async function watchPrices(): Promise<void> {
    const [prices, inCarts] = await Promise.all([read(changedPrices), read(cartsWithProducts)]);
    const outdated = inCarts.filter(({ productId, price }) => (prices[productId] ?? price) !== price);
    for (const { cartId, productId } of outdated) await store.execute(archiveItem({ cartId, productId }));
  }

  /** Also those that have failed before */
  async function publishCarts(): Promise<void> {
    for (const cartId of await read(cartsToPublish)) {
      const problem = await deliver(cartId).then(
        () => undefined,
        error => String(error?.message || error)
      );
      await store.execute(publishCart({ cartId, problem }));
    }
  }

  return {
    async execute<Name extends CustomerCommand>(name: Name, data: Parameters<Commands[Name]>[0]) {
      const { events } = await store.execute((commands[name] as any)(data));
      if (name === 'SubmitCart') await publishCarts();
      return events;
    },

    /** Nothing to decide: it has happened, somewhere else */
    async report<Name extends OutsideEvent>(type: Name, data: DataOf<Name>): Promise<void> {
      await store.append([{ type, data }], null);
      if (type === 'PriceChanged') await watchPrices();
    },

    inventory: () => read(inventory),
    prices: () => read(changedPrices),
    orders: () => read(orders),
    /** Reads only the events of this cart */
    async cart(cartId: string): Promise<Cart> {
      const { events } = await store.query<ShopEvent>().matchKeys({ cart: cartId }).read();
      return { ...fold(cart, events), cartId };
    },

    /** A look behind the scenes: the last events, with their keys */
    async log(limit = 100) {
      const { events } = await store.all<ShopEvent>().backwards().limit(limit).read();
      return events.map(({ position, type, data, timestamp }) => ({
        position: Number(position),
        type,
        data,
        timestamp,
        keys: (consistency.eventTypes[type]?.keys ?? []).map(({ name, path }) => ({
          name,
          value: String((data as Record<string, unknown>)[String(path).replace('data.', '')]),
        })),
      }));
    },

    /** And all views at once. It goes through the whole log, which is fine for a demo */
    async overview() {
      const { events } = await store.all<ShopEvent>().read();
      const allOrders = fold(orders, events);
      const ordered = new Set(allOrders.map(order => order.cartId));
      const carts = new Map<string, StoredEvent<ShopEvent>[]>();
      for (const event of events) {
        const cartId = cart.key!(event);
        if (cartId) carts.set(cartId, [...(carts.get(cartId) ?? []), event]);
      }
      return {
        totalEvents: events.length,
        inventory: fold(inventory, events),
        prices: fold(changedPrices, events),
        orders: allOrders.slice(-50).reverse(),
        totalOrders: allOrders.length,
        carts: [...carts]
          .map(([cartId, ofCart]) => ({
            ...fold(cart, ofCart),
            isSubmitted: ordered.has(cartId),
            lastPosition: Number(ofCart.at(-1)!.position),
          }))
          .sort((a, b) => b.lastPosition - a.lastPosition)
          .slice(0, 50),
        totalCarts: carts.size,
      };
    },
  };
}

export type Shop = ReturnType<typeof createShop>;

/** So that there is something to buy in an empty shop */
export async function fillShelves(shop: Shop): Promise<void> {
  if (Object.keys(await shop.inventory()).length > 0) return;
  const stock = { 'wireless-mouse': 50, 'mechanical-keyboard': 12, 'usb-c-hub': 25, 'webcam-hd': 1, 'monitor-stand': 8, 'wireless-headphones': 3 };
  for (const [productId, inventory] of Object.entries(stock)) await shop.report('InventoryChanged', { productId, inventory });
}
