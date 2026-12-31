// In-memory demo data. Synthetic values only: no real users or secrets.
const users = [
  { id: 1, name: 'alice', token: 'alice-demo-token', role: 'user' },
  { id: 2, name: 'bob', token: 'bob-demo-token', role: 'user' },
  { id: 3, name: 'carol', token: 'carol-demo-token', role: 'admin' },
];

const orders = [
  { id: 101, ownerId: 1, item: 'Mechanical keyboard', total: 129.0 },
  { id: 102, ownerId: 1, item: 'USB-C cable', total: 9.9 },
  { id: 201, ownerId: 2, item: 'Noise-cancelling headphones', total: 349.0 },
];

const registered = [];

module.exports = { users, orders, registered };
