import React from "react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
} from "chart.js";
import { Line } from "react-chartjs-2";
import { formatMoney } from "../utils/format";

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Tooltip);

const options = {
  animation: false, // new points arrive every 3 seconds, animating each one looks jumpy
  plugins: {
    legend: { display: false },
    tooltip: {
      callbacks: { label: (ctx) => `₹${formatMoney(ctx.parsed.y)}` },
    },
  },
  scales: {
    x: { ticks: { maxTicksLimit: 4 } },
  },
};

// Line chart of the prices the watchlist has collected for one stock.
const PriceChart = ({ symbol, points, onClose }) => {
  const first = points[0]?.price;
  const last = points[points.length - 1]?.price;
  const color = last >= first ? "rgb(103, 201, 136)" : "rgb(223, 73, 73)";

  const data = {
    labels: points.map((p) => p.time),
    datasets: [
      {
        label: symbol,
        data: points.map((p) => p.price),
        borderColor: color,
        borderWidth: 2,
        pointRadius: 0,
        tension: 0.2,
      },
    ],
  };

  return (
    <div className="price-chart">
      <div className="price-chart-header">
        <p>
          {symbol} · last {points.length} prices
        </p>
        <button type="button" onClick={onClose}>
          Close
        </button>
      </div>
      {points.length < 2 ? (
        <p className="price-chart-empty">
          Collecting prices, a new one arrives every 3 seconds...
        </p>
      ) : (
        <Line data={data} options={options} />
      )}
    </div>
  );
};

export default PriceChart;
