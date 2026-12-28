import { useState } from 'react'
import { report } from '../api'
import { money, PRODUCTS, productName, type Product } from '../products'
import type { Run, Seen } from '../useShop'
import ProductPicture from './ProductPicture'

function Row({ product, left, price, run }: { product: Product; left: number; price: number; run: Run }) {
  const { productId, name } = product
  const [stock, setStock] = useState<string | null>(null)
  const [cost, setCost] = useState<string | null>(null)
  const newStock = Number(stock ?? left), newPrice = Math.round(Number(cost ?? price) * 100) / 100
  const right = (typed: string | null, value: number) => typed !== null && typed !== '' && Number.isFinite(value) && value >= 0

  return (
    <li>
      <ProductPicture productId={productId} />
      <h3>{name}</h3>
      <form onSubmit={async e => { e.preventDefault(); if (await run(() => report('InventoryChanged', { productId, inventory: newStock }))) setStock(null) }}>
        <label>In stock<input type="number" min="0" step="1" value={stock ?? left} onChange={e => setStock(e.target.value)} /></label>
        <button disabled={!right(stock, newStock) || newStock === left}>Set</button>
      </form>
      <form onSubmit={async e => { e.preventDefault(); if (await run(() => report('PriceChanged', { productId, oldPrice: price, newPrice }))) setCost(null) }}>
        <label>Price in $<input type="number" min="0" step="0.01" value={cost ?? price} onChange={e => setCost(e.target.value)} /></label>
        <button disabled={!right(cost, newPrice) || newPrice === price}>Set</button>
      </form>
    </li>
  )
}

export default function OfficePage({ seen: { inventory, prices, orders }, run }: { seen: Seen; run: Run }) {
  return (
    <div className="office">
      <section>
        <h2>Stock and prices</h2>
        <p className="muted">Put something in your cart, then change its price here. The shop takes it out again by itself.</p>
        <ul className="rows">
          {PRODUCTS.map(p => <Row key={p.productId} product={p} left={inventory[p.productId] ?? 0} price={prices[p.productId] ?? p.price} run={run} />)}
        </ul>
      </section>
      <section>
        <h2>Orders</h2>
        {!orders.length && <p className="muted">None yet.</p>}
        <ul className="orders">
          {[...orders].reverse().slice(0, 20).map(order => (
            <li key={order.cartId}><span>{order.orderedProducts.map(p => productName(p.productId)).join(', ')}</span><b>{money(order.totalPrice)}</b></li>
          ))}
        </ul>
      </section>
    </div>
  )
}
