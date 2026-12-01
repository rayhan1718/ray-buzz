/**
 * 404 page.
 *
 * Keeps the customer inside the store: offers the catalog, the homepage and a
 * direct WhatsApp line instead of a dead end.
 */

import { motion } from 'framer-motion';
import { ArrowLeft, Compass, MessageCircle, SearchX } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { CONTACT } from '@shared/site.js';
import { useCatalog } from '../context/CatalogContext.jsx';
import { buildGeneralWhatsAppLink, DEFAULT_CHAT_MESSAGE } from '@shared/order.js';

export default function NotFound() {
  const { pathname } = useLocation();
  const { counts } = useCatalog();

  return (
    <div className="container-page flex min-h-[70vh] flex-col items-center justify-center py-24 text-center">
      <motion.div
        initial={{ opacity: 0, y: 22 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-lg"
      >
        <span className="eyebrow">
          <SearchX className="h-3 w-3 text-rose-300" />
          Error 404
        </span>

        <h1 className="mt-6 font-display text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
          This page went <span className="text-gradient-accent">offline</span>
        </h1>

        <p className="mt-4 text-sm leading-relaxed text-slate-400 sm:text-base">
          We could not find <span className="font-mono text-slate-300">{pathname}</span>. The
          subscription you were looking for may have moved — but all {counts.products} plans are
          still available in the catalog.
        </p>

        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link to="/subscriptions" className="btn-primary px-6 py-3 text-sm">
            <Compass className="h-4 w-4" />
            Browse subscriptions
          </Link>
          <Link to="/" className="btn-secondary px-6 py-3 text-sm">
            <ArrowLeft className="h-4 w-4" />
            Back home
          </Link>
        </div>

        <a
          href={buildGeneralWhatsAppLink(DEFAULT_CHAT_MESSAGE)}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-6 inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-300 transition hover:text-emerald-200"
        >
          <MessageCircle className="h-3.5 w-3.5" />
          Can&apos;t find a plan? Ask on WhatsApp {CONTACT.whatsapp.phoneDisplay}
        </a>
      </motion.div>
    </div>
  );
}