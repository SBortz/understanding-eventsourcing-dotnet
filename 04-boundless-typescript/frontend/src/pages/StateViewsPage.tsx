import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { fetchOverview, type Overview } from '../api';

export default function StateViewsPage() {
  const [state, setState] = useState<Overview | null>(null);
  const [loading, setLoading] = useState(true);
  const [cartFilter, setCartFilter] = useState<'all' | 'active'>('active');

  const refresh = useCallback(async (initial = false) => {
    if (initial) setLoading(true);
    try {
      setState(await fetchOverview());
    } catch {
      // ignore
    } finally {
      if (initial) setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh(true);
    const interval = setInterval(() => refresh(), 2000);
    return () => clearInterval(interval);
  }, [refresh]);

  if (loading || !state) {
    return <div className="page"><p>Loading...</p></div>;
  }

  return (
    <div className="page" style={{ maxWidth: 1100 }}>
      <h1>📊 State Views</h1>
      <p className="subtitle">
        All of them made from <strong>{state.totalEvents}</strong> events
      </p>

      <div className="explorer-tabs">
        <div style={{ flex: 1 }} />
        <button className="explorer-refresh" onClick={() => refresh()}>
          🔄 Refresh
        </button>
      </div>

      <div className="state-grid">
        {/* Cart per cart */}
        <div className="state-card wide">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <h3 style={{ margin: 0 }}>🛒 Cart ({state.carts.length}{state.totalCarts > state.carts.length ? ` of ${state.totalCarts}` : ''} in total)</h3>
            <div className="cart-filter-toggle">
              <button
                className={`cart-filter-btn ${cartFilter === 'all' ? 'active' : ''}`}
                onClick={() => setCartFilter('all')}
              >All</button>
              <button
                className={`cart-filter-btn ${cartFilter === 'active' ? 'active' : ''}`}
                onClick={() => setCartFilter('active')}
              >Active</button>
            </div>
          </div>
          {state.carts.length === 0 ? (
            <p className="state-empty">No carts yet</p>
          ) : (
            <div className="cart-views">
              {state.carts
                .filter((cart) => cartFilter === 'all' || !cart.isSubmitted)
                .map(({ cartId, ...cart }) => (
                <div className={`cart-view-card ${cart.isSubmitted ? 'submitted' : ''}`} key={cartId}>
                  <div className="cart-view-header">
                    <Link to={`/cart/${cartId}`} className="cart-view-id cart-view-link">{cartId.substring(0, 12)}…</Link>
                    {cart.isSubmitted && <span className="cart-status submitted">✅ Submitted</span>}
                    {!cart.isSubmitted && cart.items.length > 0 && <span className="cart-status active">Active</span>}
                    {!cart.isSubmitted && cart.items.length === 0 && <span className="cart-status empty">Empty</span>}
                    <span className="cart-view-total">${cart.totalPrice.toFixed(2)}</span>
                  </div>
                  {cart.items.length > 0 && (
                    <div className="cart-view-items">
                      {cart.items.map((item) => (
                        <div className="cart-view-item" key={item.itemId}>
                          <span className="cart-view-emoji">{item.image || '📦'}</span>
                          <span className="cart-view-product">{item.description || item.productId}</span>
                          <span className="cart-view-price">${item.price.toFixed(2)}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Inventories */}
        <div className="state-card">
          <h3>📦 Inventory</h3>
          {Object.keys(state.inventory).length === 0 ? (
            <p className="state-empty">No inventory data</p>
          ) : (
            <div className="state-table">
              {Object.entries(state.inventory).map(([productId, count]) => (
                <div className="state-row" key={productId}>
                  <span className="state-key">{productId}</span>
                  <span className={`state-value ${count <= 0 ? 'danger' : count <= 5 ? 'warn' : ''}`}>
                    {count}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Prices */}
        <div className="state-card">
          <h3>💰 ChangedPrices</h3>
          {Object.keys(state.prices).length === 0 ? (
            <p className="state-empty">No price changes</p>
          ) : (
            <div className="state-table">
              {Object.entries(state.prices).map(([productId, price]) => (
                <div className="state-row" key={productId}>
                  <span className="state-key">{productId}</span>
                  <span className="state-value">${price.toFixed(2)}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Orders */}
        <div className="state-card wide">
          <h3>📋 Orders ({state.orders.length}{state.totalOrders > state.orders.length ? ` of ${state.totalOrders}` : ''})</h3>
          {state.orders.length === 0 ? (
            <p className="state-empty">No orders yet</p>
          ) : (
            <div className="cart-views">
              {state.orders.map((order, i) => (
                <div className="cart-view-card submitted" key={i}>
                  <div className="cart-view-header">
                    <Link to={`/cart/${order.cartId}`} className="cart-view-id cart-view-link">{order.cartId.substring(0, 12)}…</Link>
                    <span className="cart-status submitted">✅ Submitted</span>
                    <span className="cart-view-total">${order.totalPrice.toFixed(2)}</span>
                  </div>
                  {order.orderedProducts && order.orderedProducts.length > 0 && (
                    <div className="cart-view-items">
                      {order.orderedProducts.map((p, j) => (
                        <div className="cart-view-item" key={j}>
                          <span className="cart-view-emoji">📦</span>
                          <span className="cart-view-product">{p.productId}</span>
                          <span className="cart-view-price">${p.totalPrice.toFixed(2)}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
