import assert from 'node:assert/strict';
import { PRODUCTS, CATEGORIES } from '../../../shared/catalog.js';

const expected = [
  ['Netflix', 1, 349],
  ['Disney Plus with VPN', 1, 299],
  ['Canva Pro', 1, 50],
  ['Canva Pro', 6, 249],
  ['Prime Video', 1, 149],
  ['Crunchyroll Mega Plan', 1, 99],
  ['HBO Max', 1, 249],
  ['Apple TV', 1, 149],
  ['Peacock TV', 1, 149],
  ['Adobe Premiere Pro', 1, 299],
  ['ChatGPT Plus Personal Account', 1, 399],
  ['Gemini Pro 5TB Family Shared', 12, 149],
  ['Gemini Plus 5TB Family Shared', 12, 99],
  ['YouTube Premium Family Shared', 1, 49],
  ['Spotify Premium Family Shared', 1, 49],
  ['Duolingo Super', 1, 49],
  ['Microsoft 365 Premium', 1, 99],
  ['Microsoft 365 Premium', 12, 999],
];

const visible = PRODUCTS.filter((plan) => plan.enabled);
assert.deepEqual(visible.map((p) => [p.name, p.durationMonths, p.price]), expected);
assert.equal(new Set(visible.map((p) => p.name)).size, 16);
assert.equal(new Set(PRODUCTS.map((p) => p.id)).size, PRODUCTS.length);
assert.deepEqual(PRODUCTS.filter((p) => !p.enabled).map((p) => p.id), [
  'canva-pro-12-months', 'chatgpt-go-1-month',
  'google-storage-5tb-gemini-18-months', 'microsoft-365-premium-6-months',
]);
assert.equal(CATEGORIES.length, 5);
for (const plan of PRODUCTS) {
  assert.ok(CATEGORIES.some((c) => c.id === plan.category), plan.id);
  assert.equal(plan.duration, plan.durationMonths === 1 ? '1 Month' : plan.durationMonths + ' Months');
}
console.log('Catalog verified: 16 subscriptions, 18 visible plans, 4 hidden plans, 5 categories.');
