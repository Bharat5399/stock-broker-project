import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api, goToDashboard, getErrorMessage, wakeUpServer } from "../../utils/api";
import { useSlowNotice } from "../../utils/useSlowNotice";

function Signup() {
  const [form, setForm] = useState({ username: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const slow = useSlowNotice(loading);

  useEffect(() => {
    wakeUpServer();
  }, []);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const { data } = await api.post("/api/auth/register", form);
      goToDashboard(data.token);
    } catch (err) {
      setError(getErrorMessage(err));
      setLoading(false);
    }
  }

  return (
    <div className="container p-5 mb-5" style={{ maxWidth: "500px" }}>
      <div className="text-center mb-4">
        <h1 className="fs-3">Signup for free</h1>
        <p className="text-muted">
          Create your account in less than a minute
        </p>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      <form onSubmit={handleSubmit}>
        <div className="mb-3">
          <label className="form-label" htmlFor="username">
            Username
          </label>
          <input
            id="username"
            name="username"
            type="text"
            className="form-control"
            value={form.username}
            onChange={handleChange}
            autoComplete="username"
            required
          />
        </div>
        <div className="mb-3">
          <label className="form-label" htmlFor="email">
            Email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            className="form-control"
            value={form.email}
            onChange={handleChange}
            autoComplete="email"
            required
          />
        </div>
        <div className="mb-3">
          <label className="form-label" htmlFor="password">
            Password
          </label>
          <input
            id="password"
            name="password"
            type="password"
            className="form-control"
            value={form.password}
            onChange={handleChange}
            minLength={8}
            maxLength={72}
            autoComplete="new-password"
            required
          />
          <div className="form-text">8 to 72 characters.</div>
        </div>
        <button
          type="submit"
          className="btn btn-primary w-100 p-2"
          disabled={loading}
        >
          {loading ? "Creating account..." : "Create account"}
        </button>
        {slow && (
          <p className="text-muted small text-center mt-2">
            The server is waking up (free hosting sleeps when idle). This can
            take up to a minute, please wait.
          </p>
        )}
      </form>

      <p className="text-center text-muted mt-3">
        Already have an account? <Link to="/login">Log in</Link>
      </p>
    </div>
  );
}

export default Signup;
