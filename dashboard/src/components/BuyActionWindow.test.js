import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import BuyActionWindow from "./BuyActionWindow";
import GeneralContext from "./GeneralContext";
import { api } from "../utils/api";

// Replace the real API module so no network calls are made.
jest.mock("../utils/api", () => ({
  api: { get: jest.fn(), post: jest.fn() },
  getErrorMessage: (error) => error.message,
}));

const closeOrderWindow = jest.fn();
const refreshData = jest.fn();

function renderWindow(mode = "BUY") {
  render(
    <GeneralContext.Provider value={{ closeOrderWindow, refreshData }}>
      <BuyActionWindow uid="INFY" mode={mode} />
    </GeneralContext.Provider>
  );
}

beforeEach(() => {
  api.get.mockResolvedValue({ data: [{ symbol: "INFY", price: 1500 }] });
});

afterEach(() => {
  jest.clearAllMocks();
});

test("shows the live price and places a market buy", async () => {
  api.post.mockResolvedValue({ data: { message: "Bought 2 INFY at ₹1,500.00" } });
  renderWindow();

  expect(await screen.findByDisplayValue("1,500.00")).toBeInTheDocument();
  fireEvent.change(screen.getByLabelText("Quantity"), { target: { value: "2" } });
  expect(screen.getByText(/Approx. required ₹3,000.00/)).toBeInTheDocument();

  fireEvent.click(screen.getByRole("button", { name: "Buy" }));

  expect(await screen.findByText(/Bought 2 INFY/)).toBeInTheDocument();
  expect(api.post).toHaveBeenCalledWith("/api/orders", {
    name: "INFY",
    qty: 2,
    mode: "BUY",
    type: "MARKET",
  });
  expect(refreshData).toHaveBeenCalled();
});

test("does not send an order with a bad quantity", async () => {
  renderWindow();
  await screen.findByDisplayValue("1,500.00");

  fireEvent.change(screen.getByLabelText("Quantity"), { target: { value: "0" } });
  fireEvent.click(screen.getByRole("button", { name: "Buy" }));

  expect(screen.getByText(/whole number above 0/)).toBeInTheDocument();
  expect(api.post).not.toHaveBeenCalled();
});

test("places a limit order with the chosen limit price", async () => {
  api.post.mockResolvedValue({ data: { message: "Limit BUY is pending" } });
  renderWindow();
  await screen.findByDisplayValue("1,500.00");

  fireEvent.click(screen.getByLabelText("Limit"));
  // Starts at the current price, the user changes it.
  expect(screen.getByLabelText("Limit price")).toHaveValue(1500);
  fireEvent.change(screen.getByLabelText("Limit price"), { target: { value: "1480" } });
  fireEvent.click(screen.getByRole("button", { name: "Buy" }));

  expect(await screen.findByText(/Limit BUY is pending/)).toBeInTheDocument();
  expect(api.post).toHaveBeenCalledWith("/api/orders", {
    name: "INFY",
    qty: 1,
    mode: "BUY",
    type: "LIMIT",
    limitPrice: 1480,
  });
});

test("shows the server's error, for example not enough cash", async () => {
  api.post.mockRejectedValue(new Error("Insufficient funds."));
  renderWindow();
  await screen.findByDisplayValue("1,500.00");

  fireEvent.click(screen.getByRole("button", { name: "Buy" }));

  expect(await screen.findByText("Insufficient funds.")).toBeInTheDocument();
  expect(refreshData).not.toHaveBeenCalled();
});

test("sell window shows a Sell button", async () => {
  renderWindow("SELL");
  await screen.findByDisplayValue("1,500.00");
  expect(screen.getByRole("button", { name: "Sell" })).toBeInTheDocument();
  expect(screen.getByText(/Approx. proceeds/)).toBeInTheDocument();
});
