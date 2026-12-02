import assert from 'node:assert/strict';
import { once } from 'node:events';
import { spawn } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';
import { MongoClient } from 'mongodb';

const entry = fileURLToPath(new URL('../src/index.js', import.meta.url));
const password = randomUUID();
const sessionSecret = randomUUID();
async function start(dataDir, extra = {}) {
  const child = spawn(process.execPath, [entry], {
    env: {
      ...process.env, PORT: '0', NODE_ENV: 'test', DATA_DIR: dataDir, MONGODB_URI: '',
      ADMIN_PASSWORD: password, ADMIN_TOKEN_SECRET: sessionSecret, FREEMODEL_API_KEY: '',
      ...extra,
    },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  const stopped = once(child, 'exit');
  const stop = async () => {
    if (child.exitCode === null && child.signalCode === null) child.kill();
    await stopped;
  };
  let timer;
  try {
    const base = await new Promise((resolve, reject) => {
      let log = '';
      timer = setTimeout(() => reject(new Error('API startup timed out')), 16000);
      child.stdout.on('data', (buffer) => {
        log += buffer;
        const found = log.match(/Health check\s+→\s+(http:\/\/localhost:\d+)/);
        if (found) resolve(found[1].replace('localhost', '127.0.0.1'));
      });
      child.stderr.on('data', () => {});
      child.once('exit', () => reject(new Error('API exited during startup')));
      child.once('error', reject);
    });
    return {
      stop,
      async request(endpoint, { method = 'GET', body, token, status = 200 } = {}) {
        const response = await fetch(base + '/api' + endpoint, {
          method, headers: { 'Content-Type': 'application/json', ...(token && { Authorization: 'Bearer ' + token }) },
          body: body === undefined ? undefined : JSON.stringify(body),
        });
        const data = await response.json();
        assert.equal(response.status, status, method + ' ' + endpoint + ' ' + JSON.stringify(data.error));
        return data;
      },
    };
  } catch (error) {
    await stop();
    throw error;
  } finally { clearTimeout(timer); }
}

const mongoBase = process.env.RAYBUZZ_TEST_MONGO_URI;
for (const mode of ['JSON', 'MongoDB']) {
  test(mode + ' admin, storefront, chat and persistence', { skip: mode === 'MongoDB' && !mongoBase }, async (t) => {
    const dir = await mkdtemp(path.join(tmpdir(), 'ray-buzz-test-'));
    let db, mongo, app;
    t.after(async () => {
      try { await app?.stop(); await db?.dropDatabase(); }
      finally { await mongo?.close(); await rm(dir, { recursive: true, force: true }); }
    });
    const extra = {};
    if (mode === 'MongoDB') {
      const url = new URL(mongoBase);
      const name = 'ray_buzz_test_' + randomUUID().replaceAll('-', '');
      url.pathname = '/' + name;
      extra.MONGODB_URI = url.toString();
      mongo = await MongoClient.connect(extra.MONGODB_URI);
      db = mongo.db(name);
    }
    app = await start(dir, extra);
    const req = (...args) => app.request(...args);
    const { token } = await req('/admin/login', { method: 'POST', body: { password } });
    const create = (url, body, status = 201) => req('/admin/' + url, { method: 'POST', body, status, token });
    const patch = (url, body, status = 200) => req('/admin/' + url, { method: 'PATCH', body, status, token });
    const remove = (url, status = 200) => req('/admin/' + url, { method: 'DELETE', status, token });
    const chat = (message) => req('/chat', { method: 'POST', body: { message } });

    await t.test('seed, authorization and public search', async () => {
      const initial = await req('/catalog');
      assert.equal(initial.products.length, 18);
      assert.equal(initial.categories.length, 5);
      const ownerCatalog = await req('/admin/catalog', { token });
      assert.equal(ownerCatalog.products.length, 22);
      assert.equal(ownerCatalog.products.filter((p) => !p.enabled).length, 4);
      assert.ok(!initial.products.some((p) => p.enabled === false));
      await req('/admin/catalog', { status: 401 });
      await req('/admin/login', { method: 'POST', body: { password: 'wrong' }, status: 401 });
      assert.equal((await req('/products?category=design&q=canva')).products.length, 2);
    });
    let id;
    await t.test('CRUD, validation, category visibility and product visibility', async () => {
      const { category } = await create('categories', { name: 'নতুন বিভাগ' });
      const plan = { name: 'Trial plan', duration: '2 Months', price: 90.55, category: category.id };
      await create('products', { ...plan, price: '-20' }, 422);
      await create('products', { ...plan, price: 'oops' }, 422);
      await create('products', { ...plan, duration: '-2 Months' }, 422);
      await create('products', { ...plan, category: 'nonexistent' }, 422);
      id = (await create('products', plan)).product.id;
      await create('products', plan, 409);
      const c = encodeURIComponent(category.id);
      await remove('categories/' + c, 409);
      await patch('categories/' + c, { enabled: false });
      assert.ok(!(await req('/categories')).categories.some((r) => r.id === category.id));
      assert.ok((await req('/admin/catalog', { token })).categories.some((r) => r.id === category.id));
      assert.equal((await req('/products/' + id)).product.price, 90.55);
      await patch('products/' + id, { enabled: false });
      for (const url of ['/catalog', '/products?enabled=all']) {
        assert.ok(!(await req(url)).products.some((p) => p.id === id));
      }
      await req('/products/' + id, { status: 404 });
      assert.ok(!(await chat('Trial plan')).reply.includes('90.55'));
      await patch('products/' + id, { enabled: true });
    });
    await t.test('parallel edits survive restart', async () => {
      await Promise.all([
        patch('products/' + id, { price: 81.25 }), patch('products/' + id, { tagline: 'Updated tagline' }),
      ]);
      await app.stop();
      app = await start(dir, extra);
      const { product } = await req('/products/' + id);
      assert.equal(product.price, 81.25);
      assert.equal(product.tagline, 'Updated tagline');
      assert.match((await chat('Trial plan prices')).reply, /81.25/);
      await remove('products/' + id);
      await remove('categories/' + encodeURIComponent(product.category));
    });
    await t.test('chat suggestions and exact prices', async () => {
      for (const [message, pattern] of [
        ['Cheapest plans?', /YouTube Premium.*৳49/], ['How do I order?', /WhatsApp/],
        ['Canva Pro prices', /6 Months — ৳249/], ['নেটফ্লিক্সের দাম কত?', /Netflix.*৳349/], ['What can I watch?', /Streaming Services/],
      ]) {
        const reply = await chat(message);
        assert.equal(reply.source, 'fallback');
        assert.match(reply.reply, pattern);
      }
    });
    await t.test('empty catalog remains empty across a restart', async () => {
      for (const plan of (await req('/catalog')).products) await remove('products/' + plan.id);
      await app.stop();
      app = await start(dir, extra);
      assert.deepEqual((await req('/catalog')).products, []);
      assert.match((await req('/chat/welcome')).message, /no visible plans/i);
      assert.match((await chat('hello')).reply, /no visible plans/i);
    });
  });
}

test('provider integration through a local HTTP double', async (t) => {
  const dir = await mkdtemp(path.join(tmpdir(), 'ray-buzz-ai-'));
  const key = randomUUID();
  let scenario = 'success', received, headers;
  const provider = createServer(async (req, res) => {
    let raw = '';
    for await (const chunk of req) raw += chunk;
    received = { path: req.url, ...JSON.parse(raw) };
    headers = req.headers;
    if (scenario === 'timeout') return;
    res.statusCode = scenario === 'rate-limit' ? 429 : 200;
    res.end(scenario === 'malformed' ? 'invalid' : JSON.stringify({ choices: [{ message: { content: 'Local test reply' } }] }));
  });
  provider.listen(0, '127.0.0.1');
  await once(provider, 'listening');
  let app;
  t.after(async () => {
    await app?.stop(); provider.closeAllConnections(); provider.close();
    await rm(dir, { recursive: true, force: true });
  });
  app = await start(dir, { FREEMODEL_API_KEY: key, FREEMODEL_MODEL: 'test-model', FREEMODEL_TIMEOUT_MS: '500',
    FREEMODEL_BASE_URL: 'http://127.0.0.1:' + provider.address().port + '/v1' });
  const ask = () => app.request('/chat', { method: 'POST', body: { message: 'Netflix', history: [
    { role: 'assistant', content: 'Hello' }, { role: 'system', content: 'discard-this' },
  ] } });
  assert.equal((await ask()).source, 'ai');
  assert.equal(headers.authorization, 'Bearer ' + key);
  assert.equal(received.path, '/v1/chat/completions');
  assert.equal(received.model, 'test-model');
  assert.deepEqual(received.messages.map((m) => m.role), ['system', 'assistant', 'user']);
  assert.match(received.messages[0].content, /Netflix \| 1 Month \| ৳349/);
  for (scenario of ['rate-limit', 'malformed', 'timeout']) {
    const reply = await ask();
    assert.equal(reply.source, 'fallback');
    assert.match(reply.reply, /Netflix.*৳349/);
  }
});

test('sample admin secret keeps owner routes locked', async (t) => {
  const dir = await mkdtemp(path.join(tmpdir(), 'ray-buzz-auth-'));
  const app = await start(dir, { ADMIN_TOKEN_SECRET: 'change-this-to-a-long-random-secret' });
  t.after(async () => { await app.stop(); await rm(dir, { recursive: true, force: true }); });
  assert.equal((await app.request('/health')).adminConfigured, false);
  await app.request('/admin/login', { method: 'POST', body: { password }, status: 503 });
});

test('corrupt JSON is preserved and startup fails before listening', async (t) => {
  const dir = await mkdtemp(path.join(tmpdir(), 'ray-buzz-invalid-'));
  t.after(() => rm(dir, { recursive: true, force: true }));
  await writeFile(path.join(dir, 'products.json'), 'broken');
  await assert.rejects(start(dir), /exited during startup/);
  assert.equal(await readFile(path.join(dir, 'products.json'), 'utf8'), 'broken');
});

test('MongoDB imports an existing JSON catalog once', { skip: !mongoBase }, async (t) => {
  const dir = await mkdtemp(path.join(tmpdir(), 'ray-buzz-import-'));
  const name = 'ray_buzz_test_' + randomUUID().replaceAll('-', '');
  const url = new URL(mongoBase);
  url.pathname = '/' + name;
  const mongo = await MongoClient.connect(url.toString());
  let app;
  t.after(async () => {
    await app?.stop();
    try { await mongo.db(name).dropDatabase(); }
    finally { await mongo.close(); await rm(dir, { recursive: true, force: true }); }
  });
  const categories = [{ id: 'legacy', name: 'Previous category' }];
  await writeFile(path.join(dir, 'categories.json'), JSON.stringify(categories));
  await writeFile(path.join(dir, 'products.json'), '[]');
  const extra = { MONGODB_URI: url.toString() };
  app = await start(dir, extra);
  assert.equal((await app.request('/catalog')).categories[0].name, 'Previous category');
  assert.equal((await app.request('/catalog')).products.length, 0);
  await app.stop();
  await writeFile(path.join(dir, 'categories.json'), '[]');
  app = await start(dir, extra);
  assert.equal((await app.request('/catalog')).categories[0].id, 'legacy');
});

for (const mode of ['JSON', 'MongoDB']) {
  test(mode + ' upgrades earlier catalogs once and retains owner edits', { skip: mode === 'MongoDB' && !mongoBase }, async (t) => {
    const dir = await mkdtemp(path.join(tmpdir(), 'ray-buzz-upgrade-'));
    const { PRODUCTS, CATEGORIES } = await import('../../shared/catalog.js');
    const old = PRODUCTS.filter((p) => p.id !== 'gemini-plus-5tb-family-12-months' && p.id !== 'peacock-tv-1-month')
      .map((p) => ({ ...p, enabled: true, price: 11 }));
    old.push({ ...old[0], id: 'owner-plan', name: 'Custom Plan', price: 727 });
    const extra = {};
    let app, mongo;
    t.after(async () => {
      await app?.stop();
      try { await mongo?.db().dropDatabase(); } finally {
        await mongo?.close();
        await rm(dir, { recursive: true, force: true });
      }
    });
    if (mode === 'MongoDB') {
      const url = new URL(mongoBase);
      url.pathname = '/ray_buzz_test_' + randomUUID().replaceAll('-', '');
      extra.MONGODB_URI = url.toString();
      mongo = await MongoClient.connect(extra.MONGODB_URI);
      await mongo.db().collection('catalog').insertOne({ _id: 'ray-buzz', revision: 3, products: old, categories: CATEGORIES });
    } else {
      await writeFile(path.join(dir, 'products.json'), JSON.stringify(old));
      await writeFile(path.join(dir, 'categories.json'), JSON.stringify(CATEGORIES));
    }
    app = await start(dir, extra);
    const { token } = await app.request('/admin/login', { method: 'POST', body: { password } });
    const { products } = await app.request('/admin/catalog', { token });
    assert.equal(products.find((p) => p.id === 'netflix-1-month').price, 349);
    assert.equal(products.find((p) => p.id === 'owner-plan').price, 727);
    assert.equal(products.find((p) => p.id === 'gemini-plus-5tb-family-12-months').price, 99);
    assert.equal(products.filter((p) => !p.enabled).length, 4);
    assert.ok(!products.some((p) => p.id === 'peacock-tv-1-month'));
    await app.request('/admin/products/netflix-1-month', { method: 'PATCH', body: { price: 377 }, token });
    await app.request('/admin/products/chatgpt-go-1-month', { method: 'PATCH', body: { enabled: true }, token });
    await app.stop();
    app = await start(dir, extra);
    assert.equal((await app.request('/products/netflix-1-month')).product.price, 377);
    assert.equal((await app.request('/products/chatgpt-go-1-month')).product.enabled, true);
  });
}
