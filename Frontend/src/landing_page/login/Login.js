import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api, goToDashboard, getErrorMessage, wakeUpServer } from "../../utils/api";
import { useSlowNotice } from "../../utils/useSlowNotice";

function Login() {
  const [form, setForm] = useState({ email: "", password: "" });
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
      const { data } = await api.post("/api/auth/login", form);
      goToDashboard(data.token);
    } catch (err) {
      setError(getErrorMessage(err));
      setLoading(false);
    }
  }

  return (
    <div className="container p-5 mb-5" style={{ maxWidth: "500px" }}>
      <div className="text-center mb-4">
        <h1 className="fs-3">Log in</h1>
        <p className="text-muted">Welcome back! Enter your details below.</p>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      <form onSubmit={handleSubmit}>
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
            autoComplete="current-password"
            required
          />
        </div>
        <button
          type="submit"
          className="btn btn-primary w-100 p-2"
          disabled={loading}
        >
          {loading ? "Logging in..." : "Log in"}
        </button>
        {slow && (
          <p className="text-muted small text-center mt-2">
            The server is waking up (free hosting sleeps when idle). This can
            take up to a minute, please wait.
          </p>
        )}
      </form>

      <p className="text-center text-muted mt-3">
        New here? <Link to="/signup">Create a free account</Link>
      </p>
    </div>
  );
}

export default Login;
