require("./helpers/fakeDb");
const test = require("node:test");
const assert = require("node:assert/strict");
const app = require("../app");
const { openApiSpec } = require("../docs");

let server, base;
test.before(() => {
  server = app.listen(0);
  base = `http://127.0.0.1:${server.address().port}`;
});
test.after(() => server.close());

test("Swagger UI is served at /api-docs", async () => {
  const res = await fetch(base + "/api-docs/");
  assert.equal(res.status, 200);
  assert.match(res.headers.get("content-type"), /text\/html/);
  assert.match(await res.text(), /swagger-ui/);
  // The page needs to load its own scripts, so the strict API policy is relaxed here only.
  assert.match(res.headers.get("content-security-policy"), /default-src 'self'/);
});

test("the raw spec is served at /api-docs.json", async () => {
  const res = await fetch(base + "/api-docs.json");
  assert.equal(res.status, 200);
  const spec = await res.json();
  assert.equal(spec.openapi, "3.0.3");
  assert.ok(spec.paths["/api/orders"].post);
});

test("every documented route really exists in the app", async () => {
  for (const [path, methods] of Object.entries(openApiSpec.paths)) {
    for (const method of Object.keys(methods)) {
      const res = await fetch(base + path.replace("{id}", "123"), {
        method: method.toUpperCase(),
        headers: { "Content-Type": "application/json" },
        body: method === "get" ? undefined : "{}",
      });
      const body = await res.json();
      assert.notEqual(body.message, "Route not found", `${method.toUpperCase()} ${path}`);
    }
  }
});
