import React, { useContext, useEffect, useRef, useState } from "react";

import { api, getErrorMessage } from "../utils/api";
import { formatMoney } from "../utils/format";
import GeneralContext from "./GeneralContext";

import "./BuyActionWindow.css";

// Order window, used for both BUY and SELL.
// MARKET: the server fills the order now, at the current price.
// LIMIT: the order waits until the price reaches the limit price.
const BuyActionWindow = ({ uid, mode = "BUY" }) => {
  const { closeOrderWindow, refreshData } = useContext(GeneralContext);

  const [stockQuantity, setStockQuantity] = useState("1");
  const [livePrice, setLivePrice] = useState(null);
  const [orderType, setOrderType] = useState("MARKET");
  const [limitPrice, setLimitPrice] = useState("");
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

  const isLimit = orderType === "LIMIT";
  const qty = Number(stockQuantity);
  const unitPrice = isLimit ? Number(limitPrice) : livePrice;
  const estimate = unitPrice && Number.isInteger(qty) ? unitPrice * qty : 0;

  const chooseType = (type) => {
    setOrderType(type);
    // Start the limit price at the current price, so the user only nudges it.
    if (type === "LIMIT" && !limitPrice && livePrice) setLimitPrice(String(livePrice));
  };

  const handleOrderClick = async () => {
    if (!Number.isInteger(qty) || qty <= 0) {
      setError("Quantity must be a whole number above 0.");
      return;
    }
    if (isLimit && !(Number(limitPrice) > 0)) {
      setError("Enter a limit price above 0.");
      return;
    }
    setError("");
    setSubmitting(true);
    try {
      const order = { name: uid, qty, mode, type: orderType };
      if (isLimit) order.limitPrice = Number(limitPrice);
      const { data } = await api.post("/api/orders", order);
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
          {isSell ? "Sell" : "Buy"} {uid}
        </h4>
        <div className="order-type">
          <label>
            <input
              type="radio"
              name="orderType"
              checked={!isLimit}
              onChange={() => chooseType("MARKET")}
              disabled={submitting}
            />
            Market
          </label>
          <label>
            <input
              type="radio"
              name="orderType"
              checked={isLimit}
              onChange={() => chooseType("LIMIT")}
              disabled={submitting}
            />
            Limit
          </label>
        </div>
        <div className="inputs">
          <fieldset>
            <legend>Qty.</legend>
            <input
              type="number"
              name="qty"
              id="qty"
              aria-label="Quantity"
              min="1"
              step="1"
              onChange={(e) => setStockQuantity(e.target.value)}
              value={stockQuantity}
              disabled={submitting}
            />
          </fieldset>
          {isLimit ? (
            <fieldset>
              <legend>Limit price</legend>
              <input
                type="number"
                name="limitPrice"
                id="limitPrice"
                aria-label="Limit price"
                min="0"
                step="0.05"
                onChange={(e) => setLimitPrice(e.target.value)}
                value={limitPrice}
                disabled={submitting}
              />
            </fieldset>
          ) : (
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
          )}
        </div>
        {error && <p className="order-error">{error}</p>}
        {isLimit && livePrice && (
          <p className="order-hint">
            Now {formatMoney(livePrice)}. {isSell ? "Sells" : "Buys"} when the price is{" "}
            {isSell ? "at or above" : "at or below"} your limit.
          </p>
        )}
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
