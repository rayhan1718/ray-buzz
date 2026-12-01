/**
 * Homepage.
 *
 * Composed from focused section components so each block stays testable and
 * reorderable. All data comes from CatalogContext / shared content — nothing is
 * hardcoded here.
 */

import { motion } from 'framer-motion';
import { ArrowRight, MessageCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { CONTACT } from '@shared/site.js';
import Hero from '../components/sections/Hero.jsx';
import { FeaturedProducts, PopularSubscriptions } from '../components/sections/FeaturedProducts.jsx';
import Categories from '../components/sections/Categories.jsx';
import WhyChooseUs from '../components/sections/WhyChooseUs.jsx';
import FAQ from '../components/sections/FAQ.jsx';
import ContactOwner from '../components/sections/ContactOwner.jsx';
import { useCatalog } from '../context/CatalogContext.jsx';

function FallbackNotice() {
  const { isFallback, error, reload } = useCatalog();
  if (!isFallback) return null;

  return (
    <div className="container-page pt-24">
      <div className="flex flex-col items-start gap-3 rounded-2xl border border-amber-400/25 bg-amber-500/[0.07] px-4 py-3 text-xs text-amber-100 sm:flex-row sm:items-center sm:justify-between">
        <p className="leading-relaxed">
          Showing the offline catalog — the live API is unreachable
          {error ? ` (${error})` : ''}. Confirm current prices with the owner.
        </p>
        <button
          type="button"
          onClick={reload}
          className="shrink-0 rounded-full border border-amber-300/30 px-3 py-1.5 font-semibold transition hover:bg-amber-400/15"
        >
          Retry
        </button>
      </div>
    </div>
  );
}

function CallToAction() {
  return (
    <section className="section pt-0">
      <div className="container-page">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.6 }}
          className="relative overflow-hidden rounded-4xl border border-white/10 bg-gradient-to-br from-grape-700/30 via-ink-850 to-navy-700/40 px-6 py-14 text-center sm:px-12"
        >
          <div
            className="pointer-events-none absolute left-1/2 top-0 h-64 w-64 -translate-x-1/2 rounded-full bg-grape-500/25 blur-[90px]"
            aria-hidden="true"
          />
          <div className="relative mx-auto max-w-2xl">
            <span className="eyebrow">
              <MessageCircle className="h-3 w-3 text-emerald-400" />
              Ready when you are
            </span>
            <h2 className="mt-5 font-display text-2xl font-extrabold leading-tight text-white sm:text-4xl">
              Found the plan you want? Let&apos;s confirm it in chat.
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-slate-400 sm:text-base">
              Pick a subscription, send the pre-filled WhatsApp message, and the owner will
              confirm availability, duration and payment details with you personally.
            </p>
            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <Link to="/subscriptions" className="btn-primary group px-7 py-3.5 text-sm">
                Browse Subscriptions
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
              <a
                href={CONTACT.whatsapp.link}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-secondary px-7 py-3.5 text-sm"
              >
                <MessageCircle className="h-4 w-4 text-emerald-400" />
                Order via WhatsApp
              </a>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

export default function Home() {
  return (
    <>
      <FallbackNotice />
      <Hero />
      <FeaturedProducts />
      <PopularSubscriptions />
      <Categories />
      <WhyChooseUs />
      <FAQ />
      <ContactOwner />
      <CallToAction />
    </>
  );
}