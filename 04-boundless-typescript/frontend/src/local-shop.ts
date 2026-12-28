/** The whole shop in the browser: the same code as on the server, only the events are kept here */

import { createEventStore, InMemoryStorage } from 'boundlessdb/browser'
import { consistency, type ShopEvent } from '../../src/events'
import { createShop, fillShelves, type Shop } from '../../src/shop'
import { EVENTS_KEY as KEY } from './cartId'


function savedEvents(): ShopEvent[] {
  try {
    const events = JSON.parse(localStorage.getItem(KEY) ?? '[]')
    return Array.isArray(events) ? events : []
  } catch {
    return []
  }
}

export async function openLocalShop(): Promise<Shop> {
  const store = createEventStore({ storage: new InMemoryStorage(), consistency })
  const before = savedEvents()
  if (before.length > 0) await store.append(before, null)

  const save = async () => {
    const { events } = await store.all<ShopEvent>().read()
    try {
      localStorage.setItem(KEY, JSON.stringify(events.map(({ type, data }) => ({ type, data }))))
    } catch {
      // No room, or not allowed: then it lasts until the page is closed
    }
  }
  const shop = createShop(store)
  await fillShelves(shop)
  await save()
  return {
    ...shop,
    execute: async (name, data) => {
      const events = await shop.execute(name, data)
      await save()
      return events
    },
    report: async (type, data) => {
      await shop.report(type, data)
      await save()
    },
  }
}
