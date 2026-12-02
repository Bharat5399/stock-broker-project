import React from "react";
import { Link } from "react-router-dom";

function Stats() {
  return (
    <div className="container p-3">
      <div className="row p-5">
        <div className="col-6 p-5">
          <h1 className="fs-2 mb-5">Built to be trusted</h1>
          <h2 className="fs-4">Secure by design</h2>
          <p className="text-muted">
            Passwords are hashed with bcrypt and every session uses a signed,
            expiring JWT token. Nothing is stored in plain text.
          </p>
          <h2 className="fs-4">Your portfolio, only yours</h2>
          <p className="text-muted">
            Every account sees only its own holdings, positions and orders. The
            server checks who you are on every request.
          </p>
          <h2 className="fs-4">Fast, focused interface</h2>
          <p className="text-muted">
            A React dashboard with no clutter: watchlist, holdings, positions
            and orders, one click apart.
          </p>
          <h2 className="fs-4">Honest numbers</h2>
          <p className="text-muted">
            Totals and P&amp;L are calculated from your data, never typed in by
            hand.
          </p>
        </div>
        <div className="col-6 p-5">
          <img
            src="/brand/art/trust.svg"
            alt="Shield showing secure login"
            style={{ width: "90%" }}
          />
          <div className="text-center mt-3">
            <Link
              to="/product"
              className="mx-5"
              style={{ textDecoration: "none" }}
            >
              Explore the product{" "}
              <i className="fa fa-long-arrow-right" aria-hidden="true"></i>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Stats;
