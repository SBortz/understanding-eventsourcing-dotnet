import { useState } from 'react'
import type { LoggedEvent } from '../api'
import { money, productName } from '../products'

/** Carts have long random numbers */
const short = (id: string) => (/^[0-9a-f-]{36}$/.test(id) ? id.slice(0, 6) : id)

/** The one thing in the data that is worth reading at a glance */
function detail({ type, data }: LoggedEvent): string {
  const d = data as unknown as { productId: string; price: number; inventory: number; oldPrice: number; newPrice: number; orderedProducts: unknown[] }
  switch (type) {
    case 'ItemAdded': return `${productName(d.productId)}, ${money(d.price)}`
    case 'InventoryChanged': return `${productName(d.productId)}: ${d.inventory} in stock`
    case 'PriceChanged': return `${productName(d.productId)}: ${money(d.oldPrice)} → ${money(d.newPrice)}`
    case 'CartSubmitted': return `${d.orderedProducts.length} ordered`
    case 'ItemArchived': return 'taken out, its price has changed'
    case 'CartPublished': return 'handed over to shipping'
    default: return ''
  }
}

type Key = { name: string; value: string }

export default function EventLog({ log, cartId }: { log: LoggedEvent[]; cartId: string }) {
  const [only, setOnly] = useState<Key | null>(null)
  const shown = only ? log.filter(e => e.keys.some(k => k.name === only.name && k.value === only.value)) : log
  const say = (k: Key) => `${k.name} ${k.name === 'cart' && k.value === cartId ? 'yours' : short(k.value)}`

  return (
    <aside className="log" aria-label="Events">
      <h2>What has happened</h2>
      <p>{only
        ? <>Only <b>{say(only)}</b>. <button className="link" onClick={() => setOnly(null)}>Show all</button></>
        : 'Every click becomes an event, the latest first. Tap a key to follow one cart or one product.'}</p>
      <ol>
        {shown.map(event => (
          <li key={event.position}>
            <span className="no">{event.position}</span>
            <div>
              <b>{event.type}</b> <span>{detail(event)}</span>
              <div className="keys">{event.keys.map(k => <button key={k.name} onClick={() => setOnly(k)}>{say(k)}</button>)}</div>
            </div>
          </li>
        ))}
      </ol>
    </aside>
  )
}
