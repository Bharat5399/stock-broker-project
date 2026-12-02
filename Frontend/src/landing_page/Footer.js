import React from "react";
import { Link } from "react-router-dom";
import Logo from "./Logo";

function Footer() {
  return (
    <footer style={{ backgroundColor: "rgb(250, 250, 250)" }}>
      <div className="container border-top mt-5">
        <div className="row mt-5">
          <div className="col">
            <Logo height={34} />
            <p className="mt-3">
              &copy; 2026 Axovest. A portfolio project by Bharat.
            </p>
          </div>
          <div className="col">
            <p>Company</p>
            <Link to="/about">About</Link>
            <br />
            <Link to="/product">Products</Link>
            <br />
            <Link to="/pricing">Pricing</Link>
            <br />
          </div>
          <div className="col">
            <p>Support</p>
            <Link to="/support">Contact</Link>
            <br />
            <Link to="/pricing">List of charges</Link>
            <br />
          </div>
          <div className="col">
            <p>Account</p>
            <Link to="/signup">Open an account</Link>
            <br />
            <Link to="/login">Log in</Link>
            <br />
            <a
              href="https://github.com/Bharat5399/stock-broker-project"
              target="_blank"
              rel="noreferrer"
            >
              Source code
            </a>
            <br />
          </div>
        </div>
        <div className="mt-5 text-muted" style={{ fontSize: "14px" }}>
          <p>
            Axovest is a demonstration project created for learning and
            portfolio purposes. It is not a registered broker, is not
            affiliated with any exchange, depository or regulator, does not
            connect to real markets and cannot hold or move real money. All
            prices, holdings and figures shown are sample data.
          </p>
          <p>
            Nothing on this site is investment advice. Investments in
            securities markets are subject to market risks; read all the
            related documents carefully before investing in a real brokerage.
          </p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
