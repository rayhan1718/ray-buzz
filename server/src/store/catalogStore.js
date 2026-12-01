// Mutations run against one catalog snapshot, including category reference checks.
// The small catalog fits in one Mongo document so a replica set is optional.
import { MongoClient } from 'mongodb';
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
    return;
  }
  client = new MongoClient(config.mongoUri, { serverSelectionTimeoutMS: 8000 });
  await client.connect();
  collection = client.db().collection('catalog');
  if (!await collection.findOne({ _id: catalogId }, { projection: { _id: 1 } })) {
    try {
      await collection.insertOne({ _id: catalogId, revision: 0, ...fromFiles(defaults) });
    } catch (error) {
      if (error.code !== 11000) throw error; // Another instance seeded it first.
    }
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
