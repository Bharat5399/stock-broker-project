import React from "react";
import { useApi } from "./useApi";
import { formatMoney, pnlClass } from "../utils/format";

const Orders = () => {
  const { data: orders, loading, error } = useApi("/api/orders");

  if (loading) return <p>Loading orders...</p>;
  if (error && !orders) return <p className="loss">{error}</p>;

  if (!orders || orders.length === 0) {
    return (
      <div className="orders">
        <div className="no-orders">
          <p>
            You haven't placed any orders yet. Hover over a stock in the
            watchlist and click Buy.
          </p>
        </div>
      </div>
    );
  }

  return (
    <>
      <h3 className="title">Orders ({orders.length})</h3>

      <div className="order-table">
        <table>
          <thead>
            <tr>
              <th>Time</th>
              <th>Type</th>
              <th>Instrument</th>
              <th>Qty.</th>
              <th>Price</th>
              <th>Value</th>
              <th>Realised P&L</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => (
              <tr key={order._id}>
                <td>{new Date(order.createdAt).toLocaleString("en-IN")}</td>
                <td style={{ color: order.mode === "BUY" ? "#4184f3" : "#df514c" }}>
                  {order.mode}
                </td>
                <td>{order.name}</td>
                <td>{order.qty}</td>
                <td>{formatMoney(order.price)}</td>
                <td>{formatMoney(order.total ?? order.price * order.qty)}</td>
                <td className={order.pnl == null ? "" : pnlClass(order.pnl)}>
                  {order.pnl == null ? "-" : formatMoney(order.pnl)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
};

export default Orders;
