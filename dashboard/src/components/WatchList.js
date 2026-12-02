import React, { useState, useContext, useEffect } from "react";

import GeneralContext from "./GeneralContext";
import { api } from "../utils/api";
import { formatMoney, formatPercent } from "../utils/format";
import { addToHistory } from "../utils/priceHistory";

import { Tooltip, Grow } from "@mui/material";

import {
  BarChartOutlined,
  KeyboardArrowDown,
  KeyboardArrowUp,
  MoreHoriz,
} from "@mui/icons-material";

import { DoughnutChart } from "./DoughnoutChart";
import PriceChart from "./PriceChart";

const COLORS = [
  "255, 99, 132",
  "54, 162, 235",
  "255, 206, 86",
  "75, 192, 192",
  "153, 102, 255",
  "255, 159, 64",
];

const WatchList = () => {
  const [quotes, setQuotes] = useState([]);
  const [search, setSearch] = useState("");
  const [history, setHistory] = useState({}); // symbol -> [{ time, price }]
  const [chartSymbol, setChartSymbol] = useState(null);

  // Live prices: refresh every 3 seconds.
  useEffect(() => {
    let alive = true;
    const load = () =>
      api
        .get("/api/market/quotes")
        .then((res) => {
          if (!alive) return;
          const time = new Date().toLocaleTimeString("en-IN", { hour12: false });
          setQuotes(res.data);
          setHistory((old) => addToHistory(old, res.data, time));
        })
        .catch(() => {});
    load();
    const timer = setInterval(load, 3000);
    return () => {
      alive = false;
      clearInterval(timer);
    };
  }, []);

  const visible = quotes.filter((q) =>
    q.symbol.toLowerCase().includes(search.trim().toLowerCase())
  );

  const data = {
    labels: visible.map((q) => q.symbol),
    datasets: [
      {
        label: "Price",
        data: visible.map((q) => q.price),
        backgroundColor: visible.map((_, i) => `rgba(${COLORS[i % COLORS.length]}, 0.5)`),
        borderColor: visible.map((_, i) => `rgba(${COLORS[i % COLORS.length]}, 1)`),
        borderWidth: 1,
      },
    ],
  };

  return (
    <div className="watchlist-container">
      <div className="search-container">
        <input
          type="text"
          name="search"
          id="search"
          placeholder="Search eg: infy, tcs, itc"
          className="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <span className="counts"> {visible.length} / 50</span>
      </div>

      {chartSymbol && (
        <PriceChart
          symbol={chartSymbol}
          points={history[chartSymbol] || []}
          onClose={() => setChartSymbol(null)}
        />
      )}

      <ul className="list">
        {visible.map((stock) => (
          <WatchListItem stock={stock} key={stock.symbol} onShowChart={setChartSymbol} />
        ))}
      </ul>

      {visible.length > 0 && <DoughnutChart data={data} />}
    </div>
  );
};

export default WatchList;

const WatchListItem = ({ stock, onShowChart }) => {
  const [showWatchlistActions, setShowWatchlistActions] = useState(false);

  return (
    <li
      onMouseEnter={() => setShowWatchlistActions(true)}
      onMouseLeave={() => setShowWatchlistActions(false)}
    >
      <div className="item">
        <p className={stock.isDown ? "down" : "up"}>{stock.symbol}</p>
        <div className="itemInfo">
          <span className="percent">{formatPercent(stock.changePercent)}</span>
          {stock.isDown ? (
            <KeyboardArrowDown className="down" />
          ) : (
            <KeyboardArrowUp className="up" />
          )}
          <span className="price">{formatMoney(stock.price)}</span>
        </div>
      </div>
      {showWatchlistActions && <WatchListActions stock={stock} onShowChart={onShowChart} />}
    </li>
  );
};

const WatchListActions = ({ stock, onShowChart }) => {
  const { openOrderWindow } = useContext(GeneralContext);

  return (
    <span className="actions">
      <span>
        <Tooltip title="Buy" placement="top" arrow TransitionComponent={Grow}>
          <button className="buy" onClick={() => openOrderWindow(stock.symbol, "BUY")}>
            Buy
          </button>
        </Tooltip>
        <Tooltip title="Sell" placement="top" arrow TransitionComponent={Grow}>
          <button className="sell" onClick={() => openOrderWindow(stock.symbol, "SELL")}>
            Sell
          </button>
        </Tooltip>
        <Tooltip title="Price chart" placement="top" arrow TransitionComponent={Grow}>
          <button className="action" onClick={() => onShowChart(stock.symbol)}>
            <BarChartOutlined className="icon" />
          </button>
        </Tooltip>
        <Tooltip title="More" placement="top" arrow TransitionComponent={Grow}>
          <button className="action">
            <MoreHoriz className="icon" />
          </button>
        </Tooltip>
      </span>
    </span>
  );
};
