import React, { useEffect, useRef } from 'react';
import { useTheme } from '../../context/ThemeContext';

interface Star {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  alpha: number;
}

interface BurstParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  radius: number;
  color: string;
}

export const CosmicBackground: React.FC = () => {
  const { theme } = useTheme();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const glowRef = useRef<HTMLDivElement | null>(null);
  const paletteRef = useRef({
    starColor: '#E7ECFF',
    linkColor: 'rgba(139, 92, 246, 0.6)',
    hoverLink: '#FFE082',
    burstColors: ['#E7ECFF', '#FFE082', '#22e4ff', '#8b5cf6', '#f472b6'],
  });

  useEffect(() => {
    const styles = getComputedStyle(document.documentElement);
    const starColor = styles.getPropertyValue('--star-color').trim() || '#E7ECFF';
    const linkColor =
      styles.getPropertyValue('--link-color').trim() || 'rgba(139, 92, 246, 0.6)';
    const hoverLink = styles.getPropertyValue('--hover-link').trim() || '#FFE082';
    const accent = styles.getPropertyValue('--accent').trim() || '#8b5cf6';
    const accent2 = styles.getPropertyValue('--accent-2').trim() || '#22e4ff';
    const accent3 = styles.getPropertyValue('--accent-3').trim() || '#f472b6';

    paletteRef.current = {
      starColor,
      linkColor,
      hoverLink,
      burstColors: [starColor, hoverLink, accent2, accent, accent3],
    };
  }, [theme]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const starCount =
      width < 768
        ? Math.min(20, Math.max(12, Math.floor((width * height) / 26000)))
        : Math.min(45, Math.max(25, Math.floor((width * height) / 32000)));
    const stars: Star[] = Array.from({ length: starCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.35,
      vy: (Math.random() - 0.5) * 0.35,
      radius: Math.random() * 1.7 + 0.7,
      alpha: Math.random() * 0.5 + 0.45,
    }));

    const bursts: BurstParticle[] = [];
    const mouse = { x: -9999, y: -9999, active: false };

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    const handleMouseMove = (e: MouseEvent) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      mouse.active = true;

      if (glowRef.current && !prefersReducedMotion) {
        const offsetX = (e.clientX / width - 0.5) * 40;
        const offsetY = (e.clientY / height - 0.5) * 40;
        glowRef.current.style.transform = `translate3d(${offsetX}px, ${offsetY}px, 0)`;
      }
    };

    const handleMouseLeave = () => {
      mouse.active = false;
    };

    const handleClick = (e: MouseEvent) => {
      if (prefersReducedMotion) return;
      const target = e.target as HTMLElement | null;
      if (target && target.closest('button, a, input, textarea, select, [role="button"]')) {
        return;
      }
      const colors = paletteRef.current.burstColors;
      for (let i = 0; i < 9; i++) {
        const angle = (Math.PI * 2 * i) / 9 + Math.random() * 0.25;
        const speed = Math.random() * 2.4 + 1.1;
        bursts.push({
          x: e.clientX,
          y: e.clientY,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 0,
          maxLife: 40 + Math.random() * 18,
          radius: Math.random() * 1.9 + 0.9,
          color: colors[i % colors.length],
        });
      }
    };

    window.addEventListener('resize', handleResize);
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseleave', handleMouseLeave);
    window.addEventListener('click', handleClick);

    let rafId = 0;
    let lastFrameTime = 0;
    const FRAME_INTERVAL = 1000 / 36; // Cap at ~36 FPS for smooth, low-CPU background

    const render = (now = 0) => {
      if (!prefersReducedMotion && !document.hidden && now - lastFrameTime < FRAME_INTERVAL) {
        rafId = requestAnimationFrame(render);
        return;
      }
      lastFrameTime = now;

      ctx.clearRect(0, 0, width, height);
      const { starColor, hoverLink } = paletteRef.current;

      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        if (!prefersReducedMotion) {
          if (mouse.active && width >= 768) {
            const dx = mouse.x - s.x;
            const dy = mouse.y - s.y;
            const dist = Math.hypot(dx, dy);
            if (dist < 150 && dist > 1) {
              s.vx += (dx / dist) * 0.012;
              s.vy += (dy / dist) * 0.012;
            }
          }

          s.vx *= 0.992;
          s.vy *= 0.992;
          s.x += s.vx;
          s.y += s.vy;

          if (s.x < 0) s.x = width;
          if (s.x > width) s.x = 0;
          if (s.y < 0) s.y = height;
          if (s.y > height) s.y = 0;
        }

        ctx.globalAlpha = s.alpha;
        ctx.fillStyle = starColor;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
        ctx.fill();

        // O(n) lightweight cursor connection only on desktop
        if (mouse.active && width >= 768 && !prefersReducedMotion) {
          const distToMouse = Math.hypot(mouse.x - s.x, mouse.y - s.y);
          if (distToMouse < 130) {
            ctx.globalAlpha = (1 - distToMouse / 130) * 0.42;
            ctx.strokeStyle = hoverLink;
            ctx.lineWidth = 0.8;
            ctx.beginPath();
            ctx.moveTo(s.x, s.y);
            ctx.lineTo(mouse.x, mouse.y);
            ctx.stroke();
          }
        }
      }

      if (mouse.active && width >= 768 && !prefersReducedMotion) {
        ctx.globalAlpha = 0.25;
        ctx.fillStyle = hoverLink;
        ctx.beginPath();
        ctx.arc(mouse.x, mouse.y, 7, 0, Math.PI * 2);
        ctx.fill();

        ctx.globalAlpha = 0.9;
        ctx.beginPath();
        ctx.arc(mouse.x, mouse.y, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }

      for (let i = bursts.length - 1; i >= 0; i--) {
        const b = bursts[i];
        b.life += 1;
        b.x += b.vx;
        b.y += b.vy;
        b.vx *= 0.96;
        b.vy *= 0.96;

        const progress = b.life / b.maxLife;
        ctx.globalAlpha = Math.max(0, 1 - progress);
        ctx.fillStyle = b.color;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
        ctx.fill();

        if (b.life >= b.maxLife) {
          bursts.splice(i, 1);
        }
      }

      ctx.globalAlpha = 1;
      if (!prefersReducedMotion && !document.hidden) {
        rafId = requestAnimationFrame(render);
      }
    };

    const handleVisibilityChange = () => {
      if (!document.hidden && !prefersReducedMotion) {
        cancelAnimationFrame(rafId);
        rafId = requestAnimationFrame(render);
      } else {
        cancelAnimationFrame(rafId);
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    render();

    return () => {
      cancelAnimationFrame(rafId);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseleave', handleMouseLeave);
      window.removeEventListener('click', handleClick);
    };
  }, []);

  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      <div
        id="glow"
        ref={glowRef}
        className="pointer-events-none absolute inset-0 transition-transform duration-300 ease-out"
      >
        <div
          className="animate-float-orb absolute -left-32 -top-32 h-[380px] w-[380px] rounded-full opacity-30 blur-[70px] will-change-transform"
          style={{
            background: 'radial-gradient(circle, var(--orb-1) 0%, transparent 70%)',
          }}
        />
        <div
          className="animate-float-orb absolute -right-24 top-1/3 h-[340px] w-[340px] rounded-full opacity-20 blur-[70px] will-change-transform"
          style={{
            background: 'radial-gradient(circle, var(--orb-2) 0%, transparent 70%)',
            animationDelay: '-5s',
          }}
        />
        <div
          className="animate-float-orb absolute bottom-0 left-1/3 h-[320px] w-[320px] rounded-full opacity-20 blur-[75px] will-change-transform"
          style={{
            background: 'radial-gradient(circle, var(--orb-3) 0%, transparent 70%)',
            animationDelay: '-10s',
          }}
        />
      </div>

      <canvas id="mesh" ref={canvasRef} className="fixed inset-0 h-full w-full" />
    </div>
  );
};
