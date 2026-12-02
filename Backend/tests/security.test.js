require("./helpers/fakeDb");
const test = require("node:test");
const assert = require("node:assert/strict");
const express = require("express");
const app = require("../app");
const { errorHandler } = require("../middleware/errorHandler");
const AppError = require("../utils/AppError");

let server, base;
test.before(() => {
  server = app.listen(0);
  base = `http://127.0.0.1:${server.address().port}`;
});
test.after(() => server.close());

test("health check works without a login", async () => {
  const res = await fetch(base + "/health");
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.equal(body.status, "ok");
});

test("security headers are set and x-powered-by is hidden", async () => {
  const res = await fetch(base + "/health");
  assert.equal(res.headers.get("x-powered-by"), null);
  assert.equal(res.headers.get("x-content-type-options"), "nosniff");
  assert.equal(res.headers.get("x-frame-options"), "DENY");
  assert.match(res.headers.get("content-security-policy"), /default-src 'none'/);
});

test("unknown routes return a JSON 404", async () => {
  const res = await fetch(base + "/api/nope");
  assert.equal(res.status, 404);
  assert.equal((await res.json()).message, "Route not found");
});

test("malformed JSON returns 400, not a crash", async () => {
  const res = await fetch(base + "/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: "{not json",
  });
  assert.equal(res.status, 400);
  assert.match((await res.json()).message, /Invalid JSON/);
});

test("oversized request bodies are rejected with 413", async () => {
  const res = await fetch(base + "/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: "a@b.co", password: "x".repeat(20000) }),
  });
  assert.equal(res.status, 413);
});

test("error handler: AppError keeps its message, unexpected errors are hidden", async () => {
  const mini = express();
  mini.get("/known", () => {
    throw new AppError("Nope, that is not allowed.", 403);
  });
  mini.get("/boom", async () => {
    throw new Error("secret database password is hunter2");
  });
  mini.use(errorHandler);
  const s = mini.listen(0);
  const b = `http://127.0.0.1:${s.address().port}`;
  try {
    const known = await fetch(b + "/known");
    assert.equal(known.status, 403);
    assert.equal((await known.json()).message, "Nope, that is not allowed.");

    const boom = await fetch(b + "/boom");
    assert.equal(boom.status, 500);
    const text = JSON.stringify(await boom.json());
    assert.ok(!text.includes("hunter2"), "internal details must never leak");
  } finally {
    s.close();
  }
});
