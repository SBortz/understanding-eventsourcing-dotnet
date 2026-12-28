import { useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import { fetchCart, shop } from '../api';
import { getCartId } from '../cartId';
import './Navbar.css';

export default function Navbar() {
  const [itemCount, setItemCount] = useState(0);
  const [isLocal, setIsLocal] = useState(false);

  useEffect(() => {
    shop.then((opened) => setIsLocal(opened.isLocal));
    const poll = () => {
      fetchCart(getCartId())
        .then(cart => setItemCount(cart.items.length))
        .catch(() => {});
    };
    poll();
    const id = setInterval(poll, 2000);
    return () => clearInterval(id);
  }, []);

  return (
    <>
    <nav className="navbar">
      <div className="navbar-inner">
        <NavLink to="/" className="navbar-brand">
          🛒 Shopping Cart
        </NavLink>
        <div className="navbar-links">
          <NavLink to="/" className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'} end>
            Info
          </NavLink>
          <NavLink to="/catalog" className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}>
            Catalog
          </NavLink>
          <NavLink to="/cart" className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}>
            Cart{itemCount > 0 ? ` (${itemCount})` : ''}
          </NavLink>

          <span className="nav-separator" />

          <NavLink to="/admin" className={({ isActive }) => isActive ? 'nav-item demo active' : 'nav-item demo'}>
            Admin
          </NavLink>
          <NavLink to="/events" className={({ isActive }) => isActive ? 'nav-item demo active' : 'nav-item demo'}>
            Events
          </NavLink>
          <NavLink to="/state" className={({ isActive }) => isActive ? 'nav-item demo active' : 'nav-item demo'}>
            State Views
          </NavLink>
        </div>
      </div>
    </nav>
    {isLocal && (
      <p className="local-notice">
        This shop runs in your browser. There is no server, and nobody else sees your orders.
      </p>
    )}
    </>
  );
}
