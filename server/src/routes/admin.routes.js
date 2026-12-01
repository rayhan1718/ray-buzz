/**
 * Admin routes: login + full product/category management.
 * Every route except /login is protected by requireAdmin.
 */

import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { getCatalog, productsRepo, categoriesRepo } from '../store/repository.js';
import { adminIsConfigured, checkPassword, issueToken, requireAdmin } from '../middleware/adminAuth.js';
import {
  asyncRoute,
  parseCategoryPayload,
  parseProductPayload,
} from '../utils/validate.js';

const router = Router();

router.use((req, res, next) => { res.set('Cache-Control', 'no-store'); next(); });

router.get('/status', (req, res) => {
  res.json({ configured: adminIsConfigured() });
});

router.post(
  '/login',
  rateLimit({
    windowMs: 15 * 60 * 1000, limit: 12, skipSuccessfulRequests: true,
    standardHeaders: 'draft-7', legacyHeaders: false,
    message: { error: 'Too many sign-in attempts. Please try again in 15 minutes.', code: 'LOGIN_LIMIT' },
  }),
  asyncRoute((req, res) => {
    if (!adminIsConfigured()) {
      return res.status(503).json({
        error:
          'Admin login is not configured. Set ADMIN_PASSWORD and ADMIN_TOKEN_SECRET in server/.env, then restart the server.',
        code: 'ADMIN_NOT_CONFIGURED',
      });
    }

    const { password } = req.body ?? {};
    if (!checkPassword(password)) {
      return res.status(401).json({ error: 'Incorrect password.', code: 'ADMIN_BAD_PASSWORD' });
    }

    return res.json({ token: issueToken(), expiresInMs: 8 * 60 * 60 * 1000 });
  }),
);

router.use(requireAdmin);

router.get('/catalog', async (req, res) => res.json(await getCatalog()));

function registerCatalogRoutes(path, repo, parse) {
  router.post(path, async (req, res) => {
    const payload = parse(req.body ?? {});
    res.status(201).json(await repo.create(payload));
  });
  router.patch(path + '/:id', async (req, res) => {
    const patch = parse(req.body ?? {}, { partial: true });
    res.json(await repo.update(req.params.id, patch));
  });
  router.delete(path + '/:id', async (req, res) => res.json(await repo.remove(req.params.id)));
}

registerCatalogRoutes('/products', productsRepo, parseProductPayload);
registerCatalogRoutes('/categories', categoriesRepo, parseCategoryPayload);

export default router;
