/**
 * Admin form components.
 *
 * `Modal` is the shared sheet used by both editors; `ProductForm` and
 * `CategoryForm` mirror exactly the payloads accepted by
 * server/src/utils/validate.js (name, category, duration, price, logo, tagline,
 * featured, popular, enabled, sortOrder).
 */

import { AnimatePresence, motion } from 'framer-motion';
import { Loader2, Save, X } from 'lucide-react';
import { cloneElement, useEffect, useId, useRef, useState } from 'react';

const LOGO_OPTIONS = [
  'netflix',
  'disney-plus',
  'canva',
  'prime-video',
  'crunchyroll',
  'hbo-max',
  'apple-tv',
  'peacock',
  'premiere-pro',
  'chatgpt',
  'google-storage',
  'youtube',
  'spotify',
  'duolingo',
  'microsoft-365',
  'default',
];

const ICON_OPTIONS = ['Clapperboard', 'Bot', 'Palette', 'GraduationCap', 'CloudUpload', 'Tag'];

/* ── Modal shell ─────────────────────────────────────────── */
export function Modal({ open, title, description, onClose, children }) {
  const dialogRef = useRef(null);
  const closeRef = useRef(onClose);
  useEffect(() => { closeRef.current = onClose; }, [onClose]);
  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement;
    const overflow = document.body.style.overflow;
    const focusable = () => [...(dialogRef.current?.querySelectorAll(
      'button:enabled, input:enabled, select:enabled, textarea:enabled, a[href]') || [])];
    focusable()[0]?.focus();
    const onKey = (event) => {
      if (event.key === 'Escape') closeRef.current?.();
      if (event.key !== 'Tab') return;
      const nodes = focusable();
      const first = nodes[0], last = nodes[nodes.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = overflow;
      if (previous?.isConnected) previous.focus({ preventScroll: true });
    };
  }, [open]);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[110] flex items-start justify-center overflow-y-auto p-4 sm:p-8">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-ink-950/80 backdrop-blur-sm"
            onClick={onClose}
            aria-hidden="true"
          />
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 360, damping: 32 }}
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-label={title}
            className="relative my-4 w-full max-w-2xl overflow-hidden rounded-3xl border border-white/12 bg-ink-850/95 shadow-2xl backdrop-blur-2xl"
          >
            <div className="flex items-start justify-between gap-4 border-b border-white/10 px-5 py-4">
              <div>
                <h2 className="font-display text-base font-bold text-white">{title}</h2>
                {description && <p className="mt-1 text-[11px] text-slate-400">{description}</p>}
              </div>
              <button
                type="button"
                onClick={onClose}
                className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-slate-400 transition hover:bg-white/10 hover:text-white"
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {children}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

/* ── Small field helpers ─────────────────────────────────── */
function Field({ label, hint, children, className = '' }) {
  const id = useId();
  return (
    <label className={`block ${className}`} htmlFor={id}>
      <span id={id + '-label'} className="label">{label}</span>
      {cloneElement(children, { id, 'aria-labelledby': id + '-label', 'aria-describedby': hint ? id + '-hint' : undefined })}
      {hint && <span id={id + '-hint'} className="mt-1 block text-[10px] leading-relaxed text-slate-500">{hint}</span>}
    </label>
  );
}

function Toggle({ label, checked, onChange, hint }) {
  return (
    <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-white/10 bg-white/[0.02] px-3 py-2.5">
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="mt-0.5 h-4 w-4 shrink-0 accent-grape-500"
      />
      <span className="min-w-0">
        <span className="block text-xs font-semibold text-slate-200">{label}</span>
        {hint && <span className="mt-0.5 block text-[10px] leading-relaxed text-slate-500">{hint}</span>}
      </span>
    </label>
  );
}

/* ── Product editor ──────────────────────────────────────── */
const emptyProduct = {
  name: '',
  category: '',
  duration: '1 Month',
  price: '',
  logo: 'default',
  tagline: '',
  featured: false,
  popular: false,
  enabled: true,
  sortOrder: '',
};

export function ProductForm({ product, categories, onSubmit, onCancel, saving, error }) {
  const isEdit = Boolean(product?.id);
  const [form, setForm] = useState(emptyProduct);

  useEffect(() => {
    setForm({
      ...emptyProduct,
      ...(product ?? {}),
      price: product?.price ?? '',
      sortOrder: product?.sortOrder ?? '',
      category: product?.category ?? categories[0]?.id ?? '',
    });
  }, [product, categories]);

  const set = (key) => (event) => {
    const value = event.target.type === 'checkbox' ? event.target.checked : event.target.value;
    setForm((current) => ({ ...current, [key]: value }));
  };

  const submit = (event) => {
    event.preventDefault();
    const payload = {
      name: form.name.trim(),
      category: form.category,
      duration: form.duration.trim(),
      price: Number(form.price),
      logo: form.logo,
      tagline: form.tagline.trim(),
      featured: Boolean(form.featured),
      popular: Boolean(form.popular),
      enabled: Boolean(form.enabled),
    };
    if (String(form.sortOrder).trim()) payload.sortOrder = Number(form.sortOrder);
    onSubmit(payload);
  };

  return (
    <form onSubmit={submit} className="space-y-4 px-5 py-5">
      {error && (
        <p className="rounded-xl border border-rose-400/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-100">
          {error}
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Product name" className="sm:col-span-2">
          <input
            required
            minLength={2}
            value={form.name}
            onChange={set('name')}
            placeholder="Netflix"
            className="input py-2.5 text-sm"
          />
        </Field>

        <Field label="Category">
          <select
            value={form.category}
            onChange={set('category')}
            className="input py-2.5 text-sm"
            required
          >
            {categories.map((category) => (
              <option key={category.id} value={category.id} className="bg-ink-900">
                {category.name}
              </option>
            ))}
          </select>
        </Field>

        <Field label="Duration" hint="e.g. “1 Month”, “6 Months”, “1 Year”">
          <input
            required
            value={form.duration}
            onChange={set('duration')}
            placeholder="1 Month"
            className="input py-2.5 text-sm"
          />
        </Field>

        <Field label="Price (BDT)">
          <input
            required
            type="number"
            min="0"
            step="0.01"
            value={form.price}
            onChange={set('price')}
            placeholder="199"
            className="input py-2.5 text-sm"
          />
        </Field>

        <Field label="Logo theme">
          <select value={form.logo} onChange={set('logo')} className="input py-2.5 text-sm">
            {LOGO_OPTIONS.map((logo) => (
              <option key={logo} value={logo} className="bg-ink-900">
                {logo}
              </option>
            ))}
          </select>
        </Field>

        <Field label="Tagline" hint="One short line shown on the card." className="sm:col-span-2">
          <input
            value={form.tagline}
            onChange={set('tagline')}
            maxLength={200}
            placeholder="Movies, series and originals in one subscription."
            className="input py-2.5 text-sm"
          />
        </Field>

        <Field label="Sort order" hint="Lower numbers appear first.">
          <input
            type="number"
            value={form.sortOrder}
            onChange={set('sortOrder')}
            placeholder="auto"
            className="input py-2.5 text-sm"
          />
        </Field>
      </div>

      <div className="grid gap-2 sm:grid-cols-3">
        <Toggle
          label="Featured"
          checked={form.featured}
          onChange={(v) => setForm((f) => ({ ...f, featured: v }))}
        />
        <Toggle
          label="Popular"
          checked={form.popular}
          onChange={(v) => setForm((f) => ({ ...f, popular: v }))}
        />
        <Toggle
          label="Visible"
          checked={form.enabled}
          onChange={(v) => setForm((f) => ({ ...f, enabled: v }))}
        />
      </div>

      <div className="flex flex-col-reverse gap-2 border-t border-white/10 pt-4 sm:flex-row sm:justify-end">
        <button type="button" onClick={onCancel} className="btn-secondary text-xs">
          Cancel
        </button>
        <button type="submit" disabled={saving} className="btn-primary text-xs">
          {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
          {isEdit ? 'Save changes' : 'Create product'}
        </button>
      </div>
    </form>
  );
}

/* ── Category editor ─────────────────────────────────────── */
const emptyCategory = { name: '', description: '', icon: 'Tag', enabled: true, sortOrder: '' };

export function CategoryForm({ category, onSubmit, onCancel, saving, error }) {
  const isEdit = Boolean(category?.id);
  const [form, setForm] = useState(emptyCategory);

  useEffect(() => {
    setForm({
      ...emptyCategory,
      ...(category ?? {}),
      sortOrder: category?.sortOrder ?? '',
    });
  }, [category]);

  const submit = (event) => {
    event.preventDefault();
    const payload = {
      name: form.name.trim(),
      description: form.description.trim(),
      icon: form.icon,
      enabled: Boolean(form.enabled),
    };
    if (String(form.sortOrder).trim()) payload.sortOrder = Number(form.sortOrder);
    onSubmit(payload);
  };

  return (
    <form onSubmit={submit} className="space-y-4 px-5 py-5">
      {error && (
        <p className="rounded-xl border border-rose-400/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-100">
          {error}
        </p>
      )}

      <Field label="Category name">
        <input
          required
          minLength={2}
          value={form.name}
          onChange={(event) => setForm((f) => ({ ...f, name: event.target.value }))}
          placeholder="Streaming Services"
          className="input py-2.5 text-sm"
        />
      </Field>

      <Field label="Description" hint="Shown on the category card and the filtered page.">
        <textarea
          rows={2}
          maxLength={240}
          value={form.description}
          onChange={(event) => setForm((f) => ({ ...f, description: event.target.value }))}
          className="input resize-none py-2.5 text-sm"
        />
      </Field>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Icon">
          <select
            value={form.icon}
            onChange={(event) => setForm((f) => ({ ...f, icon: event.target.value }))}
            className="input py-2.5 text-sm"
          >
            {ICON_OPTIONS.map((icon) => (
              <option key={icon} value={icon} className="bg-ink-900">
                {icon}
              </option>
            ))}
          </select>
        </Field>

        <Field label="Sort order" hint="Lower numbers appear first.">
          <input
            type="number"
            value={form.sortOrder}
            onChange={(event) => setForm((f) => ({ ...f, sortOrder: event.target.value }))}
            placeholder="auto"
            className="input py-2.5 text-sm"
          />
        </Field>
      </div>

      <Toggle
        label="Visible on the storefront"
        checked={form.enabled}
        onChange={(value) => setForm((f) => ({ ...f, enabled: value }))}
        hint="Hidden categories keep their products, which stay reachable from the catalog."
      />

      <div className="flex flex-col-reverse gap-2 border-t border-white/10 pt-4 sm:flex-row sm:justify-end">
        <button type="button" onClick={onCancel} className="btn-secondary text-xs">
          Cancel
        </button>
        <button type="submit" disabled={saving} className="btn-primary text-xs">
          {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
          {isEdit ? 'Save changes' : 'Create category'}
        </button>
      </div>
    </form>
  );
}