/**
 * Ambient background decoration.
 *
 * Static gradients and a grid behind the whole site.
 * Rendered once in App so every route shares the same atmosphere.
 */

export default function BackgroundAura() {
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

      <div className="absolute inset-0" style={{ background:
        'radial-gradient(ellipse at 8% 4%, rgba(143,69,247,.14), transparent 43%), radial-gradient(ellipse at 99% 60%, rgba(36,52,104,.22), transparent 45%)' }} />
      {/* bottom fade */}
      <div className="absolute inset-x-0 bottom-0 h-64 bg-gradient-to-t from-ink-950 to-transparent" />
    </div>
  );
}