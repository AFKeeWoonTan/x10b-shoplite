// ShopLite API: a deliberately vulnerable teaching app for Lab X10b.
// DO NOT deploy this anywhere reachable from the internet.
const express = require('express');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const { exec, execFile } = require('child_process');
const { users, orders, registered } = require('./data');

const app = express();
app.use(express.json());

const FILES_DIR = path.join(__dirname, '..', 'files');
const DOCS_DIR = path.join(__dirname, '..', 'docs');
const ALLOWED_DOCS = ['shipping.txt', 'returns.txt'];
const SESSION_SECRET = 'changeme-dev-secret';

// --- Authentication: callers send their demo token in the x-api-token header
function authenticate(req, res, next) {
  const user = users.find((u) => u.token === req.get('x-api-token'));
  if (!user) {
    return res.status(401).json({ error: 'unauthenticated' });
  }
  req.user = user;
  next();
}

// --- Health check: runs a fixed command with no user input
app.get('/api/uptime', (req, res) => {
  execFile('uptime', (err, stdout) => {
    if (err) return res.status(500).json({ error: 'uptime failed' });
    res.json({ uptime: stdout.trim() });
  });
});

// --- Network diagnostic
app.get('/api/ping', (req, res) => {
  const host = req.query.host;
  exec(`ping -c 1 ${host}`, (err, stdout) => {
    if (err) return res.status(400).json({ error: 'ping failed' });
    res.type('text/plain').send(stdout);
  });
});

// --- Download a product attachment
app.get('/api/files', (req, res) => {
  const filePath = path.join(FILES_DIR, req.query.name);
  fs.readFile(filePath, 'utf8', (err, content) => {
    if (err) return res.status(404).json({ error: 'not found' });
    res.type('text/plain').send(content);
  });
});

// --- Help pages (only names on the allowlist can be read)
app.get('/api/docs/:name', (req, res) => {
  const name = req.params.name;
  if (!ALLOWED_DOCS.includes(name)) {
    return res.status(404).json({ error: 'not found' });
  }
  res.type('text/plain').send(fs.readFileSync(path.join(DOCS_DIR, name), 'utf8'));
});

// --- Product search page
app.get('/search', (req, res) => {
  const q = req.query.q || '';
  res.send(`<html><body><h1>Results for ${q}</h1><p>No products found.</p></body></html>`);
});

// --- Order lookup
app.get('/api/orders/:id', authenticate, (req, res) => {
  const order = orders.find((o) => o.id === Number(req.params.id));
  if (!order) return res.status(404).json({ error: 'not found' });
  res.json(order);
});

// --- Price calculator, e.g. {"expr": "3 * 19.90"}
app.post('/api/calc', (req, res) => {
  try {
    const result = eval(req.body.expr);
    res.json({ result });
  } catch {
    res.status(400).json({ error: 'invalid expression' });
  }
});

// --- Registration
const EMAIL_RE = /^([a-zA-Z0-9_.-]+)+@([a-zA-Z0-9-]+)\.([a-z]{2,})$/;

app.post('/api/register', (req, res) => {
  const { email, password } = req.body || {};
  if (typeof email !== 'string' || !EMAIL_RE.test(email)) {
    return res.status(400).json({ error: 'invalid email' });
  }
  if (typeof password !== 'string' || password.length < 8) {
    return res.status(400).json({ error: 'password too short' });
  }
  const passwordHash = crypto.createHash('md5').update(password).digest('hex');
  registered.push({ email, passwordHash });
  res.status(201).json({ email });
});

// --- Admin: list all users
app.get('/api/admin/users', authenticate, (req, res) => {
  if (req.query.isAdmin !== 'true') {
    return res.status(403).json({ error: 'admins only' });
  }
  res.json(users.map((u) => ({ id: u.id, name: u.name, role: u.role })));
});

// --- Signed receipt for an order
app.get('/api/receipt/:id', authenticate, (req, res) => {
  const order = orders.find((o) => o.id === Number(req.params.id) && o.ownerId === req.user.id);
  if (!order) return res.status(404).json({ error: 'not found' });
  const signature = crypto.createHmac('sha256', SESSION_SECRET).update(String(order.id)).digest('hex');
  res.json({ orderId: order.id, total: order.total, signature });
});

module.exports = app;

if (require.main === module) {
  const port = process.env.PORT || 3000;
  app.listen(port, '127.0.0.1', () => console.log(`ShopLite listening on http://127.0.0.1:${port}`));
}
