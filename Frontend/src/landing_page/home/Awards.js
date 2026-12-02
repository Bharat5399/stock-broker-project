import React from "react";

const FEATURES = [
  "Watchlist with Buy and Sell",
  "Holdings with live P&L totals",
  "Open positions at a glance",
  "Complete order history",
  "Secure login and signup",
  "Your data stays private",
];

function Awards() {
  return (
    <div className="container mt-5">
      <div className="row">
        <div className="col-6 p-5">
          <img
            src="/brand/art/features.svg"
            alt="Watchlist, holdings, positions and orders"
            style={{ width: "100%" }}
          />
        </div>
        <div className="col-6 p-5 mt-5">
          <h1>Everything in one place</h1>
          <p className="mb-5">
            Axovest brings the essentials of investing together, so you spend
            less time switching tabs and more time making decisions.
          </p>
          <div className="row">
            {[FEATURES.slice(0, 3), FEATURES.slice(3)].map((group, i) => (
              <div className="col-6" key={i}>
                <ul>
                  {group.map((f) => (
                    <li key={f}>
                      <p>{f}</p>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Awards;
