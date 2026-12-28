import { useCallback, useEffect, useState } from 'react'
import { fetchCart, fetchInventories, fetchLog, fetchOrders, fetchPrices, shop, type Cart, type LoggedEvent, type Order } from './api'
import { getCartId } from './cartId'

export interface Seen {
  isLocal: boolean
  inventory: Record<string, number>
  prices: Record<string, number>
  cart: Cart
  orders: Order[]
  log: LoggedEvent[]
}

async function look(): Promise<Seen> {
  const { isLocal } = await shop
  const [inventory, prices, cart, orders, log] = await Promise.all([fetchInventories(), fetchPrices(), fetchCart(getCartId()), fetchOrders(), fetchLog()])
  return { isLocal, inventory, prices, cart, orders, log }
}

/** Everything the pages show. On a server others change things too, so it looks again every few seconds */
export function useShop() {
  const [seen, setSeen] = useState<Seen | null>(null)
  const [problem, setProblem] = useState('')

  const refresh = useCallback(() => look().then(setSeen, () => setProblem('The shop does not answer right now.')), [])
  useEffect(() => {
    look().then(setSeen, () => setProblem('The shop does not answer right now.'))
    const timer = setInterval(async () => { if (!(await shop).isLocal && !document.hidden) refresh() }, 3000)
    return () => clearInterval(timer)
  }, [refresh])

  /** Does something, and shows what became of it. When the shop says no, it says why */
  const run = useCallback(async (work: () => Promise<unknown>): Promise<boolean> => {
    setProblem('')
    try {
      await work()
      return true
    } catch (error) {
      setProblem(error instanceof Error ? error.message : 'That did not work')
      return false
    } finally {
      await refresh()
    }
  }, [refresh])

  return { seen, problem, run }
}
export type Run = ReturnType<typeof useShop>['run']
