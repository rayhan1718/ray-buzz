/**
 * RAY BUZZ — the one and only product catalog.
 *
 * Single source of truth for every product name, duration and price.
 * The Express API seeds its JSON store from here, the admin dashboard edits the
 * store, and the AI assistant may only speak about the entries below.
 *
 * Prices are BDT and must never be invented anywhere else.
 * Keep `id` values stable once the store has data — order messages and the
 * admin dashboard reference them.
 */

export const CATEGORIES = [
  {
    id: 'streaming',
    name: 'Streaming Services',
    description: 'Movies, series, anime, music and video streaming plans.',
    icon: 'Clapperboard',
  },
  {
    id: 'ai-productivity',
    name: 'AI & Productivity',
    description: 'AI assistants and office suites that speed up your day.',
    icon: 'Bot',
  },
  {
    id: 'design',
    name: 'Design & Creative',
    description: 'Design and video editing tools for creators.',
    icon: 'Palette',
  },
  {
    id: 'education',
    name: 'Education',
    description: 'Language learning and study subscriptions.',
    icon: 'GraduationCap',
  },
  {
    id: 'cloud',
    name: 'Cloud Storage',
    description: 'Secure cloud storage bundled with AI assistance.',
    icon: 'CloudUpload',
  },
];

const RAW_PRODUCTS = [
  { id: 'netflix-1-month', name: 'Netflix', category: 'streaming', duration: '1 Month', months: 1, price: 349, logo: 'netflix', tagline: 'Movies, series and originals in one subscription.', featured: true, popular: true },
  { id: 'disney-plus-1-month', name: 'Disney Plus with VPN', category: 'streaming', duration: '1 Month', months: 1, price: 299, logo: 'disney-plus', tagline: 'Disney, Pixar, Marvel and Star Wars in one place.', featured: true, popular: true },
  { id: 'canva-pro-1-month', name: 'Canva Pro', category: 'design', duration: '1 Month', months: 1, price: 50, logo: 'canva', tagline: 'Design anything with the full Pro toolkit.', popular: true },
  { id: 'canva-pro-6-months', name: 'Canva Pro', category: 'design', duration: '6 Months', months: 6, price: 249, logo: 'canva', tagline: 'Half a year of Canva Pro at a better monthly rate.', featured: true, popular: true },
  { id: 'canva-pro-12-months', name: 'Canva Pro', category: 'design', duration: '12 Months', months: 12, price: 350, logo: 'canva', tagline: 'A full year of Canva Pro — the best value plan.', featured: true, enabled: false },
  { id: 'prime-video-1-month', name: 'Prime Video', category: 'streaming', duration: '1 Month', months: 1, price: 149, logo: 'prime-video', tagline: 'Amazon originals, movies and series.', popular: true },
  { id: 'crunchyroll-mega-1-month', name: 'Crunchyroll Mega Plan', category: 'streaming', duration: '1 Month', months: 1, price: 99, logo: 'crunchyroll', tagline: 'Anime streaming on the Mega plan.', popular: true },
  { id: 'hbo-max-1-month', name: 'HBO Max', category: 'streaming', duration: '1 Month', months: 1, price: 249, logo: 'hbo-max', tagline: 'Prestige series and blockbuster movies.', popular: true },
  { id: 'apple-tv-1-month', name: 'Apple TV', category: 'streaming', duration: '1 Month', months: 1, price: 149, logo: 'apple-tv', tagline: 'Apple Original films and series.' },
  { id: 'peacock-tv-1-month', name: 'Peacock TV', category: 'streaming', duration: '1 Month', months: 1, price: 149, logo: 'peacock', tagline: 'Series, movies and live entertainment.' },
  { id: 'adobe-premiere-pro-1-month', name: 'Adobe Premiere Pro', category: 'design', duration: '1 Month', months: 1, price: 299, logo: 'premiere-pro', tagline: 'Professional video editing on Adobe’s timeline.' },
  { id: 'chatgpt-go-1-month', name: 'ChatGPT Go', category: 'ai-productivity', duration: '1 Month', months: 1, price: 100, logo: 'chatgpt', tagline: 'Everyday AI assistance at an entry price.', popular: true, enabled: false },
  { id: 'chatgpt-plus-1-month', name: 'ChatGPT Plus Personal Account', category: 'ai-productivity', duration: '1 Month', months: 1, price: 399, logo: 'chatgpt', tagline: 'OpenAI’s premium subscription for power users.', featured: true, popular: true },
  { id: 'google-storage-5tb-gemini-12-months', name: 'Gemini Pro 5TB Family Shared', category: 'cloud', duration: '12 Months', months: 12, price: 149, logo: 'google-storage', tagline: '5TB of cloud storage bundled with Gemini Pro.', featured: true, popular: true },
  { id: 'gemini-plus-5tb-family-12-months', name: 'Gemini Plus 5TB Family Shared', category: 'cloud', duration: '12 Months', months: 12, price: 99, logo: 'google-storage', tagline: '5TB of cloud storage bundled with Gemini Plus.', popular: true },
  { id: 'google-storage-5tb-gemini-18-months', name: 'Google Storage 5TB + Gemini Pro', category: 'cloud', duration: '18 Months', months: 18, price: 149, logo: 'google-storage', tagline: '18 months of 5TB storage with Gemini Pro.', popular: true, enabled: false },
  { id: 'youtube-premium-1-month', name: 'YouTube Premium Family Shared', category: 'streaming', duration: '1 Month', months: 1, price: 49, logo: 'youtube', tagline: 'Ad-free YouTube with background play.', featured: true, popular: true },
  { id: 'spotify-premium-1-month', name: 'Spotify Premium Family Shared', category: 'streaming', duration: '1 Month', months: 1, price: 49, logo: 'spotify', tagline: 'Ad-free music with offline listening.', popular: true },
  { id: 'duolingo-premium-1-month', name: 'Duolingo Super', category: 'education', duration: '1 Month', months: 1, price: 49, logo: 'duolingo', tagline: 'Learn languages without ads or limits.' },
  { id: 'microsoft-365-premium-1-month', name: 'Microsoft 365 Premium', category: 'ai-productivity', duration: '1 Month', months: 1, price: 99, logo: 'microsoft-365', tagline: 'Word, Excel, PowerPoint and more.', popular: true },
  { id: 'microsoft-365-premium-6-months', name: 'Microsoft 365 Premium', category: 'ai-productivity', duration: '6 Months', months: 6, price: 299, logo: 'microsoft-365', tagline: 'Six months of the Microsoft office suite.', featured: true, enabled: false },
  { id: 'microsoft-365-premium-12-months', name: 'Microsoft 365 Premium', category: 'ai-productivity', duration: '12 Months', months: 12, price: 999, logo: 'microsoft-365', tagline: 'A full year of Microsoft 365 Premium.' },
];

/** Normalised products — the exact shape used by the API and the UI. */
export const PRODUCTS = RAW_PRODUCTS.map((product, index) => ({
  id: product.id,
  name: product.name,
  category: product.category,
  duration: product.duration,
  durationMonths: product.months,
  price: product.price,
  logo: product.logo,
  tagline: product.tagline,
  featured: Boolean(product.featured),
  popular: Boolean(product.popular),
  enabled: product.enabled !== false,
  sortOrder: product.sortOrder ?? index + 1,
}));

export const CATALOG_TOTALS = {
  productCount: PRODUCTS.filter((product) => product.enabled).length,
  categoryCount: CATEGORIES.length,
};
