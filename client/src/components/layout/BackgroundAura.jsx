/**
 * Ambient background decoration.
 *
 * Fixed, pointer-events-free aurora blobs + grid used behind the whole site.
 * Rendered once in App so every route shares the same atmosphere.
 */

import { motion, useReducedMotion } from 'framer-motion';

export default function BackgroundAura() {
  const reduce = useReducedMotion();

  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden" aria-hidden="true">
      {/* grid */}
      <div
        className="absolute inset-0 opacity-[0.35]"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(148,163,184,0.07) 1px, transparent 1px), linear-gradient(to bottom, rgba(148,163,184,0.07) 1px, transparent 1px)',
          backgroundSize: '64px 64px',
          maskImage: 'radial-gradient(ellipse 75% 60% at 50% 0%, black 20%, transparent 78%)',
          WebkitMaskImage: 'radial-gradient(ellipse 75% 60% at 50% 0%, black 20%, transparent 78%)',
        }}
      />

      {/* aurora blobs */}
      <motion.div
        className="absolute -left-32 top-[-10rem] h-[34rem] w-[34rem] rounded-full blur-[120px]"
        style={{
          background:
            'radial-gradient(circle, rgba(143,69,247,0.42) 0%, rgba(122,47,224,0.16) 45%, transparent 70%)',
        }}
        animate={reduce ? undefined : { x: [0, 40, 0], y: [0, 30, 0], scale: [1, 1.08, 1] }}
        transition={{ duration: 22, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        className="absolute right-[-12rem] top-[18rem] h-[30rem] w-[30rem] rounded-full blur-[130px]"
        style={{
          background:
            'radial-gradient(circle, rgba(36,52,104,0.6) 0%, rgba(27,38,80,0.24) 50%, transparent 72%)',
        }}
        animate={reduce ? undefined : { x: [0, -36, 0], y: [0, 44, 0], scale: [1, 1.12, 1] }}
        transition={{ duration: 26, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        className="absolute bottom-[-14rem] left-1/3 h-[26rem] w-[26rem] rounded-full blur-[140px]"
        style={{
          background:
            'radial-gradient(circle, rgba(244,114,208,0.22) 0%, rgba(180,139,255,0.1) 50%, transparent 72%)',
        }}
        animate={reduce ? undefined : { x: [0, 30, 0], y: [0, -26, 0] }}
        transition={{ duration: 30, repeat: Infinity, ease: 'easeInOut' }}
      />

      {/* bottom fade */}
      <div className="absolute inset-x-0 bottom-0 h-64 bg-gradient-to-t from-ink-950 to-transparent" />
    </div>
  );
}