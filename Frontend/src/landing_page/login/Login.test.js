import React from "react";
import { render, screen, waitFor, act, fireEvent } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import Login from "./Login";
import { api, goToDashboard } from "../../utils/api";

// Replace the real API module so no network calls are made.
jest.mock("../../utils/api", () => ({
  api: { post: jest.fn() },
  goToDashboard: jest.fn(),
  wakeUpServer: jest.fn(),
  getErrorMessage: (error) => error.message,
}));

function renderLogin() {
  render(
    <MemoryRouter>
      <Login />
    </MemoryRouter>
  );
  fireEvent.change(screen.getByLabelText("Email"), {
    target: { value: "satish@example.com" },
  });
  fireEvent.change(screen.getByLabelText("Password"), {
    target: { value: "secret123" },
  });
}

afterEach(() => {
  jest.clearAllMocks();
  jest.useRealTimers();
});

test("logs in and sends the token to the dashboard", async () => {
  api.post.mockResolvedValue({ data: { token: "abc" } });
  renderLogin();

  fireEvent.click(screen.getByRole("button", { name: "Log in" }));

  await waitFor(() => expect(goToDashboard).toHaveBeenCalledWith("abc"));
  expect(api.post).toHaveBeenCalledWith("/api/auth/login", {
    email: "satish@example.com",
    password: "secret123",
  });
});

test("shows the server's error and lets the user try again", async () => {
  api.post.mockRejectedValue(new Error("Invalid email or password."));
  renderLogin();

  fireEvent.click(screen.getByRole("button", { name: "Log in" }));

  expect(await screen.findByText("Invalid email or password.")).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Log in" })).toBeEnabled();
  expect(goToDashboard).not.toHaveBeenCalled();
});

test("disables the button while logging in", () => {
  api.post.mockReturnValue(new Promise(() => {})); // never answers
  renderLogin();

  fireEvent.click(screen.getByRole("button", { name: "Log in" }));

  expect(screen.getByRole("button", { name: "Logging in..." })).toBeDisabled();
});

test("explains a slow first request (server waking up)", () => {
  jest.useFakeTimers();
  api.post.mockReturnValue(new Promise(() => {})); // never answers
  renderLogin();

  fireEvent.click(screen.getByRole("button", { name: "Log in" }));
  expect(screen.queryByText(/server is waking up/i)).not.toBeInTheDocument();

  act(() => {
    jest.advanceTimersByTime(5000);
  });
  expect(screen.getByText(/server is waking up/i)).toBeInTheDocument();
});
