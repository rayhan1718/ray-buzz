/**
 * Product artwork tile.
 *
 * Renders an accent-glow tile with the brand initials for the product. Size is
 * controlled by the `size` prop so the same component works on cards, the
 * featured strip and the admin table.
 */

import { getProductTheme } from './productThemes.js';

const SIZES = {
  sm: { box: 'h-10 w-10 rounded-xl', text: 'text-[11px]' },
  md: { box: 'h-14 w-14 rounded-2xl', text: 'text-sm' },
  lg: { box: 'h-16 w-16 rounded-2xl', text: 'text-base' },
  xl: { box: 'h-20 w-20 rounded-3xl', text: 'text-lg' },
};

export default function ProductArt({ logo, name = '', size = 'lg', className = '' }) {
  const theme = getProductTheme(logo);
  const scale = SIZES[size] ?? SIZES.lg;

  return (
    <span
      className={`relative inline-flex shrink-0 items-center justify-center overflow-hidden border border-white/10 ${scale.box} ${className}`}
      style={{
        backgroundImage: `linear-gradient(135deg, ${theme.accent[0]}, ${theme.accent[1]})`,
      }}
      aria-hidden="true"
      title={name || theme.brand}
    >
      <span className="absolute inset-0 bg-gradient-to-tr from-black/45 via-transparent to-white/25" />
      <span
        className={`relative font-display font-extrabold tracking-tight text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.55)] ${scale.text}`}
      >
        {theme.text}
      </span>
      <span className="absolute -right-3 -top-3 h-8 w-8 rounded-full bg-white/20 blur-xl" />
    </span>
  );
}