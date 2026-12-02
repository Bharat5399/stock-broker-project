import React, { useContext } from "react";
import { VerticalGraph } from "./VerticalGraph";
import GeneralContext from "./GeneralContext";
import { useApi } from "./useApi";
import { formatMoney, formatPercent, pnlClass } from "../utils/format";

const Holdings = () => {
  const { openOrderWindow } = useContext(GeneralContext);
  // Prices and P&L are calculated by the server; refresh every 5 seconds.
  const { data: rows, loading, error } = useApi("/api/holdings", { pollMs: 5000 });

  if (loading) return <p>Loading holdings...</p>;
  if (error && !rows) return <p className="loss">{error}</p>;

  if (!rows || rows.length === 0) {
    return (
      <div className="orders">
        <div className="no-orders">
          <p>
            You don't hold any stocks yet. Hover over a stock in the watchlist
            and click Buy to place your first order.
          </p>
        </div>
      </div>
    );
  }

  const invested = rows.reduce((s, r) => s + r.invested, 0);
  const current = rows.reduce((s, r) => s + r.currentValue, 0);
  const pnl = current - invested;
  const pnlPercent = invested ? (pnl / invested) * 100 : 0;

  const data = {
    labels: rows.map((r) => r.name),
    datasets: [
      {
        label: "Current value (₹)",
        data: rows.map((r) => r.currentValue),
        backgroundColor: "rgba(16, 185, 129, 0.5)",
      },
    ],
  };

  const [investWhole, investDec] = formatMoney(invested).split(".");
  const [currentWhole, currentDec] = formatMoney(current).split(".");

  return (
    <>
      <h3 className="title">Holdings ({rows.length})</h3>

      <div className="order-table">
        <table>
          <thead>
            <tr>
              <th>Instrument</th>
              <th>Qty.</th>
              <th>Avg. cost</th>
              <th>LTP</th>
              <th>Cur. val</th>
              <th>P&L</th>
              <th>Net chg.</th>
              <th>Day chg.</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r._id}>
                <td>{r.name}</td>
                <td>{r.qty}</td>
                <td>{formatMoney(r.avg)}</td>
                <td>{formatMoney(r.ltp)}</td>
                <td>{formatMoney(r.currentValue)}</td>
                <td className={pnlClass(r.pnl)}>{formatMoney(r.pnl)}</td>
                <td className={pnlClass(r.pnl)}>{formatPercent(r.pnlPercent)}</td>
                <td className={pnlClass(r.dayChangePercent)}>
                  {formatPercent(r.dayChangePercent)}
                </td>
                <td>
                  <button
                    className="btn btn-red"
                    style={{ border: "none", cursor: "pointer", padding: "2px 10px" }}
                    onClick={() => openOrderWindow(r.name, "SELL")}
                  >
                    Sell
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="row">
        <div className="col">
          <h5>
            {investWhole}.<span>{investDec}</span>
          </h5>
          <p>Total investment</p>
        </div>
        <div className="col">
          <h5>
            {currentWhole}.<span>{currentDec}</span>
          </h5>
          <p>Current value</p>
        </div>
        <div className="col">
          <h5 className={pnlClass(pnl)}>
            {formatMoney(pnl)} ({formatPercent(pnlPercent)})
          </h5>
          <p>P&L</p>
        </div>
      </div>
      <VerticalGraph data={data} />
    </>
  );
};

export default Holdings;
