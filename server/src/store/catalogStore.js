// Mutations run against one catalog snapshot, including category reference checks.
// The small catalog fits in one Mongo document so a replica set is optional.
import { MongoClient } from 'mongodb';
import { catalogUpdate, upgradeProducts } from './upgradeCatalog.js';
import { config } from '../config.js';
import { readJson, writeJson } from './fileStore.js';

let client;
let collection;
const catalogId = 'ray-buzz';
const lists = ['categories', 'products'];

function fromFiles(defaults) {
  return Object.fromEntries(lists.map((name) => [name, readJson(name, defaults?.[name])]));
}

export async function initializeStore(defaults) {
  if (!config.mongoUri) {
    const existing = fromFiles();
    for (const name of lists) {
      if (existing[name] === undefined) writeJson(name, defaults[name]);
    }
    const applied = readJson('migrations', []);
    if (!applied.includes(catalogUpdate)) {
      if (existing.products) writeJson('products', upgradeProducts(existing.products, existing.categories ?? defaults.categories, defaults.products));
      writeJson('migrations', [...applied, catalogUpdate]);
    }
    return;
  }
  client = new MongoClient(config.mongoUri, { serverSelectionTimeoutMS: 8000 });
  await client.connect();
  collection = client.db().collection('catalog');
  if (!await collection.findOne({ _id: catalogId }, { projection: { _id: 1 } })) {
    try {
      const imported = fromFiles(defaults);
      if (!readJson('migrations', []).includes(catalogUpdate)) {
        imported.products = upgradeProducts(imported.products, imported.categories, defaults.products);
      }
      await collection.insertOne({ _id: catalogId, revision: 0, migrations: [catalogUpdate], ...imported });
    } catch (error) {
      if (error.code !== 11000) throw error; // Another instance seeded it first.
    }
  }
  // On a rolling deployment another instance may edit or migrate this document.
  // Acknowledge the migration in the same atomic write as the new prices.
  for (;;) {
    const doc = await collection.findOne({ _id: catalogId, migrations: { $ne: catalogUpdate } });
    if (!doc) break;
    const products = upgradeProducts(doc.products, doc.categories, defaults.products);
    const result = await collection.updateOne(
      { _id: catalogId, revision: doc.revision, migrations: { $ne: catalogUpdate } },
      { $set: { products }, $addToSet: { migrations: catalogUpdate }, $inc: { revision: 1 } },
    );
    if (result.matchedCount) break;
  }
}

function readFileCatalog() {
  const catalog = fromFiles();
  if (lists.some((key) => !catalog[key])) throw new Error('Catalog data file missing');
  return catalog;
}

export async function readStore() {
  if (collection) {
    const doc = await collection.findOne({ _id: catalogId });
    if (!doc) throw new Error('Catalog missing from MongoDB');
    return doc;
  }
  return readFileCatalog();
}

export async function changeStore(name, apply) {
  if (!collection) {
    // No await between reading and renaming: JSON mode has one server process.
    const catalog = readFileCatalog();
    const result = apply(catalog);
    writeJson(name, catalog[name]);
    return result;
  }
  for (let attempt = 0; attempt < 12; attempt++) {
    const doc = await readStore();
    const result = apply(doc);
    const write = await collection.updateOne(
      { _id: catalogId, revision: doc.revision },
      { $set: { [name]: doc[name] }, $inc: { revision: 1 } },
    );
    if (write.matchedCount) return result;
  }
  throw Object.assign(new Error('The catalog changed during this edit. Please retry.'), { status: 409 });
}

export async function resetStore(defaults) {
  if (collection) {
    await collection.updateOne({ _id: catalogId }, { $set: defaults, $inc: { revision: 1 } });
  } else {
    for (const name of lists) writeJson(name, defaults[name]);
  }
}

export async function closeStore() {
  await client?.close();
}
