import axios from "axios";

// Set REACT_APP_API_URL in Frontend/.env (see .env.example).
export const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || "http://localhost:3002",
});

// Where the logged-in user is sent after login/signup.
const DASHBOARD_URL =
  process.env.REACT_APP_DASHBOARD_URL || "http://localhost:3001";

/**
 * The dashboard is a separate app (a different address), so it cannot read
 * this site's storage. We pass the token in the URL *hash* (#token=...),
 * which the browser never sends to any server. The dashboard reads it once
 * and removes it from the address bar.
 */
export function goToDashboard(token) {
  window.location.href = `${DASHBOARD_URL}/#token=${encodeURIComponent(token)}`;
}

export function getErrorMessage(error) {
  return (
    error?.response?.data?.message ||
    (error?.request
      ? "Cannot reach the server. Please try again in a moment."
      : "Something went wrong. Please try again.")
  );
}

// The free API host sleeps when idle. Calling /health as soon as the login or
// signup page opens starts waking it up while the user is still typing.
export function wakeUpServer() {
  api.get("/health").catch(() => {});
}
