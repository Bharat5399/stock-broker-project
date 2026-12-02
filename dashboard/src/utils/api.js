import axios from "axios";

const TOKEN_KEY = "stocktrade_token";

// Set these in dashboard/.env (see .env.example).
const API_URL = process.env.REACT_APP_API_URL || "http://localhost:3002";
const FRONTEND_URL =
  process.env.REACT_APP_FRONTEND_URL || "http://localhost:3000";

export const getToken = () => {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch (e) {
    return null;
  }
};

/**
 * The login page sends us here as  <dashboard>/#token=...
 * Save the token, then clean the address bar so it is not left visible.
 * Call this once, before the app renders.
 */
export function captureTokenFromUrl() {
  const params = new URLSearchParams(window.location.hash.slice(1));
  const token = params.get("token");
  if (!token) return;
  try {
    localStorage.setItem(TOKEN_KEY, token);
  } catch (e) {
    // storage blocked: the user will simply be sent back to log in
  }
  window.history.replaceState(
    null,
    "",
    window.location.pathname + window.location.search
  );
}

export function logout() {
  try {
    localStorage.removeItem(TOKEN_KEY);
  } catch (e) {}
  window.location.href = `${FRONTEND_URL}/login`;
}

export const api = axios.create({ baseURL: API_URL });

// Attach the token to every request.
api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// If the server says the token is invalid/expired, send the user to log in.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) logout();
    return Promise.reject(error);
  }
);

export function getErrorMessage(error) {
  return (
    error?.response?.data?.message ||
    (error?.request
      ? "Cannot reach the server. Please try again."
      : "Something went wrong. Please try again.")
  );
}
