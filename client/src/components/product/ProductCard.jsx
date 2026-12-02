import { useState } from 'react';
import { Check, Clock, Flame, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { formatDualPrice, formatPrice, formatUsd, monthlyValue } from '@shared/order.js';
import ProductArt from '../brand/ProductArt.jsx';
import OrderButtons from './OrderButtons.jsx';

export default function ProductCard({ group, categoryName, featured = false }) {
  const { plans } = group;
  const [selectedId, setSelectedId] = useState(group.initialId ?? plans[0].id);
  const product = plans.find((plan) => plan.id === selectedId) ?? plans[0];

  return (
    <article className="product-card group relative flex h-full min-w-0 flex-col rounded-2xl border border-white/10 bg-white/[0.035] p-2.5 sm:rounded-3xl sm:p-5">
      <div className="flex items-start justify-between gap-1 sm:gap-3">
        <ProductArt logo={product.logo} name={product.name} size="lg" className="plan-art" />
        <div className="hidden flex-col items-end gap-1.5 sm:flex">
          {featured ? (
            <span className="chip border-grape-400/30 bg-grape-500/15 text-grape-200">
              <Sparkles size={12} /> Featured
            </span>
          ) : product.popular && (
            <span className="chip border-amber-400/30 bg-amber-500/10 text-amber-200">
              <Flame size={12} /> Popular
            </span>
          )}
          <span className="text-right text-[10px] uppercase tracking-wider text-slate-500">{categoryName}</span>
        </div>
      </div>
      <div className="mt-2 flex-1 sm:mt-4">
        <h3 className="break-words font-display text-sm font-bold leading-snug text-white sm:text-lg">
          <Link to={'/subscriptions?q=' + encodeURIComponent(product.name)}>{product.name}</Link>
        </h3>
        <div className="mt-2 flex flex-wrap items-center gap-1 sm:gap-2">
          {plans.length > 1 ? (
            <div role="group" aria-label={product.name + ' duration'} className="duration-picker">
              {plans.map((plan) => (
                <button key={plan.id} type="button" aria-label={plan.duration} aria-pressed={plan.id === product.id}
                  onClick={() => setSelectedId(plan.id)}>
                  {plan.durationMonths}M
                </button>
              ))}
            </div>
          ) : (
            <span className="inline-flex items-center gap-1 text-xs text-slate-300 sm:rounded-full sm:border sm:border-white/10 sm:px-2.5 sm:py-1">
              <Clock size={12} /> {product.duration}
            </span>
          )}
          {product.tagline && <span className="hidden items-center gap-1 text-[11px] text-emerald-300/90 sm:inline-flex">
            <Check size={12} /> Manual confirmation
          </span>}
        </div>
        {product.tagline && <p className="mt-2.5 hidden text-xs leading-relaxed text-slate-400 sm:line-clamp-2">{product.tagline}</p>}
      </div>
      <div className="plan-footer mt-2.5 flex flex-wrap items-end justify-between gap-2 border-t border-white/[0.08] pt-2 sm:mt-5 sm:pt-4">
        <div aria-live="polite" aria-atomic="true" className="min-w-0">
          <p className="font-display text-lg font-extrabold tracking-tight text-white sm:text-2xl">{formatPrice(product.price)}</p>
          <p className="text-[11px] text-grape-200">≈ {formatUsd(product.price)} USD</p>
          {product.durationMonths > 1 && <p className="mt-0.5 hidden text-[10px] text-slate-400 sm:block">
            {formatDualPrice(monthlyValue(product.price, product.durationMonths))} / month
          </p>}
        </div>
        <div className="plan-actions w-full sm:w-auto"><OrderButtons product={product} variant="compact" /></div>
      </div>
    </article>
  );
}
