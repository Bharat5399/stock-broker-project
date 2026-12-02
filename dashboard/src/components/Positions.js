import React from "react";
import { useApi } from "./useApi";
import { formatMoney, pnlClass } from "../utils/format";

// Positions = what you traded today (net quantity and P&L against the live price).
const Positions = () => {
  const { data: rows, loading, error } = useApi("/api/positions", { pollMs: 5000 });

  if (loading) return <p>Loading positions...</p>;
  if (error && !rows) return <p className="loss">{error}</p>;

  if (!rows || rows.length === 0) {
    return (
      <div className="orders">
        <div className="no-orders">
          <p>No trades today. Positions appear here once you place an order.</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <h3 className="title">Positions ({rows.length})</h3>

      <div className="order-table">
        <table>
          <thead>
            <tr>
              <th>Instrument</th>
              <th>Bought</th>
              <th>Sold</th>
              <th>Net qty.</th>
              <th>Buy avg.</th>
              <th>Sell avg.</th>
              <th>LTP</th>
              <th>P&L</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.name}>
                <td>{r.name}</td>
                <td>{r.buyQty}</td>
                <td>{r.sellQty}</td>
                <td>{r.netQty}</td>
                <td>{r.buyQty ? formatMoney(r.buyAvg) : "-"}</td>
                <td>{r.sellQty ? formatMoney(r.sellAvg) : "-"}</td>
                <td>{formatMoney(r.ltp)}</td>
                <td className={pnlClass(r.pnl)}>{formatMoney(r.pnl)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
};

export default Positions;
