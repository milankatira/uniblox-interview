import React from 'react';
import type { CartItem } from '../api';

/** Simple product grid with "Add to cart" actions */
export default function ProductList({ products, onAdd, isAddingToCart }: { products: CartItem[]; onAdd: (i: CartItem) => void; isAddingToCart: boolean }) {
  return (
    <div className="grid">
      {products.map(p => (
        <div key={p.id} className="card" style={{ margin: 0 }}>
          <strong>{p.name}</strong>
          <div className="muted">$ {p.price}</div>
          <div className="space" />
          <button className="primary" onClick={()=>onAdd({ ...p, quantity: 1 })} disabled={isAddingToCart}>Add to cart</button>
        </div>
      ))}
    </div>
  );
}
