/**
 * RAY BUZZ — order hand-off helpers.
 *
 * There is intentionally NO checkout and NO payment logic anywhere in this
 * project. An "order" is simply a pre-filled chat message to the store owner.
 */

import { CONTACT } from './site.js';

export const formatPrice = (price) => `৳${Number(price).toLocaleString('en-US')}`;

// Indicative USD display, Bangladesh Bank's published USD/BDT rate on 2026-12-02.
export const BDT_PER_USD = 124.75;
export const formatUsd = (taka) => '$' + (Number(taka) / BDT_PER_USD).toFixed(2);
export const formatDualPrice = (taka) => formatPrice(taka) + ' (≈ ' + formatUsd(taka) + ' USD)';

/** Monthly value of a plan, used for "from ৳X / month" style hints. */
export const monthlyValue = (price, months) => {
  const m = Number(months) || 1;
  return Math.round((Number(price) / m) * 100) / 100;
};

/**
 * Pre-filled WhatsApp order message. Contains exactly the facts the customer
 * saw on the card: product name, duration and price.
 */
export function buildOrderMessage(product, { origin } = {}) {
  const lines = [
    `Hello RAY BUZZ! I would like to order:`,
    ``,
    `• Product: ${product.name}`,
    `• Duration: ${product.duration}`,
    `• Price: ${formatDualPrice(product.price)}`,
  ];
  if (origin) lines.push('', `Sent from: ${origin}`);
  lines.push('', 'Please confirm availability and order details.');
  return lines.join('\n');
}

/** WhatsApp deep link with the pre-filled order message. */
export function buildWhatsAppOrderLink(product, options) {
  const text = buildOrderMessage(product, options);
  return `${CONTACT.whatsapp.link}?text=${encodeURIComponent(text)}`;
}

/** Generic "I need help" message for the non-product contact buttons. */
export function buildGeneralWhatsAppLink(message) {
  return `${CONTACT.whatsapp.link}?text=${encodeURIComponent(message)}`;
}

export function buildOrderLinks(product, options) {
  return {
    whatsapp: buildWhatsAppOrderLink(product, options),
    messenger: CONTACT.messenger.link,
    telegram: CONTACT.telegram.link,
  };
}

export const DEFAULT_CHAT_MESSAGE =
  'Hello RAY BUZZ! I found you through the website and I have a question about your subscriptions.';