/**
 * Subscriptions page.
 *
 * Category filters, live search and sorting driven by URL params so links from
 * the navbar, footer, homepage and cards all land on a pre-filtered view.
 */

import { motion } from 'framer-motion';
import {
  ChevronDown,
  LayoutGrid,
  MessageCircle,
  MessageSquare,
  RotateCcw,
  SearchX,
  SlidersHorizontal,
  Tag,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CONTACT } from '@shared/site.js';
import { useCatalog } from '../context/CatalogContext.jsx';
import ProductCard from '../components/product/ProductCard.jsx';
import SearchField from '../components/layout/SearchField.jsx';
import { EmptyState, ProductGridSkeleton } from '../components/ui/Feedback.jsx';

const SORT_OPTIONS = [
  { id: 'featured', label: 'Recommended' },
  { id: 'price-asc', label: 'Price: low to high' },
  { id: 'price-desc', label: 'Price: high to low' },
  { id: 'duration-asc', label: 'Duration: shortest' },
  { id: 'duration-desc', label: 'Duration: longest' },
  { id: 'name-asc', label: 'Name: A to Z' },
];

const SORTERS = {
  featured: (a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0),
  'price-asc': (a, b) => a.price - b.price || a.name.localeCompare(b.name),
  'price-desc': (a, b) => b.price - a.price || a.name.localeCompare(b.name),
  'duration-asc': (a, b) => a.durationMonths - b.durationMonths || a.price - b.price,
  'duration-desc': (a, b) => b.durationMonths - a.durationMonths || b.price - a.price,
  'name-asc': (a, b) => a.name.localeCompare(b.name) || a.durationMonths - b.durationMonths,
};

export default function Subscriptions() {
  const { products, categories, categoryName, isLoading, isFallback, counts } = useCatalog();
  const [params, setParams] = useSearchParams();

  const category = params.get('category') ?? 'all';
  const requestedSort = params.get('sort');
  const sort = Object.hasOwn(SORTERS, requestedSort) ? requestedSort : 'featured';
  const query = params.get('q') ?? '';
  const [search, setSearch] = useState(query);

  useEffect(() => {
    setSearch(query);
  }, [query]);

  const update = useCallback(
    (patch) => {
      const next = new URLSearchParams(params);
      Object.entries(patch).forEach(([key, value]) => {
        if (!value || (key === 'category' && value === 'all') || (key === 'sort' && value === 'featured')) next.delete(key);
        else next.set(key, value);
      });
      setParams(next, { replace: true });
    },
    [params, setParams],
  );

  // Debounce typing into the URL so filtering stays smooth.
  useEffect(() => {
    if (search === query) return undefined;
    const timer = window.setTimeout(() => update({ q: search.trim() }), 280);
    return () => window.clearTimeout(timer);
  }, [search, query, update]);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const list = products.filter((product) => {
      if (category !== 'all' && product.category !== category) return false;
      if (!needle) return true;
      const haystack = `${product.name} ${product.duration} ${product.tagline ?? ''} ${categoryName(product.category)}`;
      return haystack.toLowerCase().includes(needle);
    });
    return [...list].sort(SORTERS[sort] ?? SORTERS.featured);
  }, [products, category, query, sort, categoryName]);

  const activeCategory = categories.find((item) => item.id === category);
  const hasFilters = category !== 'all' || Boolean(query) || sort !== 'featured';
  const reset = () => {
    setSearch('');
    setParams(new URLSearchParams(), { replace: true });
  };

  return (
    <div className="pb-24 pt-28 sm:pt-32">
      <div className="container-page">
        <motion.header
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="max-w-2xl"
        >
          <span className="eyebrow">
            <Tag className="h-3 w-3 text-grape-300" />
            {counts.products} plans · {counts.categories} categories
          </span>
          <h1 className="mt-5 font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-[2.6rem]">
            {activeCategory ? activeCategory.name : 'All subscriptions'}
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-slate-400 sm:text-base">
            {activeCategory
              ? activeCategory.description
              : 'Browse every plan RAY BUZZ offers. Filter by category, search by name, or sort by price and duration.'}
          </p>
        </motion.header>

        {isFallback && (
          <p className="mt-6 inline-flex items-center gap-2 rounded-full border border-amber-400/25 bg-amber-500/[0.07] px-3 py-1.5 text-[11px] text-amber-100">
            Offline catalog in use — owner updates may not appear yet.
          </p>
        )}

        {/* ── Toolbar: search + sort + reset ────────────────── */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="mt-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between"
        >
          <div className="w-full lg:max-w-sm">
            <SearchField
              value={search}
              onChange={setSearch}
              onSubmit={(event) => event.preventDefault()}
              placeholder="Search by name, duration or category…"
              label="Search all subscriptions"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500">
              <SlidersHorizontal className="h-3.5 w-3.5" />
              Sort
            </span>
            <div className="relative">
              <select
                value={sort}
                onChange={(event) => update({ sort: event.target.value })}
                aria-label="Sort subscriptions"
                className="appearance-none rounded-full border border-white/10 bg-ink-900/70 py-2 pl-4 pr-9 text-xs font-medium text-slate-200 transition hover:border-white/25 focus:border-grape-400/60 focus:outline-none"
              >
                {SORT_OPTIONS.map((option) => (
                  <option key={option.id} value={option.id} className="bg-ink-900 text-white">
                    {option.label}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
            </div>

            {hasFilters && (
              <button type="button" onClick={reset} className="btn-ghost px-3 py-2 text-xs">
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </button>
            )}
          </div>
        </motion.div>

        {/* ── Category filter chips ─────────────────────────── */}
        <div className="mt-6 flex gap-2 overflow-x-auto pb-2">
          <button
            type="button"
            onClick={() => update({ category: 'all' })}
            aria-pressed={category === 'all'}
            className={`shrink-0 rounded-full border px-4 py-2 text-xs font-semibold transition ${
              category === 'all'
                ? 'border-grape-400/50 bg-grape-500/20 text-white shadow-glow-sm'
                : 'border-white/10 bg-white/[0.03] text-slate-400 hover:border-white/25 hover:text-white'
            }`}
          >
            <span className="inline-flex items-center gap-1.5">
              <LayoutGrid className="h-3.5 w-3.5" />
              All plans
              <span className="text-[10px] opacity-70">{counts.products}</span>
            </span>
          </button>

          {categories.map((item) => {
            const active = item.id === category;
            const count = products.filter((product) => product.category === item.id).length;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => update({ category: item.id })}
                aria-pressed={active}
                className={`shrink-0 rounded-full border px-4 py-2 text-xs font-semibold transition ${
                  active
                    ? 'border-grape-400/50 bg-grape-500/20 text-white shadow-glow-sm'
                    : 'border-white/10 bg-white/[0.03] text-slate-400 hover:border-white/25 hover:text-white'
                }`}
              >
                {item.name}
                <span className="ml-1.5 text-[10px] opacity-70">{count}</span>
              </button>
            );
          })}
        </div>

        {/* ── Grid ─────────────────────────────────────────── */}
        <div className="mt-8">
          {isLoading ? (
            <ProductGridSkeleton count={8} />
          ) : filtered.length === 0 ? (
            <EmptyState
              icon={SearchX}
              title="No plans match your filters"
              message={
                query
                  ? `Nothing found for “${query}”. Try a shorter search term or clear the filters.`
                  : 'This category has no plans yet. Try another category or view all subscriptions.'
              }
              action={
                <button type="button" onClick={reset} className="btn-secondary text-xs">
                  <RotateCcw className="h-3.5 w-3.5" />
                  Clear filters
                </button>
              }
            />
          ) : (
            <>
              <p className="mb-4 text-[11px] font-medium uppercase tracking-[0.14em] text-slate-500">
                Showing {filtered.length} of {counts.products} plans
              </p>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {filtered.map((product, index) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    categoryName={categoryName(product.category)}
                    index={index}
                  />
                ))}
              </div>
            </>
          )}
        </div>

        {/* ── Order notice ─────────────────────────────────── */}
        <div className="mt-14 rounded-3xl border border-white/10 bg-white/[0.03] p-6 text-center backdrop-blur-xl sm:p-8">
          <h2 className="font-display text-lg font-bold text-white sm:text-xl">
            Not sure which plan fits?
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-xs leading-relaxed text-slate-400 sm:text-sm">
            Message the owner with what you need — streaming, AI tools, design software, study
            or storage — and you will get a recommendation from this catalog. No card details
            are ever collected on this site.
          </p>
          <div className="mt-5 flex flex-col justify-center gap-2.5 sm:flex-row">
            <a
              href={CONTACT.whatsapp.link}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-whatsapp text-xs"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              Ask on WhatsApp
            </a>
            <Link to="/#contact" className="btn-secondary text-xs">
              <MessageSquare className="h-3.5 w-3.5" />
              All contact channels
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}