import { createEventStore, InMemoryStorage, PostgresStorage } from 'boundlessdb';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { consistency } from '../src/events.js';
import { getView, postCommand, postEvent } from '../src/http.js';
import { createShop, type Shop } from '../src/shop.js';

const mouse = (itemId: string, price = 30) => ({ itemId, productId: 'mouse', price });
const ordered = (count: number) => Array.from({ length: count }, () => ({ productId: 'mouse', totalPrice: 30 }));

/** With POSTGRES_URL, everything here also runs against PostgreSQL */
async function openStorage(name: string) {
  if (name === 'memory') return new InMemoryStorage();
  const storage = new PostgresStorage(process.env.POSTGRES_URL!, { schema: `shop_${Date.now()}_${Math.floor(Math.random() * 1e6)}` });
  await storage.init();
  return storage;
}

describe.each(process.env.POSTGRES_URL ? ['memory', 'postgres'] : ['memory'])('the shop in %s', name => {
  let shop: Shop;
  const deliver = vi.fn(async (_cartId: string) => {});

  beforeEach(async () => {
    deliver.mockReset().mockResolvedValue(undefined);
    shop = createShop(createEventStore({ storage: await openStorage(name), consistency }), { deliver });
    await shop.report('InventoryChanged', { productId: 'mouse', inventory: 1 });
  });

  const types = async () => (await shop.log()).map(e => e.type).reverse();

  it('sells the last one only once, also when two want it at the same moment', async () => {
    for (const cartId of ['a', 'b']) await shop.execute('AddItem', { cartId, ...mouse(`item-${cartId}`) });
    const results = await Promise.allSettled(['a', 'b'].map(cartId => shop.execute('SubmitCart', { cartId, orderedProducts: ordered(1) })));
    expect(results.map(r => r.status).sort()).toEqual(['fulfilled', 'rejected']);
    expect(await shop.orders()).toHaveLength(1);
    expect(await shop.inventory()).toEqual({ mouse: 0 });
  });

  it('never has more than three items in a cart, however fast somebody clicks', async () => {
    const results = await Promise.allSettled([1, 2, 3, 4, 5].map(i => shop.execute('AddItem', { cartId: 'a', ...mouse(`item-${i}`) })));
    expect(results.filter(r => r.status === 'fulfilled')).toHaveLength(3);
    expect((await shop.cart('a')).items).toHaveLength(3);
    expect((await types()).filter(t => t === 'CartCreated')).toHaveLength(1);
  });

  it('takes out what is in a cart at an old price, and nothing else', async () => {
    await shop.execute('AddItem', { cartId: 'a', ...mouse('old') });
    await shop.report('PriceChanged', { productId: 'mouse', oldPrice: 30, newPrice: 25 });
    expect((await shop.cart('a')).items).toEqual([]);

    await shop.execute('AddItem', { cartId: 'a', ...mouse('new', 25) });
    await shop.report('PriceChanged', { productId: 'hub', oldPrice: 50, newPrice: 40 });
    expect((await shop.cart('a')).items.map(i => i.itemId)).toEqual(['new']);
  });

  it('publishes an order later if the shipping service does not answer', async () => {
    deliver.mockRejectedValueOnce(new Error('No answer'));
    await shop.report('InventoryChanged', { productId: 'mouse', inventory: 2 });
    for (const cartId of ['a', 'b']) {
      await shop.execute('AddItem', { cartId, ...mouse(`item-${cartId}`) });
      await shop.execute('SubmitCart', { cartId, orderedProducts: ordered(1) });
    }
    expect(deliver.mock.calls.map(([cartId]) => cartId)).toEqual(['a', 'a', 'b']);
    expect((await types()).filter(t => t.startsWith('CartPubl'))).toEqual(['CartPublicationFailed', 'CartPublished', 'CartPublished']);
  });

  it('answers requests', async () => {
    const open = Promise.resolve(shop);
    const add = { cartId: 'a', ...mouse('item-1') };
    expect(await postCommand(open, 'AddItem', add)).toEqual({ status: 200, body: { events: ['CartCreated', 'ItemAdded'] } });
    expect(await getView(open, 'Cart', { cartId: 'a' })).toMatchObject({ status: 200, body: { cartId: 'a', totalPrice: 30 } });
    expect(await postCommand(open, 'RemoveItem', { cartId: 'a', itemId: 'x' })).toEqual({ status: 409, body: { error: 'This item is not in the cart' } });
    expect((await postCommand(open, 'AddItem', { ...add, price: 'free' })).status).toBe(400);
    expect((await postCommand(open, 'AddItem', { ...add, more: 1 })).status).toBe(400);
    expect((await postCommand(open, 'AddItem', undefined)).status).toBe(400);
    expect((await postEvent(open, 'PriceChanged', { productId: 'mouse', oldPrice: 1, newPrice: -1 })).status).toBe(400);
    // Only the shop itself sends this one, and these are no commands at all
    for (const name of ['PublishCart', 'toString', 'Nothing']) expect((await postCommand(open, name, {})).status).toBe(404);
    expect((await postEvent(open, 'CartSubmitted', {})).status).toBe(404);
    expect((await getView(open, 'constructor', {})).status).toBe(404);
  });

  it('shows what is behind it', async () => {
    await shop.execute('AddItem', { cartId: 'a', ...mouse('item-1') });
    await shop.execute('SubmitCart', { cartId: 'a', orderedProducts: ordered(1) });
    const overview = await shop.overview();
    expect(overview).toMatchObject({ inventory: { mouse: 0 }, totalOrders: 1, totalCarts: 1, carts: [{ cartId: 'a', isSubmitted: true }] });
    expect((await shop.log())[0]).toMatchObject({ type: 'CartPublished', keys: [{ name: 'cart', value: 'a' }] });
  });
});
