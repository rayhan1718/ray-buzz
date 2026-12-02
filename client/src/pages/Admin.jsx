/**
 * Admin dashboard.
 *
 * A single page with two states: a password gate and the control surface.
 * Every mutation goes through the existing /api/admin routes; after each
 * successful call the public catalog is refreshed so the storefront
 * reflects owner edits immediately without a reload.
 *
 * Nothing here handles payments — products and categories only.
 */

import { motion } from 'framer-motion';
import {
  AlertTriangle,
  Eye,
  EyeOff,
  LayoutDashboard,
  Loader2,
  Lock,
  LogOut,
  Package,
  Pencil,
  Plus,
  RefreshCcw,
  ShieldCheck,
  Tag,
  Trash2,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { formatDualPrice } from '@shared/order.js';
import { api, ApiError, getAdminToken, setAdminToken } from '../lib/api.js';
import { useCatalog } from '../context/CatalogContext.jsx';
import { useToast } from '../components/ui/Toast.jsx';
import { CategoryForm, Modal, ProductForm } from '../components/admin/AdminForm.jsx';
import ProductArt from '../components/brand/ProductArt.jsx';
import { EmptyState, InlineSpinner } from '../components/ui/Feedback.jsx';

/* ── Login gate ──────────────────────────────────────────── */
function AdminLogin({ configured, onSignedIn }) {
  const [password, setPassword] = useState('');
  const [reveal, setReveal] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');


  const submit = async (event) => {
    event.preventDefault();
    if (!password) return;
    setBusy(true);
    setError('');
    try {
      const data = await api.adminLogin(password);
      setAdminToken(data.token);
      setPassword('');
      onSignedIn();
    } catch (loginError) {
      setError(
        loginError instanceof ApiError
          ? loginError.message
          : 'Could not sign in. Please try again.',
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="container-page flex min-h-[70vh] items-center justify-center py-24">
      <motion.form
        onSubmit={submit}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="glass w-full max-w-md p-7"
      >
        <span className="grid h-12 w-12 place-items-center rounded-2xl bg-grape-500/15 text-grape-200">
          <Lock className="h-5 w-5" />
        </span>
        <h1 className="mt-5 font-display text-xl font-extrabold text-white">Owner login</h1>
        <p className="mt-2 text-xs leading-relaxed text-slate-400">
          Manage products and categories. Session stays on this device for 8 hours. No payment
          or customer data is stored on this site.
        </p>

        {configured === false && (
          <p className="mt-4 rounded-xl border border-amber-400/25 bg-amber-500/[0.07] px-3 py-2.5 text-[11px] leading-relaxed text-amber-100">
            Admin login is not configured on the server yet. Set{' '}
            <code className="font-mono">ADMIN_PASSWORD</code> and{' '}
            <code className="font-mono">ADMIN_TOKEN_SECRET</code> in{' '}
            <code className="font-mono">server/.env</code>, then restart the API.
          </p>
        )}

        {error && (
          <p className="mt-4 flex items-start gap-2 rounded-xl border border-rose-400/30 bg-rose-500/10 px-3 py-2.5 text-[11px] leading-relaxed text-rose-100">
            <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            {error}
          </p>
        )}

        <label className="mt-5 block">
          <span className="label">Password</span>
          <div className="relative">
            <input
              type={reveal ? 'text' : 'password'}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete="current-password"
              placeholder="Enter the owner password"
              className="input pr-11"
              disabled={busy}
            />
            <button
              type="button"
              onClick={() => setReveal((value) => !value)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 transition hover:text-white"
              aria-label={reveal ? 'Hide password' : 'Show password'}
            >
              {reveal ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </label>

        <button type="submit" disabled={busy || !password || configured === false} className="btn-primary mt-5 w-full">
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <ShieldCheck className="h-4 w-4" />}
          Sign in
        </button>

        <Link
          to="/"
          className="mt-4 block text-center text-[11px] text-slate-500 transition hover:text-slate-300"
        >
          ← Back to the storefront
        </Link>
      </motion.form>
    </div>
  );
}

/* ── Stat tile ───────────────────────────────────────────── */
function Stat({ icon: Icon, label, value, hint }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3.5">
      <div className="flex items-center gap-2 text-slate-500">
        <Icon className="h-3.5 w-3.5" />
        <span className="text-[10px] font-bold uppercase tracking-[0.14em]">{label}</span>
      </div>
      <p className="mt-2 font-display text-2xl font-extrabold text-white">{value}</p>
      {hint && <p className="mt-0.5 text-[10px] text-slate-500">{hint}</p>}
    </div>
  );
}

/* ── Dashboard ───────────────────────────────────────────── */
export default function Admin() {
  const { reload: reloadPublicCatalog } = useCatalog();
  const { success, error: toastError } = useToast();

  const [signedIn, setSignedIn] = useState(() => Boolean(getAdminToken()));
  const [configured, setConfigured] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);

  const [tab, setTab] = useState('products');
  const [query, setQuery] = useState('');

  const [productModal, setProductModal] = useState({ open: false, product: null });
  const [categoryModal, setCategoryModal] = useState({ open: false, category: null });
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError('');
    try {
      const data = await api.adminCatalog();
      setProducts(data.products ?? []);
      setCategories(data.categories ?? []);
      return data;
    } catch (requestError) {
      if (requestError.status === 401) {
        setAdminToken('');
        setSignedIn(false);
        return null;
      }
      setLoadError(requestError.message ?? 'Could not load the admin catalog.');
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    api
      .adminStatus()
      .then((data) => setConfigured(Boolean(data?.configured)))
      .catch(() => setConfigured(null));
  }, []);

  useEffect(() => {
    if (signedIn) load();
  }, [signedIn, load]);

  const closeEditors = () => {
    setProductModal({ open: false, product: null });
    setCategoryModal({ open: false, category: null });
    setConfirmDelete(null);
    setFormError('');
  };

  const signOut = () => {
    setAdminToken('');
    setSignedIn(false);
    setProducts([]);
    setCategories([]);
    setQuery('');
    closeEditors();
  };

  async function save(request, message) {
    if (saving) return;
    setSaving(true);
    setFormError('');
    try {
      const data = await request();
      if (data.products) setProducts(data.products);
      if (data.categories) setCategories(data.categories);
      closeEditors();
      await reloadPublicCatalog();
      success(message);
    } catch (error) {
      if (error.status === 401) {
        signOut();
        toastError('Your session expired. Sign in again.');
      } else if (productModal.open || categoryModal.open || confirmDelete) {
        setFormError(error.message);
      } else {
        toastError(error.message);
      }
    } finally {
      setSaving(false);
    }
  }

  const saveProduct = (payload) => {
    const product = productModal.product;
    return save(
      () => product ? api.updateProduct(product.id, payload) : api.createProduct(payload),
      product ? 'Product updated.' : 'Product created.',
    );
  };
  const saveCategory = (payload) => {
    const category = categoryModal.category;
    return save(
      () => category ? api.updateCategory(category.id, payload) : api.createCategory(payload),
      category ? 'Category updated.' : 'Category created.',
    );
  };

  if (!signedIn) return <AdminLogin configured={configured} onSignedIn={() => setSignedIn(true)} />;

  const isProducts = tab === 'products';
  const kind = isProducts ? 'product' : 'category';
  const items = isProducts ? products : categories;
  const categoryNames = new Map(categories.map((item) => [item.id, item.name]));
  const needle = query.trim().toLowerCase();
  const filtered = items.filter((item) =>
    [item.name, item.duration, item.description, categoryNames.get(item.category)]
      .filter(Boolean).join(' ').toLowerCase().includes(needle));
  const edit = (item) => {
    setFormError('');
    if (isProducts) setProductModal({ open: true, product: item });
    else setCategoryModal({ open: true, category: item });
  };
  const toggle = (item) => save(
    () => isProducts ? api.updateProduct(item.id, { enabled: !item.enabled })
                     : api.updateCategory(item.id, { enabled: !item.enabled }),
    item.enabled ? 'Hidden from the storefront.' : 'Visible on the storefront.',
  );
  const busy = loading || saving;
  const close = () => { if (!saving) closeEditors(); };

  return (
    <div className="container-page pb-24 pt-28">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="eyebrow"><LayoutDashboard className="h-3 w-3" /> Owner dashboard</span>
          <h1 className="h2 mt-4">Manage catalog</h1>
        </div>
        <div className="flex gap-2">
          <button className="btn-secondary" disabled={busy} onClick={load}><RefreshCcw size={15} /> Refresh</button>
          <button className="btn-ghost" disabled={busy} onClick={signOut}><LogOut size={15} /> Sign out</button>
        </div>
      </header>
      <div className="my-7 grid gap-3 sm:grid-cols-3">
        <Stat icon={Package} label="Products" value={products.length} />
        <Stat icon={Tag} label="Categories" value={categories.length} />
        <Stat icon={Eye} label="Visible plans" value={products.filter((p) => p.enabled).length} />
      </div>

      <section className="glass p-4 sm:p-6" aria-label="Catalog editor">
        <div className="flex flex-wrap items-center gap-2">
          {['products', 'categories'].map((key) => (
            <button key={key} onClick={() => { setTab(key); setQuery(''); }} disabled={busy}
              aria-pressed={tab === key} className={tab === key ? 'btn-primary capitalize' : 'btn-secondary capitalize'}>
              {key}
            </button>
          ))}
          <input type="search" aria-label={'Search ' + tab} placeholder={'Search ' + tab}
            value={query} onChange={(event) => setQuery(event.target.value)}
            className="input w-full sm:ml-auto sm:w-52" />
          <button className="btn-primary" onClick={() => edit(null)}
            disabled={busy || Boolean(loadError) || (isProducts && !categories.length)}>
            <Plus size={16} /> Add {kind}
          </button>
        </div>
        {isProducts && !categories.length && !busy && !loadError && (
          <p className="mt-4 text-sm text-slate-400">Add a category before creating your first product.</p>
        )}
        {loading ? <p className="mt-6 flex items-center gap-2"><InlineSpinner /> Loading catalog…</p>
          : loadError ? <p role="alert" className="mt-6 text-rose-200">{loadError}</p>
          : !filtered.length ? <div className="mt-5"><EmptyState title={query ? 'No matches' : 'No ' + tab + ' yet'} /></div>
          : <ul className="mt-5 divide-y divide-white/10">
            {filtered.map((item) => (
              <li key={item.id} className="flex flex-wrap items-center gap-3 py-4">
                {isProducts && <ProductArt name={item.name} logo={item.logo} size="sm" />}
                <div className="min-w-0 flex-1">
                  <p className="break-words font-semibold text-white">{item.name}</p>
                  <p className="text-xs text-slate-400">{isProducts
                    ? [categoryNames.get(item.category), item.duration, formatDualPrice(item.price)].filter(Boolean).join(' · ')
                    : item.description}</p>
                  <p className="mt-1 text-xs text-grape-200">
                    {[item.enabled ? 'Visible' : 'Hidden', item.featured && 'Featured', item.popular && 'Popular'].filter(Boolean).join(' · ')}
                  </p>
                </div>
                <div className="flex flex-wrap gap-1">
                  <button className="btn-ghost p-2" disabled={busy} onClick={() => toggle(item)}
                    aria-label={(item.enabled ? 'Hide ' : 'Show ') + item.name}>
                    {item.enabled ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                  <button className="btn-secondary p-2" disabled={busy} onClick={() => edit(item)}
                    aria-label={'Edit ' + item.name}><Pencil size={16} /></button>
                  <button className="btn-ghost p-2 text-rose-300" disabled={busy}
                    aria-label={'Delete ' + item.name} onClick={() => { setFormError(''); setConfirmDelete(item); }}>
                    <Trash2 size={16} />
                  </button>
                </div>
              </li>
            ))}
          </ul>}
      </section>
      <Modal open={productModal.open} title={productModal.product ? 'Edit product' : 'Add product'} onClose={close}>
        <ProductForm product={productModal.product} categories={categories} onSubmit={saveProduct}
          onCancel={close} error={formError} saving={saving} />
      </Modal>
      <Modal open={categoryModal.open} title={categoryModal.category ? 'Edit category' : 'Add category'} onClose={close}>
        <CategoryForm category={categoryModal.category} onSubmit={saveCategory} onCancel={close}
          error={formError} saving={saving} />
      </Modal>
      <Modal open={Boolean(confirmDelete)} title={'Delete ' + kind} onClose={close}>
        {confirmDelete && <div className="space-y-4 p-5">
          <p>Remove <strong>{confirmDelete.name}</strong> {confirmDelete.duration} from the catalog?</p>
          {formError && <p role="alert" className="text-sm text-rose-200">{formError}</p>}
          <div className="flex justify-end gap-2">
            <button className="btn-secondary" onClick={close} disabled={saving}>Cancel</button>
            <button className="btn-primary" disabled={saving} onClick={() => save(
              () => isProducts ? api.deleteProduct(confirmDelete.id) : api.deleteCategory(confirmDelete.id),
              isProducts ? 'Product deleted.' : 'Category deleted.',
            )}>Delete {kind}</button>
          </div>
        </div>}
      </Modal>
    </div>
  );
}
