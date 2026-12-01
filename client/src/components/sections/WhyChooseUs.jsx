/**
 * Why Choose Us — six service promises from shared/content.js.
 */

import { motion } from 'framer-motion';
import {
  Banknote,
  GaugeCircle,
  MessagesSquare,
  RefreshCcw,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { WHY_CHOOSE_US } from '@shared/content.js';
import { SectionHeading } from '../ui/Feedback.jsx';

const ICONS = {
  ShieldCheck,
  Banknote,
  MessagesSquare,
  Sparkles,
  RefreshCcw,
  GaugeCircle,
};

export default function WhyChooseUs() {
  return (
    <section className="section" id="why-us">
      <div className="container-page">
        <SectionHeading
          eyebrow="Why RAY BUZZ"
          title="Built around trust, not checkouts"
          description="No payment gateway, no hidden steps. Just clear prices and a real person confirming your order."
        />

        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {WHY_CHOOSE_US.map((item, index) => {
            const Icon = ICONS[item.icon] ?? Sparkles;
            return (
              <motion.article
                key={item.title}
                initial={{ opacity: 0, y: 22 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-50px' }}
                transition={{ duration: 0.5, delay: Math.min(index * 0.06, 0.3) }}
                className="group relative overflow-hidden rounded-3xl border border-white/10 bg-white/[0.03] p-6 backdrop-blur-xl transition-all duration-500 hover:-translate-y-1 hover:border-grape-400/30 hover:bg-white/[0.055]"
              >
                <div
                  className="pointer-events-none absolute inset-x-0 -top-24 h-24 bg-gradient-to-b from-grape-500/25 to-transparent opacity-0 blur-2xl transition-opacity duration-500 group-hover:opacity-100"
                  aria-hidden="true"
                />

                <span className="relative grid h-11 w-11 place-items-center rounded-xl border border-white/10 bg-gradient-to-br from-grape-600/35 to-navy-600/35 text-grape-200">
                  <Icon className="h-5 w-5" />
                </span>

                <h3 className="relative mt-5 font-display text-base font-bold text-white">
                  {item.title}
                </h3>
                <p className="relative mt-2 text-xs leading-relaxed text-slate-400">
                  {item.description}
                </p>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
