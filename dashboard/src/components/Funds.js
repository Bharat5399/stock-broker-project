import React, { useContext, useState } from "react";
import { api, getErrorMessage } from "../utils/api";
import { useApi } from "./useApi";
import GeneralContext from "./GeneralContext";
import { formatMoney, pnlClass } from "../utils/format";

const Funds = () => {
  const { refreshData } = useContext(GeneralContext);
  const { data: acc, loading, error } = useApi("/api/account", { pollMs: 5000 });
  const [amount, setAmount] = useState("10000");
  const [message, setMessage] = useState("");
  const [failed, setFailed] = useState(false);

  const addFunds = async () => {
    setMessage("");
    try {
      await api.post("/api/account/funds", { amount: Number(amount) });
      setFailed(false);
      setMessage("Funds added to your demo account.");
      refreshData();
    } catch (err) {
      setFailed(true);
      setMessage(getErrorMessage(err));
    }
  };

  if (loading) return <p>Loading funds...</p>;
  if (error && !acc) return <p className="loss">{error}</p>;

  return (
    <>
      <div className="funds">
        <p>Add virtual cash to your demo account (no real money involved)</p>
        <input
          type="number"
          min="100"
          step="100"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          style={{ width: "110px", marginRight: "10px", padding: "4px" }}
        />
        <button
          className="btn btn-green"
          style={{ border: "none", cursor: "pointer" }}
          onClick={addFunds}
        >
          Add funds
        </button>
      </div>
      {message && <p className={failed ? "loss" : "profit"}>{message}</p>}

      <div className="row">
        <div className="col">
          <span>
            <p>Equity</p>
          </span>

          <div className="table">
            <div className="data">
              <p>Cash available</p>
              <p className="imp colored">{formatMoney(acc.funds)}</p>
            </div>
            <div className="data">
              <p>Invested in stocks</p>
              <p className="imp">{formatMoney(acc.invested)}</p>
            </div>
            <div className="data">
              <p>Current holdings value</p>
              <p className="imp">{formatMoney(acc.currentValue)}</p>
            </div>
            <hr />
            <div className="data">
              <p>Total equity (cash + holdings)</p>
              <p className="imp">{formatMoney(acc.totalEquity)}</p>
            </div>
            <div className="data">
              <p>Starting balance</p>
              <p>{formatMoney(acc.startingFunds)}</p>
            </div>
            <hr />
            <div className="data">
              <p>Unrealised P&L</p>
              <p className={pnlClass(acc.unrealizedPnl)}>{formatMoney(acc.unrealizedPnl)}</p>
            </div>
            <div className="data">
              <p>Realised P&L</p>
              <p className={pnlClass(acc.realizedPnl)}>{formatMoney(acc.realizedPnl)}</p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Funds;
