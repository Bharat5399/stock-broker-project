import React, { useEffect, useState } from "react";

import Menu from "./Menu";
import { api } from "../utils/api";
import { formatMoney, formatPercent, pnlClass } from "../utils/format";

const TopBar = () => {
  const [indices, setIndices] = useState([]);

  useEffect(() => {
    let alive = true;
    const load = () =>
      api
        .get("/api/market/indices")
        .then((res) => alive && setIndices(res.data))
        .catch(() => {});
    load();
    const timer = setInterval(load, 5000);
    return () => {
      alive = false;
      clearInterval(timer);
    };
  }, []);

  return (
    <div className="topbar-container">
      <div className="indices-container">
        {indices.map((idx) => (
          <div key={idx.symbol} className={idx.symbol === "SENSEX" ? "sensex" : "nifty"}>
            <p className="index">{idx.symbol}</p>
            <p className="index-points">{formatMoney(idx.price)}</p>
            <p className={`percent ${pnlClass(idx.change)}`}>
              {formatPercent(idx.changePercent)}
            </p>
          </div>
        ))}
      </div>

      <Menu />
    </div>
  );
};

export default TopBar;
