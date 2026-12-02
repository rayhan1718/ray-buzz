/**
 * Turns the live catalog into the chatbot's ground truth.
 *
 * The model is told to answer ONLY from this text, which is why prices can
 * never be invented by the assistant.
 */

import { BRAND, CONTACT } from '../../../shared/site.js';
import { formatDualPrice, monthlyValue } from '../../../shared/order.js';

export function buildKnowledgeBase({ products, categories }) {
  const enabled = products.filter((product) => product.enabled);
  const known = new Set(categories.map((c) => c.id));

  const grouped = categories
    .filter((category) => enabled.some((product) => product.category === category.id))
    .map((category) => {
      const rows = enabled
        .filter((product) => product.category === category.id)
        .map(
          (product) =>
            `  - ${product.name} | ${product.duration} | ${formatDualPrice(product.price)}` +
            ` | ~${formatDualPrice(monthlyValue(product.price, product.durationMonths))}/month` +
            ` | id: ${product.id}`,
        );
      return `- ${category.name} (id: ${category.id})\n${rows.join('\n')}`;
    });

  for (const product of enabled.filter((p) => !known.has(p.category))) {
    grouped.push('Other: ' + product.name + ' | ' + product.duration + ' | ' + formatDualPrice(product.price) + ' | id: ' + product.id);
  }
  const catalog = grouped.join('\n\n');

  const rules = [
    'You are the RAY BUZZ store assistant, a friendly helper for a Bangladeshi digital subscription store.',
    'Answer using ONLY the catalog below. Never invent products, durations, prices, discounts or availability.',
    'If something is not in the catalog, say so plainly and offer to connect the customer with the owner.',
    'Always quote prices in BDT with the approximate USD amount shown alongside.',
    'Availability is never guaranteed: orders are confirmed manually by the owner.',
    'There is NO online payment on this site. Never mention cards, checkout, or automatic payment. Payment and delivery are arranged directly with the owner in chat.',
    'When a customer wants to order or asks for a recommendation, mention the matching plan and tell them to press the WhatsApp button (pre-filled order message) or contact the owner.',
    `Owner contact — WhatsApp: ${CONTACT.whatsapp.phoneDisplay} (international +${CONTACT.whatsapp.phoneInternational}, ${CONTACT.whatsapp.link}); Messenger: ${CONTACT.messenger.link}; Telegram: ${CONTACT.telegram.handle} (${CONTACT.telegram.link}).`,
    'Keep replies short, warm and useful: 1-3 short paragraphs or a compact bullet list. Use plain text or simple markdown bullets; no tables, no headings larger than ###.',
    'If asked who you are: you are the RAY BUZZ assistant. Never claim to be a human employee.',
    'Reply in the language the customer writes in (English or Bangla).',
  ].join('\n- ');

  return `STORE: ${BRAND.name} — ${BRAND.tagline}\n\nRULES:\n- ${rules}\n\nCATALOG (name | duration | price | monthly value | id):\n\n${catalog}\n\nCATALOG FACTS:\n- Total plans: ${enabled.length}\n- Categories: ${categories.map((c) => c.name).join(', ')}\n- Currency: Bangladeshi Taka (BDT, ৳)`;
}

export function buildSystemPrompt({ products, categories }) {
  return buildKnowledgeBase({ products, categories });
}

/** Compact catalog summary used by the deterministic fallback assistant. */
export function summariseCatalog(products, categories) {
  const enabled = products.filter((product) => product.enabled);
  return {
    categories,
    products: enabled.map((product) => ({
      ...product,
      categoryName: categories.find((category) => category.id === product.category)?.name ?? 'Other',
    })),
  };
}