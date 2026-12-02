import React from "react";
import { useAuth } from "./AuthContext";
import { useApi } from "./useApi";
import { formatMoney, formatPercent, pnlClass } from "../utils/format";

const Summary = () => {
  const { user } = useAuth();
  const { data: acc, loading, error } = useApi("/api/account", { pollMs: 5000 });

  return (
    <>
      <div className="username">
        <h6>Hi, {user?.username}!</h6>
        <hr className="divider" />
      </div>

      {loading && <p>Loading your account...</p>}
      {error && !acc && <p className="loss">{error}</p>}

      {acc && (
        <>
          <div className="section">
            <span>
              <p>Equity</p>
            </span>

            <div className="data">
              <div className="first">
                <h3>{formatMoney(acc.funds)}</h3>
                <p>Cash available</p>
              </div>
              <hr />

              <div className="second">
                <p>
                  Invested <span>{formatMoney(acc.invested)}</span>
                </p>
                <p>
                  Total equity <span>{formatMoney(acc.totalEquity)}</span>
                </p>
              </div>
            </div>
            <hr className="divider" />
          </div>

          <div className="section">
            <span>
              <p>Holdings ({acc.holdingsCount})</p>
            </span>

            <div className="data">
              <div className="first">
                <h3 className={pnlClass(acc.unrealizedPnl)}>
                  {formatMoney(acc.unrealizedPnl)}{" "}
                  <small>{formatPercent(acc.unrealizedPnlPercent)}</small>
                </h3>
                <p>P&L</p>
              </div>
              <hr />

              <div className="second">
                <p>
                  Current Value <span>{formatMoney(acc.currentValue)}</span>
                </p>
                <p>
                  Investment <span>{formatMoney(acc.invested)}</span>
                </p>
              </div>
            </div>
            <hr className="divider" />
          </div>
        </>
      )}
    </>
  );
};

export default Summary;
