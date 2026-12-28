import { useEffect, useRef, useState } from 'react'
import { execute } from '../api'
import { generateItemId, getCartId, resetCartId } from '../cartId'
import { money, PRODUCTS, productName } from '../products'
import type { Run, Seen } from '../useShop'
import ProductPicture from './ProductPicture'

const AT_MOST = 3

export default function ShopPage({ seen, run }: { seen: Seen; run: Run }) {
  const [busy, setBusy] = useState(false)
  const [ordered, setOrdered] = useState(false)
  const { inventory, prices, cart, log } = seen
  const cartId = getCartId()

  // As long as the cart is out of sight, a button leads there
  const section = useRef<HTMLElement>(null)
  const [inSight, setInSight] = useState(true)
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setInSight(entry.isIntersecting), { rootMargin: '0px 0px -120px' })
    observer.observe(section.current!)
    return () => observer.disconnect()
  }, [])

  const act = async (work: () => Promise<unknown>) => {
    setBusy(true)
    const done = await run(work)
    setBusy(false)
    return done
  }
  const add = (productId: string, price: number) => {
    setOrdered(false)
    return act(() => execute('AddItem', { cartId, itemId: generateItemId(), productId, price }))
  }
  const order = async () => {
    const orderedProducts = cart.items.map(({ productId, price }) => ({ productId, totalPrice: price }))
    const done = await act(async () => {
      await execute('SubmitCart', { cartId, orderedProducts })
      resetCartId()
    })
    setOrdered(done)
  }
  const last = log.find(e => (e.data as { cartId?: string }).cartId === cartId)

  return (
    <div className="shop">
      <ul className="products">
        {PRODUCTS.map(({ productId, name, description, price: before }) => {
          const price = prices[productId] ?? before, left = inventory[productId] ?? 0
          return (
            <li key={productId}>
              <ProductPicture productId={productId} />
              <h3>{name}</h3>
              <p>{description}</p>
              <p className="price"><b>{money(price)}</b>{price !== before && <s>{money(before)}</s>}<span className={left ? left <= 5 ? 'few' : '' : 'none'}>{left ? `${left} left` : 'Sold out'}</span></p>
              <button disabled={busy || !left || cart.items.length >= AT_MOST} onClick={() => add(productId, price)}>Add to cart</button>
            </li>
          )
        })}
      </ul>
      <section className="cart" aria-label="Your cart" ref={section}>
        <h2>Your cart</h2>
        {ordered && <p className="good" role="status">Ordered. It is on its way.</p>}
        {last?.type === 'ItemArchived' && <p className="bad" role="status">A price has changed, so the shop took that item out.</p>}
        {!cart.items.length && !ordered && <p className="muted">Nothing in it yet.</p>}
        <ul>
          {cart.items.map(({ itemId, productId, price }) => (
            <li key={itemId}>
              <span>{productName(productId)}</span><span>{money(price)}</span>
              <button className="link" disabled={busy} aria-label={`Remove ${productName(productId)}`} onClick={() => act(() => execute('RemoveItem', { cartId, itemId }))}>Remove</button>
            </li>
          ))}
        </ul>
        {cart.items.length > 0 && <>
          <p className="total"><span>Total</span><b>{money(cart.totalPrice)}</b></p>
          <button disabled={busy} onClick={order}>Order</button>
          <button className="quiet" disabled={busy} onClick={() => act(() => execute('ClearCart', { cartId }))}>Empty the cart</button>
        </>}
        {cart.items.length >= AT_MOST && <p className="muted">That is all it holds: three items.</p>}
      </section>
      {cart.items.length > 0 && !inSight && (
        <button className="to-cart" onClick={() => section.current!.scrollIntoView({ block: 'center' })}>Your cart: {cart.items.length}, {money(cart.totalPrice)}</button>
      )}
    </div>
  )
}
