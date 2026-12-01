/**
 * Contact Owner — all three channels plus the required availability notice.
 */

import { motion } from 'framer-motion';
import { ArrowUpRight, Clock, MessageCircle, MessageSquare, Send, ShieldCheck } from 'lucide-react';
import { BRAND, CONTACT, CONTACT_CHANNELS } from '@shared/site.js';
import { buildGeneralWhatsAppLink, DEFAULT_CHAT_MESSAGE } from '@shared/order.js';
import { SectionHeading } from '../ui/Feedback.jsx';

const ICONS = { MessageCircle, MessageSquare, Send };

const TONES = {
  whatsapp: {
    ring: 'hover:border-emerald-400/45',
    chip: 'bg-emerald-500/15 text-emerald-200',
    glow: 'bg-emerald-500/20',
  },
  messenger: {
    ring: 'hover:border-sky-400/45',
    chip: 'bg-sky-500/15 text-sky-200',
    glow: 'bg-sky-500/20',
  },
  telegram: {
    ring: 'hover:border-cyan-400/45',
    chip: 'bg-cyan-500/15 text-cyan-200',
    glow: 'bg-cyan-500/20',
  },
};

export default function ContactOwner() {
  return (
    <section className="section" id="contact">
      <div className="container-page">
        <SectionHeading
          eyebrow="Contact owner"
          title="Talk to the owner before you order"
          description="Every subscription is set up manually. Choose whichever chat app you prefer — availability and payment details are confirmed with you directly."
        />

        <div className="mt-12 grid gap-4 md:grid-cols-3">
          {CONTACT_CHANNELS.map((channel, index) => {
            const Icon = ICONS[channel.icon] ?? MessageCircle;
            const tone = TONES[channel.id] ?? TONES.whatsapp;
            const href =
              channel.id === 'whatsapp'
                ? buildGeneralWhatsAppLink(DEFAULT_CHAT_MESSAGE)
                : channel.href;

            return (
              <motion.a
                key={channel.id}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                initial={{ opacity: 0, y: 22 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-50px' }}
                transition={{ duration: 0.5, delay: index * 0.08 }}
                className={`group relative overflow-hidden rounded-3xl border border-white/10 bg-white/[0.035] p-6 backdrop-blur-xl transition-all duration-500 hover:-translate-y-1 hover:bg-white/[0.06] ${tone.ring}`}
              >
                <div
                  className={`pointer-events-none absolute -right-12 -top-12 h-32 w-32 rounded-full blur-3xl opacity-0 transition-opacity duration-500 group-hover:opacity-100 ${tone.glow}`}
                  aria-hidden="true"
                />

                <div className="relative flex items-start justify-between">
                  <span className={`grid h-11 w-11 place-items-center rounded-xl ${tone.chip}`}>
                    <Icon className="h-5 w-5" />
                  </span>
                  <ArrowUpRight className="h-4 w-4 text-slate-500 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-white" />
                </div>

                <h3 className="relative mt-5 font-display text-base font-bold text-white">
                  {channel.label}
                </h3>
                <p className="relative mt-1.5 font-mono text-sm text-grape-200">{channel.value}</p>
                <p className="relative mt-1 text-[11px] text-slate-500">
                  {channel.secondaryValue}
                </p>
                <p className="relative mt-3 text-xs leading-relaxed text-slate-400">
                  {channel.note}
                </p>
              </motion.a>
            );
          })}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="mt-10 grid gap-4 lg:grid-cols-[1.35fr_0.65fr]"
        >
          <div className="relative overflow-hidden rounded-3xl border border-grape-400/25 bg-gradient-to-br from-grape-600/15 via-ink-850/60 to-navy-600/20 p-6 sm:p-8">
            <div
              className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-grape-500/25 blur-3xl"
              aria-hidden="true"
            />
            <h3 className="relative flex items-center gap-2 font-display text-lg font-bold text-white">
              <ShieldCheck className="h-5 w-5 text-emerald-400" />
              No online payment — ever
            </h3>
            <p className="relative mt-3 text-sm leading-relaxed text-slate-300">
              {BRAND.supportNote}
            </p>
            <p className="relative mt-3 text-xs leading-relaxed text-slate-400">
              This website never collects card numbers or bank details. Nothing is charged
              automatically — your order only moves forward once you and the owner agree.
            </p>

            <div className="relative mt-6 flex flex-wrap gap-2">
              <a
                href={CONTACT.whatsapp.link}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-whatsapp text-xs"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                Order via WhatsApp
              </a>
              <a
                href={CONTACT.messenger.link}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-secondary text-xs"
              >
                <MessageSquare className="h-3.5 w-3.5" />
                Contact via Messenger
              </a>
              <a
                href={CONTACT.telegram.link}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-secondary text-xs"
              >
                <Send className="h-3.5 w-3.5" />
                Contact via Telegram
              </a>
            </div>
          </div>

          <div className="panel flex flex-col justify-between gap-5 p-6">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-slate-500">
                Owner
              </p>
              <p className="mt-2 font-display text-lg font-bold text-white">
                {CONTACT.owner.name}
              </p>
              <p className="text-xs text-slate-400">{CONTACT.owner.role}</p>
            </div>

            <dl className="space-y-3 border-t border-white/[0.08] pt-4 text-xs">
              <div>
                <dt className="text-slate-500">WhatsApp</dt>
                <dd className="mt-0.5 font-mono text-slate-200">
                  {CONTACT.whatsapp.phoneDisplay}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">International</dt>
                <dd className="mt-0.5 font-mono text-slate-200">
                  +{CONTACT.whatsapp.phoneInternational}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">Telegram</dt>
                <dd className="mt-0.5 font-mono text-slate-200">{CONTACT.telegram.handle}</dd>
              </div>
            </dl>

            <p className="inline-flex items-start gap-2 text-[11px] leading-relaxed text-slate-500">
              <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              Replies usually come the same day. Order details are confirmed before any
              payment.
            </p>
          </div>
        </motion.div>
      </div>
    </section>
  );
}