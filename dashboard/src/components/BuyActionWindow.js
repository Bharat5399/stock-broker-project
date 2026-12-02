import React, { useContext, useEffect, useRef, useState } from "react";

import { api, getErrorMessage } from "../utils/api";
import { formatMoney } from "../utils/format";
import GeneralContext from "./GeneralContext";

import "./BuyActionWindow.css";

// Market order window, used for both BUY and SELL.
// The server fills the order at the current market price.
const BuyActionWindow = ({ uid, mode = "BUY" }) => {
  const { closeOrderWindow, refreshData } = useContext(GeneralContext);

  const [stockQuantity, setStockQuantity] = useState("1");
  const [livePrice, setLivePrice] = useState(null);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [doneMessage, setDoneMessage] = useState("");
  const closeTimer = useRef(null);

  const isSell = mode === "SELL";

  // Show the live market price while the window is open.
  useEffect(() => {
    let alive = true;
    const load = () =>
      api
        .get("/api/market/quotes")
        .then((res) => {
          const quote = res.data.find((q) => q.symbol === uid);
          if (alive && quote) setLivePrice(quote.price);
        })
        .catch(() => {});
    load();
    const timer = setInterval(load, 3000);
    return () => {
      alive = false;
      clearInterval(timer);
      clearTimeout(closeTimer.current);
    };
  }, [uid]);

  const qty = Number(stockQuantity);
  const estimate = livePrice && Number.isInteger(qty) ? livePrice * qty : 0;

  const handleOrderClick = async () => {
    if (!Number.isInteger(qty) || qty <= 0) {
      setError("Quantity must be a whole number above 0.");
      return;
    }
    setError("");
    setSubmitting(true);
    try {
      const { data } = await api.post("/api/orders", { name: uid, qty, mode });
      setDoneMessage(data.message);
      refreshData(); // reload holdings, orders, funds...
      closeTimer.current = setTimeout(closeOrderWindow, 1800);
    } catch (err) {
      setError(getErrorMessage(err));
      setSubmitting(false);
    }
  };

  return (
    <div className="container" id="buy-window">
      <div className="regular-order">
        <h4 style={{ margin: 0 }}>
          {isSell ? "Sell" : "Buy"} {uid} <small>· Market order</small>
        </h4>
        <div className="inputs">
          <fieldset>
            <legend>Qty.</legend>
            <input
              type="number"
              name="qty"
              id="qty"
              min="1"
              step="1"
              onChange={(e) => setStockQuantity(e.target.value)}
              value={stockQuantity}
              disabled={submitting}
            />
          </fieldset>
          <fieldset>
            <legend>Market price</legend>
            <input
              type="text"
              name="price"
              id="price"
              value={livePrice ? formatMoney(livePrice) : "..."}
              readOnly
            />
          </fieldset>
        </div>
        {error && <p className="order-error">{error}</p>}
        {doneMessage && <p className="order-success">{doneMessage} ✓</p>}
      </div>

      <div className="buttons">
        <span>
          {isSell ? "Approx. proceeds" : "Approx. required"} ₹
          {formatMoney(estimate)}
        </span>
        <div>
          <button
            type="button"
            className={`btn ${isSell ? "btn-red" : "btn-blue"}`}
            onClick={handleOrderClick}
            disabled={submitting || !!doneMessage || !livePrice}
          >
            {submitting ? "Placing..." : isSell ? "Sell" : "Buy"}
          </button>
          <button
            type="button"
            className="btn btn-grey"
            onClick={closeOrderWindow}
          >
            {doneMessage ? "Close" : "Cancel"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default BuyActionWindow;
