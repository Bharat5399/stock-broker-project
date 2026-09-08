import React, { useState } from "react";

function Signup() {
  const [mobile, setMobile] = useState("");
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(e) {
    e.preventDefault();
    setSubmitted(true);
  }

  return (
    <div className="container p-5 mb-5" style={{ maxWidth: "500px" }}>
      <div className="text-center mb-4">
        <h1 className="fs-3">Signup for free</h1>
        <p className="text-muted">
          Signup for a Zerodha account online in less than 5 minutes
        </p>
      </div>

      {submitted ? (
        <div className="alert alert-success text-center">
          Thanks! We have received your mobile number: <b>{mobile}</b>. Our
          team will contact you shortly.
        </div>
      ) : (
        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label">Mobile Number</label>
            <input
              type="tel"
              className="form-control"
              placeholder="Enter your 10 digit mobile number"
              value={mobile}
              onChange={(e) => setMobile(e.target.value)}
              pattern="[0-9]{10}"
              maxLength={10}
              required
            />
          </div>
          <button type="submit" className="btn btn-primary w-100 p-2">
            Continue
          </button>
        </form>
      )}
    </div>
  );
}

export default Signup;
