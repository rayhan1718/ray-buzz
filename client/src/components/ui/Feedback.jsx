/**
 * Reusable UI primitives: section headings, skeleton loaders and state panels.
 */

import { motion } from 'framer-motion';
import { AlertTriangle, Info } from 'lucide-react';

/* ── Section heading ─────────────────────────────────────── */
export function SectionHeading({ eyebrow, title, description, align = 'center', className = '' }) {
  return (
    <div
      className={`${align === 'center' ? 'mx-auto max-w-2xl text-center' : 'max-w-2xl'} ${className}`}
    >
      {eyebrow && (
        <motion.span
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.5 }}
          className="eyebrow mb-5"
        >
          {eyebrow}
        </motion.span>
      )}
      <motion.h2
        initial={{ opacity: 0, y: 14 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-60px' }}
        transition={{ duration: 0.55, delay: 0.05 }}
        className="h2"
      >
        {title}
      </motion.h2>
      {description && (
        <motion.p
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.55, delay: 0.1 }}
          className="lead mt-4"
        >
          {description}
        </motion.p>
      )}
    </div>
  );
}

/* ── Skeletons ───────────────────────────────────────────── */
export function Skeleton({ className = '' }) {
  return (
    <div
      className={`relative overflow-hidden rounded-xl bg-white/[0.06] ${className}`}
      aria-hidden="true"
    >
      <div className="absolute inset-0 -translate-x-full animate-shimmer bg-gradient-to-r from-transparent via-white/10 to-transparent" />
    </div>
  );
}

export function ProductCardSkeleton() {
  return (
    <div className="glass flex flex-col gap-4 p-5">
      <div className="flex items-start justify-between">
        <Skeleton className="h-16 w-16 rounded-2xl" />
        <Skeleton className="h-6 w-16 rounded-full" />
      </div>
      <Skeleton className="h-5 w-3/4" />
      <Skeleton className="h-3.5 w-full" />
      <Skeleton className="h-3.5 w-2/3" />
      <div className="mt-2 flex items-center justify-between">
        <Skeleton className="h-7 w-24" />
        <Skeleton className="h-10 w-28 rounded-full" />
      </div>
    </div>
  );
}

export function ProductGridSkeleton({ count = 8 }) {
  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {Array.from({ length: count }).map((_, index) => (
        <ProductCardSkeleton key={index} />
      ))}
    </div>
  );
}

/* ── States ──────────────────────────────────────────────── */
export function ErrorState({
  title = 'Something went wrong',
  message,
  onRetry,
  retryLabel = 'Try again',
}) {
  return (
    <div className="glass mx-auto flex max-w-lg flex-col items-center gap-4 p-8 text-center">
      <span className="grid h-12 w-12 place-items-center rounded-2xl bg-rose-500/15 text-rose-300">
        <AlertTriangle className="h-6 w-6" />
      </span>
      <div>
        <h3 className="text-lg font-semibold text-white">{title}</h3>
        {message && <p className="mt-2 text-sm leading-relaxed text-slate-400">{message}</p>}
      </div>
      {onRetry && (
        <button type="button" onClick={onRetry} className="btn-secondary">
          {retryLabel}
        </button>
      )}
    </div>
  );
}

export function EmptyState({ icon: Icon = Info, title, message, action }) {
  return (
    <div className="glass flex flex-col items-center gap-4 p-10 text-center">
      <span className="grid h-12 w-12 place-items-center rounded-2xl bg-grape-500/15 text-grape-300">
        <Icon className="h-6 w-6" />
      </span>
      <div>
        <h3 className="text-lg font-semibold text-white">{title}</h3>
        {message && <p className="mt-2 text-sm leading-relaxed text-slate-400">{message}</p>}
      </div>
      {action}
    </div>
  );
}

export function InlineSpinner({ className = 'h-4 w-4' }) {
  return (
    <span
      className={`inline-block animate-spin rounded-full border-2 border-current border-t-transparent ${className}`}
      role="status"
      aria-label="Loading"
    />
  );
}