import React, { useContext, useState } from "react";
import { useApi } from "./useApi";
import GeneralContext from "./GeneralContext";
import { api, getErrorMessage } from "../utils/api";
import { formatMoney, pnlClass } from "../utils/format";

const Orders = () => {
  const { refreshData } = useContext(GeneralContext);
  // Poll so pending limit orders show up as filled without a page refresh.
  const { data: orders, loading, error } = useApi("/api/orders", { pollMs: 5000 });
  const [cancelError, setCancelError] = useState("");

  const cancelOrder = async (id) => {
    setCancelError("");
    try {
      await api.post(`/api/orders/${id}/cancel`);
      refreshData();
    } catch (err) {
      setCancelError(getErrorMessage(err));
    }
  };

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
      {cancelError && <p className="loss">{cancelError}</p>}

      <div className="order-table">
        <table>
          <thead>
            <tr>
              <th>Time</th>
              <th>Type</th>
              <th>Instrument</th>
              <th>Qty.</th>
              <th>Order</th>
              <th>Price</th>
              <th>Value</th>
              <th>Status</th>
              <th>Realised P&L</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => {
              // Orders placed before limit orders existed have no type/status.
              const status = order.status || "FILLED";
              const filled = status === "FILLED";
              return (
                <tr key={order._id}>
                  <td>{new Date(order.createdAt).toLocaleString("en-IN")}</td>
                  <td style={{ color: order.mode === "BUY" ? "#4184f3" : "#df514c" }}>
                    {order.mode}
                  </td>
                  <td>{order.name}</td>
                  <td>{order.qty}</td>
                  <td>
                    {order.type === "LIMIT"
                      ? `Limit ${formatMoney(order.limitPrice)}`
                      : "Market"}
                  </td>
                  <td>{filled ? formatMoney(order.price) : "-"}</td>
                  <td>
                    {filled ? formatMoney(order.total ?? order.price * order.qty) : "-"}
                  </td>
                  <td>
                    {status}
                    {status === "PENDING" && (
                      <button
                        type="button"
                        className="cancel-order"
                        onClick={() => cancelOrder(order._id)}
                      >
                        Cancel
                      </button>
                    )}
                  </td>
                  <td className={order.pnl == null ? "" : pnlClass(order.pnl)}>
                    {order.pnl == null ? "-" : formatMoney(order.pnl)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
};

export default Orders;
