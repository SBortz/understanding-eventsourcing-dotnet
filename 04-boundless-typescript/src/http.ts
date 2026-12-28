/**
 * What the addresses mean. The Node server and the serverless functions both use this
 *
 *   POST /api/commands/AddItem           a command, with its data as JSON
 *   POST /api/events/PriceChanged        something that another system reports
 *   GET  /api/views/Cart?cartId=...      what somebody sees
 */

import { Refused } from './events.js';
import { isCustomerCommand, isOutsideEvent, type Shop } from './shop.js';

export interface Answer {
  status: number;
  body: unknown;
}

const notFound = (what: string, name: string): Answer => ({ status: 404, body: { error: `There is no ${what} ${name}` } });

async function answer(work: () => Promise<Answer>): Promise<Answer> {
  try {
    return await work();
  } catch (error) {
    // The shop says no: that is an answer, not a failure
    if (error instanceof Refused) return { status: 409, body: { error: error.message } };
    console.error(error);
    return { status: 500, body: { error: 'Something went wrong' } };
  }
}

export const postCommand = (shop: Promise<Shop>, name: string, data: any): Promise<Answer> =>
  answer(async () => {
    if (!isCustomerCommand(name)) return notFound('command', name);
    const wrong = problemWith(name, data);
    if (wrong) return { status: 400, body: { error: wrong } };
    return { status: 200, body: { events: (await (await shop).execute(name, data)).map(e => e.type) } };
  });

export const postEvent = (shop: Promise<Shop>, name: string, data: any): Promise<Answer> =>
  answer(async () => {
    if (!isOutsideEvent(name)) return notFound('event', name);
    const wrong = problemWith(name, data);
    if (wrong) return { status: 400, body: { error: wrong } };
    await (await shop).report(name, data);
    return { status: 200, body: {} };
  });

export const getView = (shop: Promise<Shop>, name: string, query: Record<string, unknown>): Promise<Answer> =>
  answer(async () => {
    const { inventory, prices, orders, cart, log, overview } = await shop;
    const shown: Record<string, () => Promise<unknown>> = {
      Inventory: inventory,
      ChangedPrices: prices,
      Orders: orders,
      Cart: () => cart(String(query.cartId ?? '')),
      Log: () => log(),
      Overview: overview,
    };
    return Object.hasOwn(shown, name) ? { status: 200, body: await shown[name]() } : notFound('view', name);
  });

const text = (value: unknown) => typeof value === 'string' && value.length > 0 && value.length <= 500;
const amount = (value: unknown) => typeof value === 'number' && Number.isFinite(value) && value >= 0;
const FIELDS: Record<string, Record<string, (value: any) => boolean>> = {
  AddItem: { cartId: text, itemId: text, productId: text, price: amount },
  RemoveItem: { cartId: text, itemId: text },
  ClearCart: { cartId: text },
  SubmitCart: {
    cartId: text,
    orderedProducts: list => Array.isArray(list) && list.length <= 100 && list.every(p => text(p?.productId) && amount(p?.totalPrice)),
  },
  InventoryChanged: { productId: text, inventory: value => amount(value) && Number.isInteger(value) },
  PriceChanged: { productId: text, oldPrice: amount, newPrice: amount },
};
const OPTIONAL: Record<string, string[]> = { AddItem: ['description', 'image'] };

/** Everything that comes in from outside is checked here, so nothing strange gets into the log */
function problemWith(name: string, data: any): string | undefined {
  const fields = FIELDS[name];
  for (const [field, isRight] of Object.entries(fields)) if (!isRight(data?.[field])) return `${field} is missing or wrong`;
  const optional = OPTIONAL[name] ?? [];
  for (const field of Object.keys(data)) {
    if (field in fields) continue;
    if (!optional.includes(field)) return `${field} is not known`;
    if (data[field] !== undefined && !text(data[field])) return `${field} is wrong`;
  }
  return undefined;
}
