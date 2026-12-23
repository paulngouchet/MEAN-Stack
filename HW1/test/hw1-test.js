const assert = require('assert');
const { it, before, after } = require('node:test');
process.env.PORT = '0';
const server = require('../server');
let base;
before(async () => { if (!server.listening) await new Promise(r => server.once('listening', r)); base = 'http://127.0.0.1:' + server.address().port + '/hw1'; });
after(() => server.close());
const post = body => fetch(base, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });

it('gives the length', async () => {
  assert.deepStrictEqual(await (await fetch(base + '/chris')).json(), { string: 'chris', length: 5 });
  assert.deepStrictEqual(await (await post({ string: 'hello' })).json(), { string: 'hello', length: 5 });
  assert.match(await (await fetch(base + '/hw1')).text(), /Welcome/);
});
it('refuses what is not a text', async () => {
  for (const body of [{}, { string: 3 }]) assert.strictEqual((await post(body)).status, 400);
  assert.strictEqual((await fetch(base, { method: 'POST' })).status, 400);
});
