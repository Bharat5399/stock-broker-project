require("./helpers/fakeDb");
const test = require("node:test");
const assert = require("node:assert/strict");
const express = require("express");
const { createRateLimiter } = require("../middleware/rateLimit");

async function withApp(limiter, routes, fn) {
  const app = express();
  app.use(limiter);
  routes(app);
  const server = app.listen(0);
  const base = `http://127.0.0.1:${server.address().port}`;
  try {
    await fn(base);
  } finally {
    server.close();
  }
}

test("allows up to max requests, then answers 429 with Retry-After", async () => {
  let t = 1_000_000;
  const limiter = createRateLimiter({ windowMs: 60_000, max: 3, now: () => t });
  await withApp(
    limiter,
    (a) => a.get("/", (req, res) => res.json({ ok: true })),
    async (base) => {
      for (let i = 0; i < 3; i++) assert.equal((await fetch(base)).status, 200);
      const blocked = await fetch(base);
      assert.equal(blocked.status, 429);
      assert.equal(blocked.headers.get("retry-after"), "60");
      assert.equal(blocked.headers.get("ratelimit-remaining"), "0");

      t += 61_000; // the window passes
      assert.equal((await fetch(base)).status, 200);
    },
  );
});

test("skipSuccessful: only failed requests count", async () => {
  const limiter = createRateLimiter({ windowMs: 60_000, max: 2, skipSuccessful: true });
  await withApp(
    limiter,
    (a) => {
      a.get("/ok", (req, res) => res.json({}));
      a.get("/fail", (req, res) => res.status(401).json({}));
    },
    async (base) => {
      for (let i = 0; i < 10; i++) assert.equal((await fetch(base + "/ok")).status, 200); // never blocked
      assert.equal((await fetch(base + "/fail")).status, 401);
      assert.equal((await fetch(base + "/fail")).status, 401);
      assert.equal((await fetch(base + "/fail")).status, 429);
    },
  );
});
