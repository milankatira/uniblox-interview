import React, { useEffect, useMemo, useState } from 'react';
import { addToCart, checkout, generateCode, getCart, getStats, health, type CartItem } from './api';
import ProductList from './components/ProductList';
import CartView from './components/CartView';
import AdminPanel from './components/AdminPanel';

// Use a sticky random user id so each browser has its own cart
function useUserId() {
  const [id, set] = useState('');
  useEffect(() => {
    let u = localStorage.getItem('userId');
    if (!u) { u = 'u_' + Math.random().toString(36).slice(2,8); localStorage.setItem('userId', u); }
    set(u);
  }, []);
  return id;
}

// Demo catalog (you could fetch this from an API)
const products: CartItem[] = [
  { id: 'sku-1', name: 'T-Shirt',  price: 25, quantity: 1 },
  { id: 'sku-2', name: 'Jeans',    price: 60, quantity: 1 },
  { id: 'sku-3', name: 'Sneakers', price: 90, quantity: 1 },
  { id: 'sku-4', name: 'Hat',      price: 20, quantity: 1 },
];

export default function App() {
  const userId = useUserId();
  const [cart, setCart] = useState<{ items: CartItem[] }>({ items: [] });
  const [code, setCode] = useState('');
  const [message, setMessage] = useState('');
  const [h, setH] = useState<any>(null);
  const [isAddingToCart, setIsAddingToCart] = useState(false);
  const [isCheckingOut, setIsCheckingOut] = useState(false);

  useEffect(() => { (async () => setH(await health()))(); }, []);
  useEffect(() => {
    if (!userId) return;
    (async () => {
      const c = await getCart(userId);
      setCart({ items: c.items });
    })();
  }, [userId]);

  async function onAdd(item: CartItem) {
    if (!userId) return;
    setIsAddingToCart(true);
    try {
      await addToCart(userId, item);
      const c = await getCart(userId);
      setCart({ items: c.items });
    } finally {
      setIsAddingToCart(false);
    }
  }

  async function onCheckout() {
    setIsCheckingOut(true);
    try {
      const order = await checkout(userId, code || undefined);
      setMessage(`Order ${order.id} placed! Total: ${order.total} ${order.discountAmount ? `(saved ${order.discountAmount})`: ''}`);
      setCart({ items: [] });
      setCode('');
      setH(await health());
    } catch (e: any) {
      setMessage(e.message);
    } finally {
      setIsCheckingOut(false);
    }
  }

  return (
    <>
      <header>
        <h2>Ecommerce Discount Demo <span className="pill">Every Nth order gets 10% off</span></h2>
        {h && <div className="muted">Next order number: <span className="code">{h.nextOrderNumber}</span> • N = <span className="code">{h.discountEveryN}</span></div>}
      </header>
      <main>
        <div className="grid">
          <div className="card">
            <h3>Products</h3>
            <ProductList products={products} onAdd={onAdd} isAddingToCart={isAddingToCart} />
          </div>
          <div className="card">
            <h3>Cart</h3>
            <CartView items={cart.items} />
            <div className="space" />
            <div className="row">
              <input placeholder="Discount code (optional)" value={code} onChange={(e)=>setCode(e.target.value)} />
              <button className="primary" onClick={onCheckout} disabled={!cart.items.length || isCheckingOut}>Checkout</button>
            </div>
            {message && <p className="muted">{message}</p>}
          </div>
          <div className="card admin">
            <AdminPanel />
          </div>
        </div>
      </main>
    </>
  );
}
