// Needs a mongodb used only for the tests, the test database is deleted:
// MONGODB_URL=mongodb://127.0.0.1:27017/cs591_test npm test
const assert = require('assert');
const { it, before, after } = require('node:test');
if (!/test/.test(process.env.MONGODB_URL || '')) { console.error('Set MONGODB_URL to a test database'); process.exit(1); }
process.env.PORT = '0';
process.env.API_TOKEN = 'only for the tests';
const mongoose = require('mongoose');
const server = require('../app');
let base;
before(async () => {
  await mongoose.connection.asPromise();
  await mongoose.connection.dropDatabase();
  await mongoose.model('String').createIndexes();
  if (!server.listening) await new Promise(r => server.once('listening', r));
  base = 'http://127.0.0.1:' + server.address().port + '/hw2';
});
after(async () => { server.close(); await mongoose.connection.dropDatabase().catch(() => {}); await mongoose.disconnect(); });
const call = (method, path = '', body) => fetch(base + path, { method, body: body && JSON.stringify(body),
  headers: { 'Content-Type': 'application/json', Authorization: 'Bearer only for the tests' } });

it('is closed without the token', async () => {
  for (const [method, path] of [['GET', ''], ['GET', '/a'], ['DELETE', '/a'], ['POST', '']])
    assert.strictEqual((await fetch(base + path, { method })).status, 401);
  assert.strictEqual((await fetch(base, { headers: { Authorization: 'Bearer wrong' } })).status, 401);
  delete process.env.API_TOKEN;
  assert.strictEqual((await call('GET')).status, 503);
  process.env.API_TOKEN = 'only for the tests';
  assert.deepStrictEqual(await (await call('GET')).json(), []);
});

it('saves, reads and deletes', async () => {
  assert.strictEqual(await (await call('POST', '', { string: 'chris' })).text(), 'saved');
  assert.strictEqual((await (await call('POST', '', { string: 'chris' })).json())[0].length, 5);
  assert.strictEqual(await (await call('GET', '/paul')).text(), 'saved');
  assert.strictEqual((await (await call('GET')).json()).length, 2);
  assert.match((await (await call('DELETE', '/paul')).json()).message, /removed/);
  assert.match((await (await call('DELETE', '/paul')).json()).message, /not in the database/);
});

it('only a text goes to the database', async () => {
  for (const body of [{}, { string: '' }, { string: { $ne: null } }])
    assert.match((await (await call('POST', '', body)).json()).message, /Enter a string/);
});

it('saves once with 10 requests at the same time', async () => {
  const answers = await Promise.all([...Array(10)].map(() => call('POST', '', { string: 'same' })));
  assert.ok(answers.every(a => a.status === 200));
  assert.strictEqual((await (await call('GET')).json()).filter(s => s.string === 'same').length, 1);
});

it('gives 500 and stays alive when the database fails', async () => {
  const model = mongoose.model('String'), find = model.find;
  model.find = () => Promise.reject(new Error('fake'));
  assert.strictEqual((await call('GET')).status, 500);
  assert.strictEqual((await call('GET', '/x')).status, 500);
  model.find = find;
  assert.strictEqual((await call('GET')).status, 200);
});
