/**
 * Deterministic, catalog-grounded assistant.
 *
 * Used when the FreeModel key is missing, rate-limited or unreachable so the
 * chatbot always replies with real catalog facts instead of failing silently.
 * It can only quote entries that exist in the store's catalog — it never
 * invents a product, duration or price.
 */

import { CONTACT } from '../../../shared/site.js';
import { formatDualPrice, monthlyValue } from '../../../shared/order.js';

const STOP_WORDS = new Set([
  'the', 'a', 'an', 'is', 'are', 'do', 'does', 'how', 'much', 'what', 'which', 'for',
  'i', 'want', 'need', 'you', 'your', 'have', 'has', 'of', 'to', 'and', 'or', 'me',
  'my', 'can', 'about', 'please', 'price', 'prices', 'cost', 'costs', 'plan', 'plans',
  'subscription', 'subscriptions', 'buy', 'order', 'get', 'there', 'it', 'in', 'on',
  'best', 'good', 'any', 'with', 'without', 'tell', 'show', 'give', 'help',
]);

export const INTENTS = [
  { id: 'contact', words: ['contact', 'whatsapp', 'messenger', 'telegram', 'phone', 'number', 'reach', 'owner', 'facebook', 'message'] },
  { id: 'payment', words: ['pay', 'payment', 'card', 'credit', 'bkash', 'nagad', 'rocket', 'checkout', 'visa', 'mastercard', 'paypal'] },
  { id: 'order', words: ['order', 'ordering', 'purchase', 'buy'] },
  { id: 'duration', words: ['duration', 'months', 'month', 'long', 'validity', 'expire', 'renew', 'renewal', 'year'] },
  { id: 'delivery', words: ['delivery', 'deliver', 'setup', 'activate', 'activation', 'how soon', 'fast'] },
  { id: 'recommend', words: ['recommend', 'suggest', 'best for', 'should i', 'looking for', 'advice'] },
  { id: 'catalog', words: ['products', 'catalog', 'list', 'available', 'everything', 'all', 'categories', 'category', 'store'] },
  { id: 'greeting', words: ['hi', 'hello', 'hey', 'salam', 'assalam', 'good morning', 'good evening', 'yo'] },
];

const CATEGORY_KEYWORDS = {
  streaming: ['movie', 'movies', 'series', 'anime', 'watch', 'streaming', 'film', 'drama', 'music', 'song', 'songs'],
  'ai-productivity': ['ai', 'chatgpt', 'gpt', 'office', 'word', 'excel', 'powerpoint', 'productivity', 'work', 'writing', 'assistant'],
  design: ['design', 'designer', 'canva', 'poster', 'graphic', 'editing', 'thumbnail', 'creative', 'premiere'],
  education: ['learn', 'learning', 'language', 'study', 'education', 'student', 'duolingo', 'school', 'english'],
  cloud: ['storage', 'cloud', 'backup', 'drive', 'space', '5tb', 'gemini', 'files'],
};

function tokenise(text) {
  return String(text ?? '')
    .toLowerCase()
    .replace(/[^a-z0-9+&\s]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);
}

export function detectIntent(message) {
  const words = ' ' + tokenise(message).join(' ') + ' ';
  return INTENTS.find((intent) => intent.words.some((word) => words.includes(' ' + word + ' ')))?.id ?? null;
}

/** Score products against the customer's words; returns best matches first. */
export function matchProducts(message, products) {
  const words = tokenise(message).filter((word) => !STOP_WORDS.has(word) && word.length > 1);
  if (!words.length) return [];

  return products
    .map((product) => {
      const haystack = `${product.name} ${product.tagline} ${product.category}`.toLowerCase();
      let score = 0;
      for (const word of words) {
        if (product.name.toLowerCase().includes(word)) score += word.length >= 4 ? 6 : 3;
        else if (haystack.includes(word)) score += word.length >= 4 ? 3 : 1;
      }
      return { product, score };
    })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score || a.product.price - b.product.price)
    .map((entry) => entry.product);
}

export function matchCategories(message, products, categories) {
  const lower = String(message ?? '').toLowerCase();
  return categories.filter((category) => {
    const keywords = CATEGORY_KEYWORDS[category.id] ?? [];
    const hit =
      lower.includes(category.name.toLowerCase()) ||
      keywords.some((keyword) => lower.includes(keyword));
    return hit && products.some((product) => product.category === category.id);
  });
}

export const line = (product) => `• ${product.name} — ${product.duration} — ${formatDualPrice(product.price)}`;

export function contactBlock() {
  return [
    'You can reach the owner directly:',
    `• WhatsApp: ${CONTACT.whatsapp.phoneDisplay} (${CONTACT.whatsapp.link})`,
    `• Messenger: ${CONTACT.messenger.link}`,
    `• Telegram: ${CONTACT.telegram.handle} (${CONTACT.telegram.link})`,
  ].join('\n');
}

export function cheapestFor(product) {
  return `${product.name} (${product.duration}) is ${formatDualPrice(product.price)} — about ${formatDualPrice(
    monthlyValue(product.price, product.durationMonths),
  )} per month.`;
}

// Product names and amounts always come from the current catalog. These aliases
// let Bangla questions refer to common English brand names.
const banglaBrands = {
  'নেটফ্লিক্স': 'netflix', 'ক্যানভা': 'canva', 'চ্যাটজিপিটি': 'chatgpt',
  'ইউটিউব': 'youtube', 'স্পটিফাই': 'spotify', 'মাইক্রোসফট': 'microsoft',
  'ডুওলিঙ্গো': 'duolingo', 'গুগল': 'google', 'ডিজনি': 'disney', 'অ্যাডোবি': 'adobe',
};

function banglaReply(message, products) {
  const contact = 'মালিকের সঙ্গে WhatsApp-এ কথা বলুন: ' + CONTACT.whatsapp.link;
  if (/অর্ডার|কিনব|কিনতে|পেমেন্ট|বিকাশ|নগদ/.test(message)) {
    return 'পছন্দের প্ল্যানে “Contact to Order” চাপুন। WhatsApp-এ নাম, মেয়াদ ও দামসহ মেসেজ খুলবে। মেসেজ পাঠালে মালিক প্ল্যানের প্রাপ্যতা ও পেমেন্টের পদ্ধতি জানাবেন।';
  }
  if (/যোগাযোগ|নম্বর|ফোন|টেলিগ্রাম|মেসেঞ্জার/.test(message)) {
    return [contact, 'Messenger: ' + CONTACT.messenger.link, 'Telegram: ' + CONTACT.telegram.link].join('\n');
  }
  if (!products.length) return 'এখন ক্যাটালগে কোনো প্ল্যান দেখা যাচ্ছে না। ' + contact;
  let query = message.toLowerCase();
  for (const [word, brand] of Object.entries(banglaBrands)) query = query.replaceAll(word, brand);
  const named = products.filter((p) => query.includes(p.name.toLowerCase()));
  const matches = named.length ? named : matchProducts(query, products);
  if (/সস্তা|কম দামে|সবচেয়ে কম|সবচেয়ে কম|সর্বনিম্ন/.test(message)) {
    const pool = matches.length ? matches : products;
    const cheapest = Math.min(...pool.map((p) => p.price));
    return 'সবচেয়ে কম দামের প্ল্যান\n' + pool.filter((p) => p.price === cheapest).map(line).join('\n');
  }
  if (matches.length) return 'ক্যাটালগে থাকা প্ল্যান\n' + matches.slice(0, 8).map(line).join('\n') + '\n\nঅর্ডার নিশ্চিত করতে মালিককে মেসেজ করুন।';
  return 'কোন প্ল্যানের দাম বা মেয়াদ জানতে চান? পণ্যের নাম লিখুন। ' + contact;
}

/**
 * @param {string} message customer message
 * @param {{ products: Array, categories: Array }} catalog enabled catalog only
 * @returns {string} assistant reply text
 */
export function fallbackReply(message, { products, categories }) {
  if (/[\u0980-\u09FF]/.test(message)) return banglaReply(message, products);
  const intent = detectIntent(message);
  const productMatches = matchProducts(message, products);
  const categoryMatches = matchCategories(message, products, categories);

  if (intent === 'contact') {
    return `${contactBlock()}\n\nEvery order is confirmed manually, so message the owner first and they will guide you through the rest.`;
  }

  if (intent === 'payment') {
    return 'RAY BUZZ has no online payment or checkout — this site never asks for card details. You choose a plan, send the pre-filled WhatsApp message, and the owner explains the payment options available to you directly in chat.';
  }

  if (intent === 'order') {
    return 'Choose the plan and press “Contact to Order”. WhatsApp opens with its name, duration and price. Send the message so the owner can confirm availability and the next steps.\n\n' + contactBlock();
  }

  if (!products.length) return 'There are no visible plans at the moment. Contact the owner for availability.\n\n' + contactBlock();

  const named = products.filter((product) => message.toLowerCase().includes(product.name.toLowerCase()));
  if (/\b(cheapest|lowest|least expensive)\b/i.test(message)) {
    const pool = named.length ? named : categoryMatches.length
      ? products.filter((p) => categoryMatches.some((c) => c.id === p.category)) : products;
    const cheapest = Math.min(...pool.map((p) => p.price));
    return 'Lowest plan price:\n' + pool.filter((p) => p.price === cheapest).map(line).join('\n');
  }
  if (named.length) {
    return named.sort((a, b) => a.durationMonths - b.durationMonths).map(line).join('\n') +
      '\n\nPress “Contact to Order” on your chosen plan to confirm it with the owner.';
  }

  if (productMatches.length === 1) {
    const product = productMatches[0];
    const otherDurations = products
      .filter(
        (item) =>
          item.name.toLowerCase() === product.name.toLowerCase() && item.id !== product.id,
      )
      .sort((a, b) => a.durationMonths - b.durationMonths);
    const alternatives = otherDurations.length
      ? `\n\nOther ${product.name} durations:\n${otherDurations.map(line).join('\n')}`
      : '';
    return `${cheapestFor(product)}${alternatives}\n\nPress “Contact to Order” on the card, or message the owner on WhatsApp to confirm availability before ordering.`;
  }

  if (intent === 'duration') {
    const durations = [...new Set(products.map((product) => product.duration))];
    return `Plans are listed with fixed durations: ${durations.join(', ')}. Duration is how long the subscription stays active after activation — a 12 Months plan stays active for a year. Longer plans usually work out cheaper per month. Ask me about a specific product and I will list its options.`;
  }

  if (intent === 'delivery') {
    return 'Setup time depends on the service you choose, so the owner confirms the expected delivery time in chat before any payment. Start with WhatsApp and you will know exactly what to expect.';
  }

  if (categoryMatches.length) {
    const blocks = categoryMatches.slice(0, 2).map((category) => {
      const rows = products
        .filter((product) => product.category === category.id)
        .sort((a, b) => a.sortOrder - b.sortOrder)
        .slice(0, 6)
        .map(line)
        .join('\n');
      return `${category.name}:\n${rows}`;
    });
    const inCategory = products.filter((product) => product.category === categoryMatches[0].id);
    const bestValue = [...inCategory].sort(
      (a, b) => monthlyValue(a.price, a.durationMonths) - monthlyValue(b.price, b.durationMonths),
    )[0];
    const note = bestValue ? `\n\nBest monthly value here: ${cheapestFor(bestValue)}` : '';
    return `${blocks.join('\n\n')}${note}\n\nTell me which one interests you and I will share how to order it.`;
  }

  if (intent === 'recommend') {
    return 'Which service interests you? Current categories: ' + categories.map((category) => category.name).join(', ') + '. Tell me a product name or category and I can list its plans.';
  }

  if (intent === 'catalog' || intent === 'greeting') {
    const counts = categories
      .filter((category) => products.some((product) => product.category === category.id))
      .map((category) => {
        const count = products.filter((product) => product.category === category.id).length;
        return `• ${category.name} — ${count} plan${count === 1 ? '' : 's'}`;
      });
    const cheapest = [...products].sort((a, b) => a.price - b.price)[0];
    return `Welcome to RAY BUZZ! What is available right now:\n${counts.join('\n')}\n\nPrices start at ${formatDualPrice(
      cheapest.price,
    )} for ${cheapest.name} (${cheapest.duration}). Ask me about any product for its exact price and duration.`;
  }

  if (productMatches.length > 1) {
    return `Closest matches in the catalog:\n${productMatches
      .slice(0, 5)
      .map(line)
      .join('\n')}\n\nWhich one would you like to know more about?`;
  }

  return `I can help with product details, prices, durations and recommendations, but I can only answer from the RAY BUZZ catalog and did not find a match for that.\n\n${contactBlock()}\n\nMessage the owner and they will confirm availability and order details for you.`;
}

export function fallbackWelcome(products) {
  if (!products.length) return 'Welcome to RAY BUZZ! There are no visible plans right now. Message the owner for availability.';
  const cheapest = [...products].sort((a, b) => a.price - b.price)[0];
  return `Hi! I am the RAY BUZZ assistant. I can share prices and durations from the live catalog, suggest a plan for streaming, AI tools, design, study or cloud storage, and hand you over to the owner on WhatsApp.\n\nFor example, ${cheapest.name} (${cheapest.duration}) is ${formatDualPrice(cheapest.price)}. What are you looking for?`;
}