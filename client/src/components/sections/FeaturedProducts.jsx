/**
 * Featured + popular product sections for the homepage.
 */

import { motion } from 'framer-motion';
import { ArrowRight, Flame, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useCatalog } from '../../context/CatalogContext.jsx';
import ProductCard from '../product/ProductCard.jsx';
import { ProductGridSkeleton, SectionHeading } from '../ui/Feedback.jsx';

export function FeaturedProducts() {
  const { featured, categoryName, isLoading } = useCatalog();
  if (!isLoading && !featured.length) return null;

  return (
    <section className="section" id="featured">
      <div className="container-page">
        <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-end">
          <SectionHeading
            eyebrow="Handpicked"
            title="Featured subscriptions"
            description="A selection of plans customers ask about most — every price is the exact BDT amount you will be quoted."
            align="left"
          />
          <Link
            to="/subscriptions"
            className="group inline-flex shrink-0 items-center gap-2 text-sm font-semibold text-grape-300 transition hover:text-grape-100"
          >
            View all plans
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>

        <div className="mt-10">
          {isLoading ? (
            <ProductGridSkeleton count={8} />
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {featured.slice(0, 8).map((product, index) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  categoryName={categoryName(product.category)}
                  index={index}
                  featured
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export function PopularSubscriptions() {
  const { popular, categoryName, isLoading } = useCatalog();
  if (!isLoading && !popular.length) return null;

  return (
    <section className="section relative overflow-hidden pt-0" id="popular">
      <div className="container-page">
        <div className="glass relative overflow-hidden p-6 sm:p-10">
          <div
            className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-grape-500/20 blur-3xl"
            aria-hidden="true"
          />
          <div className="relative flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <span className="eyebrow">
                <Flame className="h-3 w-3 text-amber-300" />
                Trending now
              </span>
              <h2 className="mt-4 font-display text-2xl font-bold text-white sm:text-3xl">
                Popular subscriptions
              </h2>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-400">
                Streaming, AI and productivity plans that customers order most often.
              </p>
            </div>
            <Link to="/subscriptions?sort=price-asc" className="btn-secondary shrink-0 text-xs">
              <Sparkles className="h-3.5 w-3.5 text-grape-300" />
              Sort by lowest price
            </Link>
          </div>

          <div className="relative mt-8">
            {isLoading ? (
              <ProductGridSkeleton count={4} />
            ) : (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {popular.slice(0, 8).map((product, index) => (
                  <motion.div
                    key={product.id}
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: '-40px' }}
                    transition={{ duration: 0.4, delay: Math.min(index * 0.05, 0.3) }}
                  >
                    <ProductCard
                      product={product}
                      categoryName={categoryName(product.category)}
                      index={index}
                    />
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
