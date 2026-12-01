/**
 * Product card.
 *
 * Shows artwork, name, duration, price and the order action. Hover reveals a
 * subtle glow + lift; the whole card is a link to the plan detail context
 * (subscriptions page) while the order button opens WhatsApp.
 */

import { motion } from 'framer-motion';
import { Check, Clock, Flame, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { formatPrice, monthlyValue } from '@shared/order.js';
import ProductArt from '../brand/ProductArt.jsx';
import OrderButtons from './OrderButtons.jsx';

export default function ProductCard({ product, categoryName, index = 0, featured = false }) {
  const monthly = monthlyValue(product.price, product.durationMonths);
  const showMonthly = product.durationMonths > 1;

  return (
    <motion.article
      initial={{ opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.45, delay: Math.min(index * 0.045, 0.35), ease: [0.22, 1, 0.36, 1] }}
      className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-white/10 bg-white/[0.035] p-5 backdrop-blur-xl transition-all duration-500 hover:-translate-y-1.5 hover:border-grape-400/40 hover:bg-white/[0.06] hover:shadow-glow"
    >
      {/* hover glow */}
      <div
        className="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full bg-grape-500/25 opacity-0 blur-3xl transition-opacity duration-500 group-hover:opacity-100"
        aria-hidden="true"
      />

      <div className="relative flex items-start justify-between gap-3">
        <ProductArt logo={product.logo} name={product.name} size="lg" />

        <div className="flex flex-col items-end gap-1.5">
          {featured && (
            <span className="chip border-grape-400/30 bg-grape-500/15 text-grape-200">
              <Sparkles className="h-3 w-3" />
              Featured
            </span>
          )}
          {product.popular && !featured && (
            <span className="chip border-amber-400/30 bg-amber-500/10 text-amber-200">
              <Flame className="h-3 w-3" />
              Popular
            </span>
          )}
          {categoryName && (
            <span className="text-[10px] font-medium uppercase tracking-wider text-slate-500">
              {categoryName}
            </span>
          )}
        </div>
      </div>

      <div className="relative mt-4 flex-1">
        <h3 className="font-display text-lg font-bold leading-snug text-white transition-colors group-hover:text-grape-100">
          {product.name}
        </h3>

        <div className="mt-2 flex flex-wrap items-center gap-2">
          <span className="chip border-white/10 bg-white/[0.05] text-slate-300">
            <Clock className="h-3 w-3" />
            {product.duration}
          </span>
          {product.tagline && (
            <span className="inline-flex items-center gap-1 text-[11px] text-emerald-300/90">
              <Check className="h-3 w-3" />
              Manual confirmation
            </span>
          )}
        </div>

        {product.tagline && (
          <p className="mt-2.5 line-clamp-2 text-xs leading-relaxed text-slate-400">
            {product.tagline}
          </p>
        )}
      </div>

      <div className="relative z-10 mt-5 flex items-end justify-between gap-3 border-t border-white/[0.08] pt-4">
        <div className="min-w-0">
          <p className="font-display text-2xl font-extrabold tracking-tight text-white">
            {formatPrice(product.price)}
          </p>
          <p className="mt-0.5 text-[10px] text-slate-500">
            {showMonthly ? `≈ ${formatPrice(monthly)} / month` : 'One-time plan price'}
          </p>
        </div>

        <div className="shrink-0">
          <OrderButtons product={product} variant="compact" />
        </div>
      </div>

      <Link
        to={`/subscriptions?q=${encodeURIComponent(product.name)}`}
        className="absolute inset-0 z-0"
        aria-label={`View ${product.name} ${product.duration} plans`}
        tabIndex={-1}
      />
      <style>{`
        .group:hover .btn-whatsapp { position: relative; z-index: 1; }
      `}</style>
    </motion.article>
  );
}