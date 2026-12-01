/**
 * Catalog integrity check (dev only).
 * Run with: node server/src/scripts/verify-catalog.js
 */

import { PRODUCTS, CATEGORIES } from '../../../shared/catalog.js';

const EXPECTED = [
  ['Netflix', '1 Month', 199],
  ['Disney Plus', '1 Month', 199],
  ['Canva Pro', '1 Month', 40],
  ['Canva Pro', '6 Months', 200],
  ['Canva Pro', '12 Months', 350],
  ['Prime Video', '1 Month', 149],
  ['Crunchyroll Mega Plan', '1 Month', 99],
  ['HBO Max', '1 Month', 199],
  ['Apple TV', '1 Month', 99],
  ['Peacock TV', '1 Month', 99],
  ['Adobe Premiere Pro', '1 Month', 199],
  ['ChatGPT Go', '1 Month', 100],
  ['ChatGPT Plus', '1 Month', 199],
  ['Google Storage 5TB + Gemini Pro', '12 Months', 99],
  ['Google Storage 5TB + Gemini Pro', '18 Months', 149],
  ['YouTube Premium', '1 Month', 30],
  ['Spotify Premium', '1 Month', 49],
  ['Duolingo Premium', '1 Month', 49],
  ['Microsoft 365 Premium', '1 Month', 99],
  ['Microsoft 365 Premium', '6 Months', 299],
  ['Microsoft 365 Premium', '12 Months', 499],
];

const EXPECTED_CATEGORIES = [
  'Streaming Services',
  'AI & Productivity',
  'Design & Creative',
  'Education',
  'Cloud Storage',
];

let failures = 0;
const fail = (message) => {
  failures += 1;
  console.error(`  ✖ ${message}`);
};

if (PRODUCTS.length !== EXPECTED.length) {
  fail(`Product count is ${PRODUCTS.length}, expected ${EXPECTED.length}`);
}

EXPECTED.forEach(([name, duration, price], index) => {
  const product = PRODUCTS[index];
  if (!product) return fail(`Missing product at index ${index}: ${name}`);
  if (product.name !== name) fail(`#${index} name "${product.name}" !== "${name}"`);
  if (product.duration !== duration) fail(`#${index} (${name}) duration "${product.duration}" !== "${duration}"`);
  if (product.price !== price) fail(`#${index} (${name}) price ${product.price} !== ${price}`);
  if (!CATEGORIES.some((category) => category.id === product.category)) {
    fail(`#${index} (${name}) unknown category "${product.category}"`);
  }
});

const ids = new Set(PRODUCTS.map((product) => product.id));
if (ids.size !== PRODUCTS.length) fail('Duplicate product ids detected');

const names = CATEGORIES.map((category) => category.name);
EXPECTED_CATEGORIES.forEach((name) => {
  if (!names.includes(name)) fail(`Missing category "${name}"`);
});

const priced = (label, list) =>
  console.log(`  ${label}: ${list.map((p) => `${p.name} ${p.duration} ৳${p.price}`).join(' | ')}`);

if (failures === 0) {
  console.log(`✔ Catalog verified: ${PRODUCTS.length} products, ${CATEGORIES.length} categories, unique ids.`);
  console.log('');
  priced('Streaming', PRODUCTS.filter((p) => p.category === 'streaming'));
  priced('AI', PRODUCTS.filter((p) => p.category === 'ai-productivity'));
  priced('Design', PRODUCTS.filter((p) => p.category === 'design'));
  priced('Education', PRODUCTS.filter((p) => p.category === 'education'));
  priced('Cloud', PRODUCTS.filter((p) => p.category === 'cloud'));
} else {
  console.error(`✖ ${failures} catalog problem(s) found.`);
  process.exitCode = 1;
}