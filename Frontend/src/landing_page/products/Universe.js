import React from "react";
import { Link } from "react-router-dom";

const partners = [
  {
    name: "Zerodha Fund House",
    logo: "https://zerodha.com/static/images/partners/zerodhafundhouse.png",
    desc: "Our asset management venture creating simple, transparent index funds to help you save for your goals.",
    url: "https://www.zerodhafundhouse.com/",
  },
  {
    name: "Streak",
    logo: "https://zerodha.com/static/images/products/streak-logo.png",
    desc: "Systematic trading platform that lets you create and backtest strategies without coding.",
    url: "https://streak.tech",
  },
  {
    name: "Sensibull",
    logo: "https://zerodha.com/static/images/products/sensibull-logo.svg",
    desc: "Options trading platform to create strategies, analyze positions, and examine open interest, FII/DII data, and more.",
    url: "https://sensibull.com",
  },
  {
    name: "smallcase",
    logo: "https://zerodha.com/static/images/products/smallcase-logo.png",
    desc: "Thematic investing platform that helps you invest in diversified baskets of stocks or ETFs.",
    url: "https://smallcase.zerodha.com",
  },
  {
    name: "Tijori",
    logo: "https://zerodha.com/static/images/partners/tijori.svg",
    desc: "Investment research platform offering detailed insights on stocks, sectors, supply chains, and more.",
    url: "https://www.tijorifinance.com/",
  },
  {
    name: "Ditto",
    logo: "https://zerodha.com/static/images/products/ditto-logo.png",
    desc: "Personalized advice on life and health insurance. No spam and no mis-selling.",
    url: "https://joinditto.in/",
  },
];

function Universe() {
  return (
    <div className="container mt-5" id="universe">
      <div className="row text-center">
        <h1>The Zerodha Universe</h1>
        <p>
          Extend your trading and investment experience even further with our
          partner platforms
        </p>

        {partners.map((p) => (
          <div className="col-md-4 p-3 mt-5" key={p.name}>
            <a
              href={p.url}
              target="_blank"
              rel="noreferrer"
              style={{ textDecoration: "none" }}
            >
              <img src={p.logo} alt={p.name} style={{ maxHeight: "40px" }} />
            </a>
            <p className="text-small text-muted mt-2">{p.desc}</p>
          </div>
        ))}

        <Link
          to="/signup"
          className="p-2 btn btn-primary fs-5 mb-5"
          style={{ width: "20%", margin: "0 auto" }}
        >
          Signup Now
        </Link>
      </div>
    </div>
  );
}

export default Universe;
