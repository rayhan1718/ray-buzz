/**
 * Product artwork.
 *
 * Every product gets an on-brand tile built from an inline SVG glyph plus its
 * accent gradient. Inline (rather than CDN images) keeps the store fast, fully
 * offline-capable, and free of third-party availability problems.
 */

const GLYPHS = {
  netflix: {
    accent: ['#e50914', '#7a0b10'],
    text: 'N',
    path: 'M8 3h5.6l8.4 18V3h4.4v26h-5.2L12.4 11v18H8V3Z',
    brand: 'Netflix',
  },
  'disney-plus': {
    accent: ['#1f6dfb', '#6b2ff0'],
    text: 'D+',
    brand: 'Disney+',
  },
  canva: {
    accent: ['#00c4cc', '#7d2ae8'],
    text: 'C',
    brand: 'Canva',
    api: 'canva',
  },
  'prime-video': {
    accent: ['#00a8e1', '#0b4f74'],
    text: 'pv',
    brand: 'Prime Video',
  },
  crunchyroll: {
    accent: ['#f47521', '#b03c0c'],
    text: 'cr',
    brand: 'Crunchyroll',
  },
  'hbo-max': {
    accent: ['#7b2ff7', '#1a1033'],
    text: 'HBO',
    brand: 'HBO Max',
  },
  'apple-tv': {
    accent: ['#4b5563', '#0b0f1a'],
    text: 'tv',
    brand: 'Apple TV',
  },
  peacock: {
    accent: ['#ff6b00', '#5b2bd9'],
    text: 'P',
    brand: 'Peacock',
  },
  'premiere-pro': {
    accent: ['#9999ff', '#2a0a4a'],
    text: 'Pr',
    brand: 'Premiere Pro',
  },
  chatgpt: {
    accent: ['#10a37f', '#0a5c48'],
    text: 'GPT',
    brand: 'ChatGPT',
  },
  'google-storage': {
    accent: ['#4285f4', '#1a73e8'],
    text: '5TB',
    brand: 'Google One',
  },
  youtube: {
    accent: ['#ff0033', '#870015'],
    text: 'YT',
    brand: 'YouTube',
  },
  spotify: {
    accent: ['#1db954', '#0b6b31'],
    text: 'S',
    brand: 'Spotify',
  },
  duolingo: {
    accent: ['#58cc02', '#2f7004'],
    text: 'Du',
    brand: 'Duolingo',
  },
  'microsoft-365': {
    accent: ['#e8443a', '#1f7ae0'],
    text: '365',
    brand: 'Microsoft 365',
  },
  default: {
    accent: ['#8f45f7', '#243468'],
    text: 'RB',
    brand: 'Subscription',
  },
};

export function getProductTheme(logoKey) {
  return Object.hasOwn(GLYPHS, logoKey) ? GLYPHS[logoKey] : GLYPHS.default;
}

export default GLYPHS;