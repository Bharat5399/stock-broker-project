import React from "react";
import { Link } from "react-router-dom";

function Hero() {
  return (
    <div className="container p-5 mb-5">
      <div className="row text-center">
        <img
          src="/brand/art/hero.svg"
          alt="Axovest dashboard showing portfolio value and holdings"
          className="mb-5"
        />
        <h1 className="mt-5">Invest with purpose</h1>
        <p>
          A modern platform to track your holdings, watch the market and place
          buy and sell orders, all in one clean dashboard. Every new account
          starts with ₹1,00,000 in virtual cash.
        </p>
        <Link
          to="/signup"
          className="p-2 btn btn-primary fs-5 mb-5"
          style={{ width: "20%", minWidth: "170px", margin: "0 auto" }}
        >
          Signup Now
        </Link>
      </div>
    </div>
  );
}

export default Hero;
