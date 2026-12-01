/**
 * Hero — the first impression.
 *
 * Animated headline, catalog-derived trust stats and a floating showcase of
 * real products (driven by the catalog context, never hardcoded).
 */

import { motion } from 'framer-motion';
import { ArrowRight, MessageCircle, ShieldCheck, Sparkles, Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import { BRAND, CONTACT } from '@shared/site.js';
import { buildStoreHighlights } from '@shared/content.js';
import { formatPrice } from '@shared/order.js';
import { useCatalog } from '../../context/CatalogContext.jsx';
import ProductArt from '../brand/ProductArt.jsx';

const EASE = [0.22, 1, 0.36, 1];

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.7, delay, ease: EASE },
});

export default function Hero() {
  const { products, counts, priceRange } = useCatalog();
  const highlights = buildStoreHighlights({ productCount: counts.products, categoryCount: counts.categories });
  const showcase = products.slice(0, 5);

  return (
    <section className="relative overflow-hidden pt-32 pb-16 sm:pt-40 sm:pb-20 lg:pt-44">
      <div className="container-page relative">
        <div className="grid items-center gap-14 lg:grid-cols-[1.08fr_0.92fr] lg:gap-10">
          <div className="max-w-2xl">
            <motion.div {...fadeUp(0)}>
              <span className="eyebrow">
                <Sparkles className="h-3 w-3 text-grape-300" />
                {BRAND.tagline}
              </span>
            </motion.div>

            <motion.h1
              {...fadeUp(0.08)}
              className="mt-6 font-display text-[2.15rem] font-extrabold leading-[1.1] tracking-tight text-white sm:text-5xl lg:text-[3.4rem]"
            >
              Your Trusted Store for{' '}
              <span className="relative inline-block">
                <span className="text-gradient-accent">Premium Digital</span>
                <motion.span
                  className="absolute -bottom-1 left-0 h-[3px] w-full rounded-full bg-gradient-to-r from-grape-500 via-neon-lilac to-neon-pink"
                  initial={{ scaleX: 0, originX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: 1, delay: 0.8, ease: EASE }}
                />
              </span>{' '}
              Subscriptions
            </motion.h1>

            <motion.p
              {...fadeUp(0.16)}
              className="mt-6 max-w-xl text-base leading-relaxed text-slate-400 sm:text-lg"
            >
              {BRAND.subtitle} Streaming, AI tools, design software, education and cloud
              storage — all priced in BDT and confirmed personally by the owner.
            </motion.p>

            <motion.div
              {...fadeUp(0.24)}
              className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center"
            >
              <Link to="/subscriptions" className="btn-primary group px-7 py-3.5 text-sm">
                Browse Subscriptions
                <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
              <a
                href={CONTACT.whatsapp.link}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-secondary px-7 py-3.5 text-sm"
              >
                <MessageCircle className="h-4 w-4 text-emerald-400" />
                Order on WhatsApp
              </a>
            </motion.div>

            <motion.div
              {...fadeUp(0.32)}
              className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 text-[11px] font-medium text-slate-400"
            >
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
                No online payment required
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Star className="h-3.5 w-3.5 text-amber-400" />
                {counts.products ? 'Plans from ' + formatPrice(priceRange.min) : 'BDT pricing'}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MessageCircle className="h-3.5 w-3.5 text-sky-400" />
                Direct owner support
              </span>
            </motion.div>
          </div>

          {/* ── Floating showcase ──────────────── */}
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 30 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.2, ease: EASE }}
            className="relative mx-auto w-full max-w-md lg:mx-0"
            aria-hidden="true"
          >
            <div className="glass-strong relative overflow-hidden p-4 shadow-card">
              <div className="flex items-center justify-between px-1 pb-3">
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-rose-400/80" />
                  <span className="h-2 w-2 rounded-full bg-amber-400/80" />
                  <span className="h-2 w-2 rounded-full bg-emerald-400/80" />
                </div>
                <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">
                  Live catalog
                </span>
              </div>

              <div className="space-y-2">
                {showcase.map((product, index) => (
                  <motion.div
                    key={product.id}
                    initial={{ opacity: 0, x: 22 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.55, delay: 0.45 + index * 0.09 }}
                    className="flex items-center gap-3 rounded-2xl border border-white/[0.07] bg-white/[0.03] p-2.5 transition-colors hover:border-grape-400/30 hover:bg-white/[0.06]"
                  >
                    <ProductArt logo={product.logo} name={product.name} size="sm" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-semibold text-white">{product.name}</p>
                      <p className="text-[10px] text-slate-500">{product.duration}</p>
                    </div>
                    <span className="shrink-0 font-display text-sm font-bold text-grape-200">
                      {formatPrice(product.price)}
                    </span>
                  </motion.div>
                ))}
              </div>
            </div>

            <motion.div
              animate={{ y: [0, -12, 0] }}
              transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute -left-4 top-14 hidden rounded-2xl border border-white/10 bg-ink-850/90 px-3.5 py-2.5 shadow-glow-sm backdrop-blur-xl sm:block"
            >
              <p className="font-display text-lg font-extrabold text-white">{counts.products}</p>
              <p className="text-[9px] uppercase tracking-wider text-slate-400">Plans</p>
            </motion.div>

            <motion.div
              animate={{ y: [0, 14, 0] }}
              transition={{ duration: 6.5, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute -right-3 bottom-16 hidden rounded-2xl border border-emerald-400/20 bg-emerald-500/10 px-3.5 py-2.5 shadow-glow-sm backdrop-blur-xl sm:block"
            >
              <p className="text-[9px] uppercase tracking-wider text-emerald-200">Orders via</p>
              <p className="text-xs font-bold text-white">WhatsApp</p>
            </motion.div>
          </motion.div>
        </div>

        {/* ── Trust stats ─────────────────────────── */}
        <motion.dl
          initial={{ opacity: 0, y: 26 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.55 }}
          className="mt-16 grid grid-cols-2 gap-3 sm:mt-20 sm:grid-cols-4 sm:gap-4"
        >
          {highlights.map((item) => (
            <div
              key={item.label}
              className="rounded-2xl border border-white/[0.08] bg-white/[0.025] px-4 py-4 text-center backdrop-blur-sm transition-colors hover:border-grape-400/25 hover:bg-white/[0.05]"
            >
              <dt className="sr-only">{item.label}</dt>
              <dd>
                <p className="font-display text-2xl font-extrabold text-white sm:text-3xl">
                  {item.value}
                </p>
                <p className="mt-1 text-[10px] font-medium uppercase tracking-[0.12em] text-slate-500">
                  {item.label}
                </p>
              </dd>
            </div>
          ))}
        </motion.dl>
      </div>
    </section>
  );
}
