import React from "react";
import { Link } from "react-router-dom";

const REPO_URL = "https://github.com/Bharat5399/stock-broker-project";

function Education() {
  return (
    <div className="container mt-5">
      <div className="row">
        <div className="col-6">
          <img
            src="/brand/art/opensource.svg"
            alt="Code editor window"
            style={{ width: "70%" }}
          />
        </div>
        <div className="col-6">
          <h1 className="mb-3 fs-2">Open source and easy to run</h1>
          <p>
            Read the code, run it on your own machine, or build on top of it.
            The whole project, frontend, dashboard and API, is public.
          </p>
          <a
            href={REPO_URL}
            target="_blank"
            rel="noreferrer"
            style={{ textDecoration: "none" }}
          >
            View on GitHub{" "}
            <i className="fa fa-long-arrow-right" aria-hidden="true"></i>
          </a>
          <p className="mt-5">
            Built with React, Node.js, Express and MongoDB. See how the pieces
            fit together.
          </p>
          <Link to="/product#stack" style={{ textDecoration: "none" }}>
            See the tech stack{" "}
            <i className="fa fa-long-arrow-right" aria-hidden="true"></i>
          </Link>
        </div>
      </div>
    </div>
  );
}

export default Education;
