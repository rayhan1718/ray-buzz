/**
 * Categories section — each card links to a pre-filtered subscriptions view.
 */

import { motion } from 'framer-motion';
import { ArrowRight, Clapperboard, CloudUpload, GraduationCap, Palette, Bot, Tag } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useCatalog } from '../../context/CatalogContext.jsx';
import { SectionHeading } from '../ui/Feedback.jsx';

const ICON_MAP = {
  Clapperboard,
  Bot,
  Palette,
  GraduationCap,
  CloudUpload,
  Tag,
};

export default function Categories() {
  const { categories, products } = useCatalog();

  return (
    <section className="section" id="categories">
      <div className="container-page">
        <SectionHeading
          eyebrow="Browse by need"
          title="Explore categories"
          description="Choose a category to see its subscription plans."
        />

        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((category, index) => {
            const Icon = Object.hasOwn(ICON_MAP, category.icon) ? ICON_MAP[category.icon] : Tag;
            const count = products.filter((product) => product.category === category.id).length;
            const isWide = index === 0 || index === categories.length - 1;

            return (
              <motion.div
                key={category.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-50px' }}
                transition={{ duration: 0.5, delay: Math.min(index * 0.07, 0.35) }}
                className={isWide ? 'lg:col-span-1' : ''}
              >
                <Link
                  to={`/subscriptions?category=${encodeURIComponent(category.id)}`}
                  className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-white/10 bg-white/[0.03] p-6 backdrop-blur-xl transition-all duration-500 hover:-translate-y-1 hover:border-grape-400/40 hover:bg-white/[0.06] hover:shadow-glow"
                >
                  <div
                    className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-grape-500/20 opacity-0 blur-2xl transition-opacity duration-500 group-hover:opacity-100"
                    aria-hidden="true"
                  />

                  <div className="relative flex items-start justify-between gap-3">
                    <span className="grid h-12 w-12 place-items-center rounded-2xl border border-white/10 bg-gradient-to-br from-grape-600/30 to-navy-600/30 text-grape-200 transition-transform duration-500 group-hover:scale-110">
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="rounded-full border border-white/10 bg-white/[0.05] px-2.5 py-1 text-[10px] font-bold text-slate-400">
                      {count} {count === 1 ? 'plan' : 'plans'}
                    </span>
                  </div>

                  <h3 className="relative mt-5 font-display text-lg font-bold text-white">
                    {category.name}
                  </h3>
                  <p className="relative mt-2 flex-1 text-xs leading-relaxed text-slate-400">
                    {category.description}
                  </p>

                  <span className="relative mt-5 inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-grape-300 transition-colors group-hover:text-grape-200">
                    Browse
                    <ArrowRight className="h-3 w-3 transition-transform duration-300 group-hover:translate-x-1" />
                  </span>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
