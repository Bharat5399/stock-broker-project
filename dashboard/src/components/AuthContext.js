import React, { createContext, useContext, useEffect, useState } from "react";
import { api, getToken, logout } from "../utils/api";
import { useSlowNotice } from "../utils/useSlowNotice";

const AuthContext = createContext({ user: null });

export const useAuth = () => useContext(AuthContext);

/**
 * Wraps the dashboard. Shows it only once we know who is logged in.
 * No token -> back to the login page.
 */
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [status, setStatus] = useState("loading"); // loading | ready | error
  const slow = useSlowNotice(status === "loading");

  const loadUser = () => {
    if (!getToken()) {
      logout();
      return;
    }
    setStatus("loading");
    api
      .get("/api/auth/me")
      .then((res) => {
        setUser(res.data.user);
        setStatus("ready");
      })
      .catch(() => setStatus("error")); // a 401 is handled by api.js
  };

  useEffect(loadUser, []);

  if (status === "loading") {
    return (
      <div style={{ padding: "40px" }}>
        <p>Loading your dashboard...</p>
        {slow && (
          <p>
            The server is waking up (free hosting sleeps when idle). This can
            take up to a minute, please wait.
          </p>
        )}
      </div>
    );
  }

  if (status === "error") {
    return (
      <div style={{ padding: "40px" }}>
        <p>Cannot reach the server right now.</p>
        <button onClick={loadUser}>Try again</button>
      </div>
    );
  }

  return <AuthContext.Provider value={{ user }}>{children}</AuthContext.Provider>;
};
