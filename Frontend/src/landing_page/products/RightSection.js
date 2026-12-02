import React from "react";
import { Link } from "react-router-dom";

function RightSection({ imageURL, productName, productDesription, linkTo, linkLabel }) {
  return (
    <div className="container mt-5">
      <div className="row">
        <div className="col-6 p-5 mt-5">
          <h1>{productName}</h1>
          <p>{productDesription}</p>
          {linkTo && (
            <Link to={linkTo} style={{ textDecoration: "none" }}>
              {linkLabel}{" "}
              <i className="fa fa-long-arrow-right" aria-hidden="true"></i>
            </Link>
          )}
        </div>
        <div className="col-6">
          <img src={imageURL} alt={productName} style={{ width: "100%" }} />
        </div>
      </div>
    </div>
  );
}

export default RightSection;
