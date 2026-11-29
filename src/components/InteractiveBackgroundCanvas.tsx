import React, { useEffect, useRef } from 'react';

interface InteractiveBackgroundCanvasProps {
  theme?: 'dark' | 'light';
  intensity?: 'subtle' | 'vibrant';
  showGlyphs?: boolean;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  baseRadius: number;
  color: string;
  alpha: number;
  glyph?: string;
  glyphSize?: number;
}

export const InteractiveBackgroundCanvas: React.FC<InteractiveBackgroundCanvasProps> = ({
  theme = 'dark',
  intensity = 'subtle',
  showGlyphs = true,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDark = theme === 'dark';

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // In Light Mode: no star/constellation particles — we use a soft ambient gradient overlay instead
    if (!isDark) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      return;
    }

    // Respect user reduced-motion preference
    const prefersReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    let animationFrameId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const mouse = {
      x: -1000,
      y: -1000,
      radius: 110,
    };

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    const handleMouseMove = (e: MouseEvent) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        mouse.x = e.touches[0].clientX;
        mouse.y = e.touches[0].clientY;
      }
    };

    const handleMouseLeave = () => {
      mouse.x = -1000;
      mouse.y = -1000;
    };

    window.addEventListener('resize', handleResize);
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('touchmove', handleTouchMove, { passive: true });
    window.addEventListener('mouseleave', handleMouseLeave);

    // Subtle muted emerald green constellation palette for Dark Mode (#091310 Deep Forest Slate canvas)
    const colors = ['#10b981', '#34d399', '#059669', '#6ee7b7'];
    const financialGlyphs = ['Rp', '·', '✦', 'IDR'];

    const particleCount = Math.min(Math.floor((width * height) / 28000), 38);
    const particles: Particle[] = [];

    for (let i = 0; i < particleCount; i++) {
      const baseRadius = Math.random() * 1.4 + 0.8;
      const hasGlyph = showGlyphs && i % 8 === 0;
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: prefersReducedMotion ? 0 : (Math.random() - 0.5) * 0.28,
        vy: prefersReducedMotion ? 0 : (Math.random() - 0.5) * 0.28,
        radius: baseRadius,
        baseRadius,
        color: colors[i % colors.length],
        // Low opacity for calm, eye-friendly Emerald Finance look
        alpha: Math.random() * 0.14 + 0.06,
        glyph: hasGlyph ? financialGlyphs[i % financialGlyphs.length] : undefined,
        glyphSize: 9,
      });
    }

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      // 1. Subtle low-opacity muted green constellation lines
      const maxConnectDistance = 115;
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < maxConnectDistance) {
            const lineAlpha = (1 - dist / maxConnectDistance) * 0.08;
            ctx.beginPath();
            ctx.strokeStyle = `rgba(16, 185, 129, ${lineAlpha})`;
            ctx.lineWidth = 0.65;
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.stroke();
          }
        }
      }

      // 2. Update and draw subtle constellation particles
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0 || p.x > width) p.vx *= -1;
        if (p.y < 0 || p.y > height) p.vy *= -1;

        const mdx = p.x - mouse.x;
        const mdy = p.y - mouse.y;
        const mdist = Math.sqrt(mdx * mdx + mdy * mdy);

        if (!prefersReducedMotion && mdist < mouse.radius) {
          const force = (1 - mdist / mouse.radius) * 0.8;
          const angle = Math.atan2(mdy, mdx);
          p.x += Math.cos(angle) * force * 1.2;
          p.y += Math.sin(angle) * force * 1.2;
          p.radius = p.baseRadius * 1.45;
        } else {
          p.radius += (p.baseRadius - p.radius) * 0.05;
        }

        ctx.save();
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.alpha;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 4;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();

        if (p.glyph) {
          ctx.font = `500 ${p.glyphSize}px 'JetBrains Mono', monospace`;
          ctx.fillStyle = 'rgba(52, 211, 153, 0.2)';
          ctx.shadowBlur = 0;
          ctx.fillText(p.glyph, p.x + 8, p.y - 6);
        }

        ctx.restore();
      }

      if (!prefersReducedMotion) {
        animationFrameId = requestAnimationFrame(render);
      }
    };

    render();

    return () => {
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, [isDark, intensity, showGlyphs]);

  return (
    <>
      {/* Light Mode: Soft ambient gradient background instead of star particles */}
      <div
        aria-hidden="true"
        className={`fixed inset-0 pointer-events-none transition-opacity duration-500 light-ambient-gradient ${
          isDark ? 'opacity-0' : 'opacity-100'
        }`}
        style={{ zIndex: 0 }}
      />
      {/* Dark Mode: Subtle low-opacity constellation particles */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className={`fixed inset-0 w-full h-full pointer-events-none transition-opacity duration-500 ${
          isDark ? 'opacity-100' : 'opacity-0'
        }`}
        style={{ zIndex: 0 }}
      />
    </>
  );
};
