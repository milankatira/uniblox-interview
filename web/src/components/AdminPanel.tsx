import React, { useEffect, useState } from 'react';
import { generateCode, getStats } from '../api';

/** Admin panel: generate the Nth-order code and view summary stats + code ledger. */
export default function AdminPanel() {
  const [stats, setStats] = useState<any>(null);
  const [msg, setMsg] = useState('');

  async function refresh() {
    const s = await getStats();
    setStats(s);
  }
  useEffect(() => { refresh(); }, []);

  async function onGenerate() {
    setMsg('');
    try {
      const body = await generateCode(); // generateCode now throws on error
      setMsg(`Code ${body.code} generated for order #${body.issuedForOrderIndex}`);
    } catch (e: any) {
      setMsg(e.message);
    }
    refresh();
  }

  return (
    <div>
      <h3>Admin</h3>
      <div className="row">
        <button onClick={onGenerate}>Generate Nth-order code</button>
        {msg && <div className="muted">{msg}</div>}
      </div>
      <div className="space" />
      {stats && (
        <div>
          <div className="row">
            <div className="card"><strong>Orders</strong><div className="muted">{stats.ordersCount}</div></div>
            <div className="card"><strong>Items</strong><div className="muted">{stats.itemsPurchased}</div></div>
            <div className="card"><strong>Gross</strong><div className="muted">$ {stats.totalPurchaseGross.toFixed(2)}</div></div>
            <div className="card"><strong>Discounts</strong><div className="muted">$ {stats.totalDiscountAmount.toFixed(2)}</div></div>
            <div className="card"><strong>Net</strong><div className="muted">$ {stats.totalPurchaseNet.toFixed(2)}</div></div>
          </div>
          <div className="space" />
          <div className="card">
            <strong>Discount Codes</strong>
            {!stats.discountCodes.length ? <div className="muted">No codes yet.</div> : (
              <table>
                <thead><tr><th align="left">Code</th><th>For Order #</th><th>Redeemed</th><th>Discount</th><th>Redeemed Order</th><th>Created</th></tr></thead>
                <tbody>
                  {stats.discountCodes.map((d:any) => (
                    <tr key={d.code}>
                      <td><span className="code">{d.code}</span></td>
                      <td align="center">{d.issuedForOrderIndex}</td>
                      <td align="center">{d.redeemed ? 'Yes' : 'No'}</td>
                      <td align="right">{d.discountAmount ? `$ ${d.discountAmount.toFixed(2)}` : '-'}</td>
                      <td align="center">{d.redeemedOrderId || '-'}</td>
                      <td align="center">{new Date(d.createdAt).toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
