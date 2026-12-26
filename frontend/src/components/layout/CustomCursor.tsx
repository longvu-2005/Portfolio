import React, { useEffect, useRef, useState } from 'react';

type CursorVariant = 'default' | 'pointer' | 'view';

export const CustomCursor: React.FC = () => {
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [variant, setVariant] = useState<CursorVariant>('default');

  const cursorRef = useRef<HTMLDivElement | null>(null);
  const posRef = useRef({ x: -100, y: -100 });
  const targetRef = useRef({ x: -100, y: -100 });

  useEffect(() => {
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!finePointer || reducedMotion) return;

    setEnabled(true);

    const handleMouseMove = (e: MouseEvent) => {
      targetRef.current.x = e.clientX;
      targetRef.current.y = e.clientY;
      setVisible(true);
    };

    const handleMouseOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      if (target.closest('[data-cursor="view"]')) {
        setVariant('view');
      } else if (target.closest('a, button, [role="button"]')) {
        setVariant('pointer');
      } else {
        setVariant('default');
      }
    };

    const handleMouseLeave = () => {
      setVisible(false);
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    document.addEventListener('mouseover', handleMouseOver, { passive: true });
    document.addEventListener('mouseleave', handleMouseLeave);

    let rafId = 0;
    const animate = () => {
      posRef.current.x += (targetRef.current.x - posRef.current.x) * 0.2;
      posRef.current.y += (targetRef.current.y - posRef.current.y) * 0.2;

      if (cursorRef.current) {
        cursorRef.current.style.transform = `translate3d(${posRef.current.x}px, ${posRef.current.y}px, 0) translate(-50%, -50%)`;
      }
      rafId = requestAnimationFrame(animate);
    };
    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseover', handleMouseOver);
      document.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, []);

  if (!enabled) return null;

  const sizeClass =
    variant === 'view'
      ? 'h-16 w-16 backdrop-blur-md'
      : variant === 'pointer'
        ? 'h-7 w-7'
        : 'h-3 w-3';

  const variantStyle: React.CSSProperties =
    variant === 'view'
      ? {
          border: '1px solid var(--accent-2)',
          backgroundColor: 'var(--spotlight)',
          boxShadow: '0 0 24px var(--spotlight)',
        }
      : variant === 'pointer'
        ? {
            border: '1px solid var(--accent-2)',
            backgroundColor: 'var(--spotlight-2)',
          }
        : {
            border: '1px solid var(--accent)',
            backgroundColor: 'var(--spotlight-2)',
          };

  return (
    <div
      ref={cursorRef}
      aria-hidden="true"
      style={variantStyle}
      className={`pointer-events-none fixed left-0 top-0 z-[9999] flex items-center justify-center rounded-full transition-[width,height,background-color,border-color,opacity] duration-200 ease-out ${sizeClass} ${
        visible ? 'opacity-100' : 'opacity-0'
      }`}
    >
      {variant === 'view' && (
        <span className="text-xs font-semibold tracking-wide text-[#fbfaff]">Xem</span>
      )}
    </div>
  );
};
