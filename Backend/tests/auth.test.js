const { fakes } = require("./helpers/fakeDb");
const test = require("node:test");
const assert = require("node:assert/strict");
const app = require("../app");

let server, base;
test.before(() => {
  server = app.listen(0);
  base = `http://127.0.0.1:${server.address().port}`;
});
test.after(() => server.close());

const post = async (url, body, headers = {}) => {
  const res = await fetch(base + url, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...headers },
    body: JSON.stringify(body),
  });
  return { status: res.status, body: await res.json(), headers: res.headers };
};
const me = async (token) => {
  const res = await fetch(base + "/api/auth/me", {
    headers: token ? { Authorization: "Bearer " + token } : {},
  });
  return { status: res.status, body: await res.json() };
};

const USER = { username: "Asha", email: "Asha@Example.com", password: "correct-horse" };
let token;

test("register: rejects bad input", async () => {
  for (const bad of [
    {},
    { ...USER, email: "nope" },
    { ...USER, password: "short" },
    { ...USER, username: "  " },
    { ...USER, email: { $ne: "" } }, // NoSQL-injection style input
  ]) {
    assert.equal((await post("/api/auth/register", bad)).status, 400, JSON.stringify(bad));
  }
});

test("register: creates account, hashes password, returns a token", async () => {
  const r = await post("/api/auth/register", USER);
  assert.equal(r.status, 201);
  assert.ok(r.body.token);
  assert.equal(r.body.user.email, "asha@example.com"); // normalised
  assert.equal(r.body.user.password, undefined); // never sent back
  const stored = fakes.UserModel.docs[0];
  assert.notEqual(stored.password, USER.password); // stored hashed
  assert.match(stored.password, /^\$2[aby]\$/); // bcrypt format
  token = r.body.token;
});

test("register: duplicate email -> 409", async () => {
  assert.equal(
    (await post("/api/auth/register", { ...USER, email: "asha@example.com" })).status,
    409,
  );
});

test("login: correct password works, wrong password and unknown email give the same 401", async () => {
  const ok = await post("/api/auth/login", { email: "ASHA@example.com", password: USER.password });
  assert.equal(ok.status, 200);
  assert.ok(ok.body.token);
  const wrong = await post("/api/auth/login", {
    email: "asha@example.com",
    password: "wrong-password",
  });
  const unknown = await post("/api/auth/login", {
    email: "ghost@example.com",
    password: "whatever123",
  });
  assert.equal(wrong.status, 401);
  assert.equal(unknown.status, 401);
  assert.equal(wrong.body.message, unknown.body.message); // no user enumeration
});

test("/me needs a valid token", async () => {
  assert.equal((await me(null)).status, 401);
  assert.equal((await me("garbage.token.value")).status, 401);
  const ok = await me(token);
  assert.equal(ok.status, 200);
  assert.equal(ok.body.user.username, "Asha");
});

test("login is rate limited after repeated failures", async () => {
  let last;
  for (let i = 0; i < 12; i++) {
    last = await post("/api/auth/login", { email: "asha@example.com", password: "wrong-password" });
  }
  assert.equal(last.status, 429);
  assert.ok(last.headers.get("retry-after"));
});
