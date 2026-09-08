import React from "react";

function LeftSection({
  imageURL,
  productName,
  productDesription,
  tryDemo,
  learnMore,
  googlePlay,
  appStore,
}) {
  return (
    <div className="container mt-5">
      <div className="row">
        <div className="col-6">
          <img src={imageURL} alt={productName} style={{ width: "100%" }} />
        </div>
        <div className="col-6 p-5 mt-5">
          <h1>{productName}</h1>
          <p>{productDesription}</p>
          <div>
            {tryDemo && (
              <a href={tryDemo} target="_blank" rel="noreferrer">
                Try Demo
              </a>
            )}
            {learnMore && (
              <a
                href={learnMore}
                target="_blank"
                rel="noreferrer"
                style={{ marginLeft: tryDemo ? "50px" : "0" }}
              >
                Learn More
              </a>
            )}
          </div>
          {(googlePlay || appStore) && (
            <div className="mt-3">
              {googlePlay && (
                <a href={googlePlay} target="_blank" rel="noreferrer">
                  <img
                    src="https://zerodha.com/static/images/google-play-badge.svg"
                    alt="Get it on Google Play"
                    style={{ width: "150px" }}
                  />
                </a>
              )}
              {appStore && (
                <a href={appStore} target="_blank" rel="noreferrer">
                  <img
                    src="https://zerodha.com/static/images/appstore-badge.svg"
                    alt="Download on the App Store"
                    style={{ marginLeft: "20px", width: "150px" }}
                  />
                </a>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default LeftSection;
