import React, { useMemo } from 'react';
import type { CartItem } from '../api';

/** Shows line items and subtotal. Discount is computed on the server at checkout. */
export default function CartView({ items }: { items: CartItem[] }) {
  const subtotal = useMemo(()=> items.reduce((s,i)=> s + i.price*i.quantity, 0), [items]);
  return (
    <div>
      {!items.length ? <div className="muted">Your cart is empty.</div> : (
        <table>
          <thead>
            <tr><th align="left">Item</th><th>Qty</th><th>Price</th><th align="right">Line</th></tr>
          </thead>
          <tbody>
            {items.map(it => (
              <tr key={it.id}>
                <td>{it.name}</td>
                <td align="center">{it.quantity}</td>
                <td align="center">$ {it.price}</td>
                <td align="right">$ {(it.price*it.quantity).toFixed(2)}</td>
              </tr>
            ))}
            <tr><td colSpan={3} align="right"><strong>Subtotal</strong></td><td align="right"><strong>$ {subtotal.toFixed(2)}</strong></td></tr>
          </tbody>
        </table>
      )}
    </div>
  );
}
