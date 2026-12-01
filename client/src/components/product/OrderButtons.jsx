/**
 * "Contact to Order" button group.
 *
 * The primary action opens WhatsApp with a pre-filled message containing the
 * product name, duration and price. Messenger and Telegram are offered as
 * secondary channels in the accompanying menu — there is no payment step.
 */

import { motion } from 'framer-motion';
import { ChevronDown, ExternalLink, MessageCircle, MessageSquare, Send } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { buildOrderLinks, buildOrderMessage, formatPrice } from '@shared/order.js';
import { useToast } from '../ui/Toast.jsx';

export default function OrderButtons({ product, variant = 'card', onOpen }) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);
  const { info } = useToast();
  const links = buildOrderLinks(product, { origin: 'RAY BUZZ website' });

  useEffect(() => {
    if (!open) return undefined;
    const onClickOutside = (event) => {
      if (wrapRef.current && !wrapRef.current.contains(event.target)) setOpen(false);
    };
    const onEscape = (event) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onClickOutside);
    document.addEventListener('keydown', onEscape);
    return () => {
      document.removeEventListener('mousedown', onClickOutside);
      document.removeEventListener('keydown', onEscape);
    };
  }, [open]);

  const handleWhatsApp = () => {
    info(`Opening WhatsApp — message pre-filled for ${product.name} (${product.duration}).`);
    onOpen?.(product);
  };

  const compact = variant === 'compact';

  return (
    <div ref={wrapRef} className="relative flex items-stretch gap-2">
      <motion.a
        href={links.whatsapp}
        target="_blank"
        rel="noopener noreferrer"
        onClick={handleWhatsApp}
        whileTap={{ scale: 0.97 }}
        className={`btn-whatsapp group flex-1 ${compact ? 'px-4 py-2.5 text-xs' : ''}`}
        aria-label={`Order ${product.name} ${product.duration} for ${formatPrice(product.price)} via WhatsApp`}
        title={buildOrderMessage(product)}
      >
        <MessageCircle className={compact ? 'h-3.5 w-3.5' : 'h-4 w-4'} />
        <span className="truncate">Contact to Order</span>
      </motion.a>

      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className={`grid place-items-center rounded-full border border-white/15 bg-white/[0.04] text-slate-300 transition hover:border-white/30 hover:text-white ${
          compact ? 'w-9' : 'w-11'
        }`}
        aria-label="More contact options"
        aria-haspopup="menu"
        aria-expanded={open}
      >
        <ChevronDown className={`h-4 w-4 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <motion.div
          initial={{ opacity: 0, y: 8, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.18 }}
          className="absolute right-0 bottom-full z-30 mb-2 w-56 max-w-[75vw] overflow-hidden rounded-2xl border border-white/12 bg-ink-850/95 p-1.5 shadow-2xl backdrop-blur-2xl"
          role="menu"
        >
          <a
            href={links.whatsapp}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs font-semibold text-white transition hover:bg-[#1f9d55]/20"
            role="menuitem"
          >
            <MessageCircle className="h-4 w-4 text-emerald-400" />
            Order via WhatsApp
          </a>
          <a
            href={links.messenger}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs font-semibold text-slate-200 transition hover:bg-[#1877f2]/20"
            role="menuitem"
          >
            <MessageSquare className="h-4 w-4 text-sky-400" />
            Contact via Messenger
          </a>
          <a
            href={links.telegram}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs font-semibold text-slate-200 transition hover:bg-[#28a8e9]/20"
            role="menuitem"
          >
            <Send className="h-4 w-4 text-sky-300" />
            Contact via Telegram
          </a>
          <div className="mt-1 border-t border-white/10 px-3 pb-1 pt-2.5">
            <p className="text-[10px] leading-relaxed text-slate-400">
              Availability and price are confirmed by the owner in chat before any payment.
            </p>
          </div>
        </motion.div>
      )}
    </div>
  );
}

export function ContactChannelLink({ channel, className = '', children }) {
  const Icon = channel.id === 'messenger' ? MessageSquare : channel.id === 'telegram' ? Send : MessageCircle;
  return (
    <a
      href={channel.href}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
      aria-label={`${channel.label} — ${channel.value}`}
    >
      {children ?? (
        <>
          <Icon className="h-4 w-4" />
          <span>{channel.label}</span>
          <ExternalLink className="h-3 w-3 opacity-60" />
        </>
      )}
    </a>
  );
}