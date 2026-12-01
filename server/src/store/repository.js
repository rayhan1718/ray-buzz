/**
 * Catalog repository — the API's view of products and categories.
 *
 * On first boot the JSON files are seeded from shared/catalog.js, which is the
 * canonical product list. After that the admin dashboard owns the data; the
 * seed only runs when a file is missing so owner edits are never overwritten.
 */

import { CATEGORIES as SEED_CATEGORIES, PRODUCTS as SEED_PRODUCTS } from '../../../shared/catalog.js';
import { readStore, changeStore, initializeStore, resetStore } from './catalogStore.js';

const normaliseProduct = (product, index) => ({
  id: String(product.id),
  name: String(product.name).trim(),
  category: String(product.category),
  duration: String(product.duration).trim(),
  durationMonths: Number(product.durationMonths) || 1,
  price: Number(product.price) || 0,
  logo: product.logo ?? 'default',
  tagline: product.tagline ?? '',
  featured: Boolean(product.featured),
  popular: Boolean(product.popular),
  enabled: product.enabled !== false,
  sortOrder: Number.isFinite(Number(product.sortOrder)) ? Number(product.sortOrder) : index + 1,
  updatedAt: product.updatedAt ?? new Date().toISOString(),
});

const normaliseCategory = (category, index) => ({
  id: String(category.id),
  name: String(category.name).trim(),
  description: category.description ?? '',
  icon: category.icon ?? 'Tag',
  enabled: category.enabled !== false,
  sortOrder: Number.isFinite(Number(category.sortOrder)) ? Number(category.sortOrder) : index + 1,
});

const seedCatalog = () => ({
  categories: SEED_CATEGORIES.map(normaliseCategory),
  products: SEED_PRODUCTS.map(normaliseProduct),
});

export const seedIfNeeded = () => initializeStore(seedCatalog());
export const resetCatalog = () => resetStore(seedCatalog());
const byOrder = (a, b) => a.sortOrder - b.sortOrder;

export async function getCatalog({ publicOnly = false } = {}) {
  const data = await readStore();
  const categories = data.categories.map(normaliseCategory).sort(byOrder);
  const products = data.products.map(normaliseProduct).sort(byOrder);
  if (!publicOnly) return { categories, products };
  // The category editor promises that visible plans remain in All plans
  // when their category is hidden from navigation.
  return {
    categories: categories.filter((category) => category.enabled),
    products: products.filter((product) => product.enabled),
  };
}

function reject(message, status) {
  throw Object.assign(new Error(message), { status });
}

function repository(key, singular, normalize) {
  return {
    create(payload) {
      return changeStore(key, (catalog) => {
        const rows = catalog[key];
        if (rows.some((row) => row.id === payload.id)) reject('This ID already exists.', 409);
        if (key === 'products' && !catalog.categories.some((c) => c.id === payload.category)) {
          reject('Select an existing category.', 422);
        }
        const item = normalize(payload, rows.length);
        rows.push(item);
        return { [singular]: item, [key]: rows.sort(byOrder) };
      });
    },
    update(id, patch) {
      return changeStore(key, (catalog) => {
        const rows = catalog[key];
        const index = rows.findIndex((row) => row.id === id);
        if (index < 0) reject('Item not found.', 404);
        if (key === 'products' && patch.category && !catalog.categories.some((c) => c.id === patch.category)) {
          reject('Select an existing category.', 422);
        }
        const item = normalize({ ...rows[index], ...patch, id, updatedAt: new Date().toISOString() }, index);
        rows[index] = item;
        return { [singular]: item, [key]: rows.sort(byOrder) };
      });
    },
    remove(id) {
      return changeStore(key, (catalog) => {
        const rows = catalog[key];
        const index = rows.findIndex((row) => row.id === id);
        if (index < 0) reject('Item not found.', 404);
        if (key === 'categories' && catalog.products.some((product) => product.category === id)) {
          reject('This category still has products. Move or delete them first.', 409);
        }
        rows.splice(index, 1);
        return { id, deleted: true, [key]: rows.sort(byOrder) };
      });
    },
  };
}

export const productsRepo = repository('products', 'product', normaliseProduct);
export const categoriesRepo = repository('categories', 'category', normaliseCategory);
