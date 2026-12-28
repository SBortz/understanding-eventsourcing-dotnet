/**
 * The pages talk to the shop through this. Usually it is on a server. If there is none, the whole shop runs here in the
 * browser, with the same commands and views.
 */

import type { Shop } from '../../src/shop'
import type { Order } from '../../src/slices/orders'
import type { Cart } from '../../src/slices/cart'

export type Api = Pick<Shop, 'execute' | 'report' | 'inventory' | 'prices' | 'orders' | 'cart' | 'log' | 'overview'>
export type LoggedEvent = Awaited<ReturnType<Shop['log']>>[number]
export type Overview = Awaited<ReturnType<Shop['overview']>>
export type { Cart, Order }

async function request<T>(address: string, data?: unknown): Promise<T> {
  const response = await fetch(`/api/${address}`, data === undefined ? undefined : {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
  const body = await response.json()
  if (!response.ok) throw new Error(body.error)
  return body
}

const server: Api = {
  execute: async (name, data) => (await request<{ events: never }>(`commands/${name}`, data)).events,
  report: (type, data) => request(`events/${type}`, data),
  inventory: () => request('views/Inventory'),
  prices: () => request('views/ChangedPrices'),
  orders: () => request('views/Orders'),
  cart: cartId => request(`views/Cart?cartId=${encodeURIComponent(cartId)}`),
  log: () => request('views/Log'),
  overview: () => request('views/Overview'),
}

const PATIENCE_MS = 10_000

async function isThere(): Promise<boolean> {
  try {
    const response = await fetch('/api/views/Inventory', { signal: AbortSignal.timeout(PATIENCE_MS) })
    // Where there are only files, the answer may be a page
    return response.ok && !!response.headers.get('content-type')?.includes('json')
  } catch {
    return false
  }
}

export const shop: Promise<{ api: Api; isLocal: boolean }> = (async () => {
  if (!import.meta.env.VITE_LOCAL && (await isThere())) return { api: server, isLocal: false }
  const { openLocalShop } = await import('./local-shop')
  return { api: await openLocalShop(), isLocal: true }
})()

const api = async () => (await shop).api

export const execute: Api['execute'] = async (name, data) => (await api()).execute(name, data)
export const report: Api['report'] = async (type, data) => (await api()).report(type, data)
export const fetchInventories = async () => (await api()).inventory()
export const fetchPrices = async () => (await api()).prices()
export const fetchOrders = async () => (await api()).orders()
export const fetchCart = async (cartId: string) => (await api()).cart(cartId)
export const fetchLog = async () => (await api()).log()
export const fetchOverview = async () => (await api()).overview()
