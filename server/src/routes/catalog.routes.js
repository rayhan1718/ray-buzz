import { Router } from 'express';
import { getCatalog } from '../store/repository.js';

const router = Router();
const publicCatalog = () => getCatalog({ publicOnly: true });

router.get('/catalog', async (req, res) => res.json(await publicCatalog()));

router.get('/categories', async (req, res) => {
  const { categories } = await publicCatalog();
  res.json({ categories });
});

router.get('/products', async (req, res) => {
  const { category, q } = req.query;
  const { products } = await publicCatalog();
  const needle = String(q ?? '').trim().toLowerCase();
  res.json({ products: products.filter((product) =>
    (!category || category === 'all' || product.category === category) &&
    (product.name + ' ' + product.duration + ' ' + product.tagline).toLowerCase().includes(needle)
  ) });
});

router.get('/products/:id', async (req, res) => {
  const { products } = await publicCatalog();
  const product = products.find((item) => item.id === req.params.id);
  if (!product) return res.status(404).json({ error: 'Product not found.', code: 'PRODUCT_NOT_FOUND' });
  res.json({ product });
});

export default router;
