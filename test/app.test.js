// Functional tests: normal behaviour that must keep working after every security fix.
// Run with: npm test
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const app = require('../src/app');

let server;
let base;

before(async () => {
  server = app.listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
  base = `http://127.0.0.1:${server.address().port}`;
});

after(() => server.close());

const alice = { 'x-api-token': 'alice-demo-token' };
const carol = { 'x-api-token': 'carol-demo-token' };

test('uptime returns a status line', async () => {
  const res = await fetch(`${base}/api/uptime`);
  assert.equal(res.status, 200);
});

test('ping accepts a plain hostname', async () => {
  const res = await fetch(`${base}/api/ping?host=127.0.0.1`);
  // 200 when ping is installed, 400 when the environment blocks ICMP; both are acceptable.
  assert.ok([200, 400].includes(res.status));
});

test('a product attachment can be downloaded', async () => {
  const res = await fetch(`${base}/api/files?name=manual.txt`);
  assert.equal(res.status, 200);
  assert.match(await res.text(), /ShopLite user manual/);
});

test('an allowlisted help page can be read', async () => {
  const res = await fetch(`${base}/api/docs/shipping.txt`);
  assert.equal(res.status, 200);
});

test('search shows the search term', async () => {
  const res = await fetch(`${base}/search?q=keyboard`);
  assert.equal(res.status, 200);
  assert.match(await res.text(), /keyboard/);
});

test('a user can read their own order', async () => {
  const res = await fetch(`${base}/api/orders/101`, { headers: alice });
  assert.equal(res.status, 200);
  assert.equal((await res.json()).item, 'Mechanical keyboard');
});

test('the calculator evaluates simple arithmetic', async () => {
  const res = await fetch(`${base}/api/calc`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ expr: '3 * 19.90' }),
  });
  assert.equal(res.status, 200);
  assert.ok(Math.abs((await res.json()).result - 59.7) < 1e-9);
});

test('registration accepts a valid email and password', async () => {
  const res = await fetch(`${base}/api/register`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ email: 'dave@example.com', password: 'correct-horse-battery' }),
  });
  assert.equal(res.status, 201);
});

test('an admin can list users', async () => {
  const res = await fetch(`${base}/api/admin/users?isAdmin=true`, { headers: carol });
  assert.equal(res.status, 200);
  assert.equal((await res.json()).length, 3);
});

test('a user can get a receipt for their own order', async () => {
  const res = await fetch(`${base}/api/receipt/101`, { headers: alice });
  assert.equal(res.status, 200);
});
