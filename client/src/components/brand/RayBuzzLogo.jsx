/**
 * RAY BUZZ brand mark.
 *
 * Two variants: the framed app-icon ("badge") used in the header/footer, and a
 * bare swoosh-only mark used where space is tight. Everything is inline SVG so
 * the site has no external image dependency.
 */

import { useId } from 'react';

export function RayBuzzMark({ className = 'h-10 w-10', animated = false }) {
  const id = useId().replace(/:/g, '');
  return (
    <svg
      viewBox="0 0 64 64"
      className={className}
      role="img"
      aria-label="RAY BUZZ logo"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id={`grad-${id}`} x1="6" y1="58" x2="58" y2="6" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#7a2fe0" />
          <stop offset="0.55" stopColor="#a970ff" />
          <stop offset="1" stopColor="#f472d0" />
        </linearGradient>
        <linearGradient id={`fill-${id}`} x1="32" y1="0" x2="32" y2="64" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#1b2650" />
          <stop offset="1" stopColor="#070511" />
        </linearGradient>
      </defs>
      <rect
        x="1.75"
        y="1.75"
        width="60.5"
        height="60.5"
        rx="16.5"
        fill={`url(#fill-${id})`}
        stroke={`url(#grad-${id})`}
        strokeWidth="2.5"
      />
      <path
        d="M19.5 44V20.5h12.4c5.9 0 9.8 3.3 9.8 8.1 0 3.8-2.1 6.5-5.5 7.4l6.6 8h-7l-5.7-7.1h-3.9V44h-6.7Zm6.7-12.3h5.4c2.7 0 4.3-1.2 4.3-3.2 0-2-1.6-3.2-4.3-3.2h-5.4v6.4Z"
        fill="#f5f0ff"
      />
      <circle
        cx="45.2"
        cy="35.4"
        r="3.6"
        fill={`url(#grad-${id})`}
        className={animated ? 'animate-pulse' : undefined}
      />
    </svg>
  );
}

export function RayBuzzWordmark({ className = '', compact = false }) {
  return (
    <span className={`flex items-center gap-2.5 ${className}`}>
      <RayBuzzMark className={compact ? 'h-8 w-8' : 'h-10 w-10'} />
      <span className="flex flex-col leading-none">
        <span
          className={`font-display font-extrabold tracking-tight text-white ${
            compact ? 'text-base' : 'text-lg'
          }`}
        >
          RAY&nbsp;<span className="text-gradient-accent">BUZZ</span>
        </span>
        {!compact && (
          <span className="mt-1 text-[9px] font-semibold uppercase tracking-[0.28em] text-grape-300/70">
            Premium Subs
          </span>
        )}
      </span>
    </span>
  );
}

export default RayBuzzWordmark;