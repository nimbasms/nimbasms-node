const { test, beforeEach } = require('node:test');
const assert = require('node:assert');
const { Client } = require('..');

const BASE = 'https://api.nimbasms.com/v1';
const client = new Client({ SERVICE_ID: 'sid', SECRET_TOKEN: 'token' });
let calls;

beforeEach(() => {
    calls = [];
    global.fetch = async (url, options) => {
        calls.push([options.method ?? 'GET', new URL(url).href]);
        return new Response('{}');
    };
});

const byId = {
    'messages.get': (id) => client.messages.get(id),
    'contacts.retrieve': (id) => client.contacts.retrieve(id),
    'contacts.update': (id) => client.contacts.update(id, {}),
    'contacts.delete': (id) => client.contacts.delete(id),
    'verifications.verify': (id) => client.verifications.verify({ verificationId: id, code: 1234 }),
    'extensions.publish': (id) => client.extensions.publish(id),
    'extensions.listActions': (id) => client.extensions.listActions(id),
    'extensions.createAction': (id) => client.extensions.createAction(id, {}),
};

for (const [name, call] of Object.entries(byId)) {
    test(`${name} keeps the identifier in one path segment`, async () => {
        await call('../accounts?x=1#y');
        assert.match(calls.at(-1)[1], /\/\.\.%2Faccounts%3Fx%3D1%23y(\/|$)/);
    });

    for (const id of [undefined, null, '', '.', '..']) {
        test(`${name} refuses ${JSON.stringify(id)}`, async () => {
            await assert.rejects(call(id));
            assert.deepStrictEqual(calls, []);
        });
    }
}

test('regular identifiers are unchanged', async () => {
    await client.messages.get('5efd1356-2d84-4a3e-962f-bc4c29ce0c75');
    await client.contacts.retrieve(12);
    assert.deepStrictEqual(calls, [
        ['GET', `${BASE}/messages/5efd1356-2d84-4a3e-962f-bc4c29ce0c75`],
        ['GET', `${BASE}/contacts/12`],
    ]);
});
