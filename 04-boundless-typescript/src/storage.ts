/**
 * Where the events of a server are: PostgreSQL if there is an address of one, otherwise a SQLite file next to the program
 */

import { createEventStore, type EventStorage } from 'boundlessdb';
import { consistency } from './events.js';
import { createShop, fillShelves, type Shop } from './shop.js';

async function openStorage(): Promise<EventStorage> {
  const url = process.env.POSTGRES_URL;
  if (!url) {
    const { SqliteStorage } = await import('boundlessdb');
    return new SqliteStorage('./shopping-cart.db');
  }
  const { PostgresStorage } = await import('boundlessdb');
  // Every serverless function has a pool of its own, and the database has only so many connections for all of them
  const storage = new PostgresStorage({ connectionString: url, max: 4, idleTimeoutMillis: 10_000 });
  await storage.init();
  return storage;
}

let opened: Promise<Shop> | undefined;

/** Opened with the first request, and kept for the next ones */
export function openShop(): Promise<Shop> {
  opened ??= openStorage().then(async storage => {
    const shop = createShop(createEventStore({ storage, consistency }));
    await fillShelves(shop);
    return shop;
  });
  // The next request tries again
  opened.catch(() => (opened = undefined));
  return opened;
}
