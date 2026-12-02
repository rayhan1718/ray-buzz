/**
 * Catalog context.
 *
 * Loads the catalog once, keeps it in memory for every page, and falls back to
 * the bundled shared/catalog.js if the API is unreachable — the storefront is
 * never blank, even while the backend is offline.
 */

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { CATEGORIES as FALLBACK_CATEGORIES, PRODUCTS as FALLBACK_PRODUCTS } from '@shared/catalog.js';
import { groupPlans } from '../lib/groupPlans.js';
import { api } from '../lib/api.js';

const CatalogContext = createContext(null);

const bySort = (a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0);

const fallbackCatalog = () => ({
  categories: FALLBACK_CATEGORIES.map((category, index) => ({
    ...category,
    enabled: true,
    sortOrder: index + 1,
  })).sort(bySort),
  products: FALLBACK_PRODUCTS.map((product) => ({ ...product })).sort(bySort),
});

export function CatalogProvider({ children }) {
  const [state, setState] = useState({
    categories: [],
    products: [],
    status: 'loading', // loading | ready | fallback | error
    error: null,
  });

  const revision = useRef(0);
  const lastLive = useRef(null);
  const load = useCallback(async () => {
    const request = ++revision.current;
    setState((current) => ({ ...current, status: 'loading', error: null }));
    try {
      const data = await api.catalog();
      if (request !== revision.current) return false;
      if (!Array.isArray(data.categories) || !Array.isArray(data.products)) throw new Error('Invalid catalog response.');
      const categories = data.categories.sort(bySort);
      const products = (data.products ?? []).sort(bySort);

      lastLive.current = { categories, products };
      setState({ ...lastLive.current, status: 'ready', error: null });
      return true;
    } catch (error) {
      if (request !== revision.current) return false;
      const local = lastLive.current ?? fallbackCatalog();
      setState({
        ...local,
        status: 'fallback',
        error: error.message ?? 'Could not reach the catalog API.',
      });
      return false;
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const enabledProducts = useMemo(
    () => state.products.filter((product) => product.enabled !== false),
    [state.products],
  );

  const enabledCategories = useMemo(
    () => state.categories.filter((category) => category.enabled !== false),
    [state.categories],
  );

  const value = useMemo(() => {
    const groups = groupPlans(enabledProducts);
    const services = [...groups.values()];
    const featured = services.filter((group) => group.plans.some((plan) => plan.featured));
    const popular = services.filter((group) => group.plans.some((plan) => plan.popular));
    const priceRange = enabledProducts.length
      ? {
          min: Math.min(...enabledProducts.map((product) => product.price)),
          max: Math.max(...enabledProducts.map((product) => product.price)),
        }
      : { min: 0, max: 0 };

    return {
      ...state,
      products: enabledProducts,
      groups,
      allProducts: state.products,
      categories: enabledCategories,
      allCategories: state.categories,
      featured: featured.slice(0, 8),
      popular: popular.slice(0, 8),
      priceRange,
      counts: {
        products: enabledProducts.length,
        categories: enabledCategories.length,
      },
      categoryById: new Map(state.categories.map((category) => [category.id, category])),
      categoryName: (id) => state.categories.find((category) => category.id === id)?.name ?? 'Other',
      isLoading: state.status === 'loading',
      isFallback: state.status === 'fallback',
      reload: load,
    };
  }, [state, enabledProducts, enabledCategories, load]);

  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>;
}

export function useCatalog() {
  const context = useContext(CatalogContext);
  if (!context) throw new Error('useCatalog must be used inside <CatalogProvider>.');
  return context;
}