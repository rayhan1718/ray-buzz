/**
 * Site footer — brand blurb, navigation, categories and all three contact
 * channels. No payment links anywhere.
 */

import { ArrowUpRight, MessageCircle, MessageSquare, Send } from 'lucide-react';
import { Link } from 'react-router-dom';
import { BRAND, CONTACT } from '@shared/site.js';
import { RayBuzzMark } from '../brand/RayBuzzLogo.jsx';
import { useCatalog } from '../../context/CatalogContext.jsx';

const CHANNELS = [
  {
    id: 'whatsapp',
    label: 'WhatsApp',
    value: CONTACT.whatsapp.phoneDisplay,
    href: CONTACT.whatsapp.link,
    Icon: MessageCircle,
    tone: 'hover:border-emerald-400/40 hover:text-emerald-200',
  },
  {
    id: 'messenger',
    label: 'Messenger',
    value: CONTACT.messenger.profile,
    href: CONTACT.messenger.link,
    Icon: MessageSquare,
    tone: 'hover:border-sky-400/40 hover:text-sky-200',
  },
  {
    id: 'telegram',
    label: 'Telegram',
    value: CONTACT.telegram.handle,
    href: CONTACT.telegram.link,
    Icon: Send,
    tone: 'hover:border-cyan-400/40 hover:text-cyan-200',
  },
];

const EXPLORE = [
  { label: 'All Subscriptions', to: '/subscriptions' },
  { label: 'Categories', to: '/#categories' },
  { label: 'Why Choose Us', to: '/#why-us' },
  { label: 'FAQ', to: '/#faq' },
  { label: 'Contact Owner', to: '/#contact' },
];

export default function Footer() {
  const { categories } = useCatalog();
  const year = new Date().getFullYear();

  return (
    <footer className="relative border-t border-white/10 bg-ink-950/80">
      <div className="container-page py-14">
        <div className="grid gap-10 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
          <div>
            <div className="flex items-center gap-3">
              <RayBuzzMark className="h-11 w-11" />
              <div>
                <p className="font-display text-lg font-extrabold tracking-tight text-white">
                  RAY <span className="text-gradient-accent">BUZZ</span>
                </p>
                <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-grape-300/70">
                  {BRAND.tagline}
                </p>
              </div>
            </div>
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-slate-400">
              A curated catalog of premium digital subscriptions with transparent BDT
              pricing. Every order is confirmed personally by the owner on WhatsApp,
              Messenger or Telegram — no online checkout, no card details.
            </p>
            <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-[11px] font-medium text-slate-300">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              Manual confirmation on every order
            </div>
          </div>

          <nav aria-label="Explore">
            <h3 className="text-[11px] font-bold uppercase tracking-[0.18em] text-slate-500">
              Explore
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {EXPLORE.map((item) => (
                <li key={item.label}>
                  <Link
                    to={item.to}
                    className="group inline-flex items-center gap-1 text-slate-400 transition hover:text-white"
                  >
                    {item.label}
                    <ArrowUpRight className="h-3 w-3 opacity-0 transition group-hover:opacity-70" />
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Categories">
            <h3 className="text-[11px] font-bold uppercase tracking-[0.18em] text-slate-500">
              Categories
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {categories.slice(0, 6).map((category) => (
                <li key={category.id}>
                  <Link
                    to={`/subscriptions?category=${encodeURIComponent(category.id)}`}
                    className="text-slate-400 transition hover:text-white"
                  >
                    {category.name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>


          <div>
            <h3 className="text-[11px] font-bold uppercase tracking-[0.18em] text-slate-500">
              Contact the owner
            </h3>
            <ul className="mt-4 space-y-2">
              {CHANNELS.map(({ id, label, value, href, Icon, tone }) => (
                <li key={id}>
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2.5 text-sm text-slate-300 transition ${tone}`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span className="min-w-0 flex-1">
                      <span className="block text-[10px] uppercase tracking-wider text-slate-500">
                        {label}
                      </span>
                      <span className="block truncate font-medium">{value}</span>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-[11px] leading-relaxed text-slate-500">
              International WhatsApp: +{CONTACT.whatsapp.phoneInternational}
            </p>
          </div>
        </div>

        <p className="mt-12 rounded-2xl border border-white/[0.08] bg-white/[0.025] p-4 text-center text-xs leading-relaxed text-slate-400">
          {BRAND.supportNote}
        </p>

        <div className="mt-8 flex flex-col items-center justify-between gap-4 border-t border-white/[0.08] pt-8 text-xs text-slate-500 sm:flex-row">
          <p>
            © {year} {BRAND.name}. All rights reserved.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2">
            <Link to="/subscriptions" className="transition hover:text-slate-300">
              Catalog
            </Link>
            <Link to="/admin" className="transition hover:text-slate-300">
              Owner Login
            </Link>
            <span className="text-slate-600">Prices in BDT (৳)</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
