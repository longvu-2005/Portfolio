import React from 'react';

interface DividerGlowProps {
  className?: string;
}

/**
 * Subtle 1px theme-aware gradient divider with a centered aura and shooting-star shimmer.
 */
export const DividerGlow: React.FC<DividerGlowProps> = ({ className = '' }) => {
  return (
    <div
      aria-hidden="true"
      className={`relative mx-auto my-2 flex max-w-5xl items-center justify-center overflow-hidden px-6 py-2 ${className}`}
    >
      <div
        className="relative h-px w-full overflow-hidden"
        style={{
          background:
            'linear-gradient(90deg, transparent, var(--accent), var(--accent-2), transparent)',
          opacity: 0.6,
        }}
      >
        <div className="divider-shimmer" />
      </div>

      <div
        className="pointer-events-none absolute h-4 w-44 rounded-full opacity-55 blur-md"
        style={{
          background:
            'radial-gradient(circle, var(--accent) 0%, var(--accent-2) 55%, transparent 100%)',
        }}
      />
    </div>
  );
};
