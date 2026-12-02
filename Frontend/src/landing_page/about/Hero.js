import React from "react";

function Hero() {
  return (
    <div className="container">
      <div className="row p-5 mt-5 mb-5">
        <h1 className="fs-2 text-center">
          Investing should feel clear, calm and in your control.
          <br />
          That is the idea behind Axovest.
        </h1>
      </div>

      <div
        className="row p-5 mt-5 border-top text-muted"
        style={{ lineHeight: "1.8", fontSize: "1.2em" }}
      >
        <div className="col-6 p-5">
          <p>
            Axovest is a full-stack stock trading platform designed and built
            as a portfolio project. It brings a watchlist, holdings, positions
            and orders into one focused dashboard.
          </p>
          <p>
            The name joins <em>axis</em> and <em>invest</em>: every good
            decision pivots on a clear axis, and for an investor that axis is
            their goals.
          </p>
        </div>
        <div className="col-6 p-5">
          <p>
            Under the hood it is a React landing site, a React dashboard and a
            Node.js and Express API backed by MongoDB, with secure
            authentication and per-user data.
          </p>
          <p>
            Axovest is a demonstration project. It does not connect to real
            markets and cannot move real money.
          </p>
        </div>
      </div>
    </div>
  );
}

export default Hero;
