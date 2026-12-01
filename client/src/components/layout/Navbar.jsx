/**
 * Sticky site header with scroll-aware glassmorphism and a mobile drawer.
 */

import { AnimatePresence, motion } from 'framer-motion';
import { Menu, ShoppingBag, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { RayBuzzWordmark } from '../brand/RayBuzzLogo.jsx';
import { useCatalog } from '../../context/CatalogContext.jsx';
import SearchField from './SearchField.jsx';

const NAV_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'Subscriptions', to: '/subscriptions' },
  { label: 'Categories', to: '/#categories' },
  { label: 'Why Us', to: '/#why-us' },
  { label: 'FAQ', to: '/#faq' },
  { label: 'Contact', to: '/#contact' },
];

const LINK_CLASS = 'rounded-full px-3.5 py-2 text-[13px] font-medium transition';

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [search, setSearch] = useState('');
  const navigate = useNavigate();
  const location = useLocation();
  const { counts } = useCatalog();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [location.pathname, location.hash]);

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  const submitSearch = (event) => {
    event.preventDefault();
    const term = search.trim();
    navigate(term ? `/subscriptions?q=${encodeURIComponent(term)}` : '/subscriptions');
    setSearch('');
    setOpen(false);
  };

  return (
    <>
      <motion.header
        initial={false}
        animate={{
          backgroundColor: scrolled ? 'rgba(4,3,10,0.82)' : 'rgba(4,3,10,0)',
          backdropFilter: scrolled ? 'blur(20px)' : 'blur(0px)',
          borderColor: scrolled ? 'rgba(255,255,255,0.10)' : 'rgba(255,255,255,0)',
        }}
        transition={{ duration: 0.35 }}
        className="fixed inset-x-0 top-0 z-50 border-b"
      >
        <nav
          className="container-page flex h-[72px] items-center justify-between gap-4"
          aria-label="Main"
        >
          <Link to="/" aria-label="RAY BUZZ home" className="shrink-0">
            <RayBuzzWordmark compact />
          </Link>

          <div className="hidden items-center gap-1 lg:flex">
            {NAV_LINKS.map((link) =>
              link.to.includes('#') ? (
                <a
                  key={link.label}
                  href={link.to}
                  className={`${LINK_CLASS} text-slate-300 hover:bg-white/[0.06] hover:text-white`}
                >
                  {link.label}
                </a>
              ) : (
                <NavLink
                  key={link.label}
                  to={link.to}
                  end={link.to === '/'}
                  className={({ isActive }) =>
                    `${LINK_CLASS} ${
                      isActive
                        ? 'bg-white/[0.08] text-white'
                        : 'text-slate-300 hover:bg-white/[0.06] hover:text-white'
                    }`
                  }
                >
                  {link.label}
                </NavLink>
              ),
            )}
          </div>

          <div className="flex items-center gap-2">
            <div className="hidden xl:block">
              <SearchField
                value={search}
                onChange={setSearch}
                onSubmit={submitSearch}
                placeholder="Search Netflix, Canva…"
                compact
              />
            </div>

            <Link
              to="/subscriptions"
              className="btn-primary hidden px-4 py-2.5 text-xs sm:inline-flex"
            >
              <ShoppingBag className="h-3.5 w-3.5" />
              Browse Plans
              <span className="ml-0.5 rounded-full bg-black/25 px-1.5 py-0.5 text-[10px] font-bold">
                {counts.products}
              </span>
            </Link>

            <button
              type="button"
              onClick={() => setOpen(true)}
              className="grid h-10 w-10 place-items-center rounded-full border border-white/10 bg-white/[0.04] text-white transition hover:bg-white/[0.08] lg:hidden"
              aria-label="Open menu"
              aria-expanded={open}
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </nav>
      </motion.header>

      <AnimatePresence>
        {open && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-40 bg-ink-950/75 backdrop-blur-sm lg:hidden"
              onClick={() => setOpen(false)}
              aria-hidden="true"
            />
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', stiffness: 380, damping: 36 }}
              className="fixed right-0 top-0 z-50 flex h-full w-[min(88vw,22rem)] flex-col border-l border-white/10 bg-ink-900/95 backdrop-blur-2xl lg:hidden"
              aria-label="Mobile navigation"
            >
              <div className="flex items-center justify-between border-b border-white/10 px-5 py-5">
                <RayBuzzWordmark compact />
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="grid h-9 w-9 place-items-center rounded-full border border-white/10 text-white"
                  aria-label="Close menu"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="border-b border-white/10 px-5 py-4">
                <SearchField
                  value={search}
                  onChange={setSearch}
                  onSubmit={submitSearch}
                  placeholder="Search subscriptions…"
                />
              </div>

              <div className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
                {NAV_LINKS.map((link) => (
                  <NavLink
                    key={link.label}
                    to={link.to}
                    onClick={() => setOpen(false)}
                    className="flex items-center justify-between rounded-2xl px-4 py-3.5 text-sm font-medium text-slate-300 transition hover:bg-white/[0.06] hover:text-white"
                  >
                    {link.label}
                  </NavLink>
                ))}
                <Link
                  to="/admin"
                  onClick={() => setOpen(false)}
                  className="flex items-center justify-between rounded-2xl px-4 py-3.5 text-sm font-medium text-grape-300 transition hover:bg-grape-500/10"
                >
                  Admin Dashboard
                </Link>
              </div>

              <div className="border-t border-white/10 p-5">
                <Link
                  to="/subscriptions"
                  onClick={() => setOpen(false)}
                  className="btn-primary w-full"
                >
                  <ShoppingBag className="h-4 w-4" />
                  Browse Subscriptions
                </Link>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}