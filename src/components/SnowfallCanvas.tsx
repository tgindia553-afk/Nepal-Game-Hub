import { useEffect, useRef } from 'react';

interface Snowflake {
  x: number;
  y: number;
  radius: number;
  speedY: number;
  swayAmp: number;
  swaySpeed: number;
  phase: number;
  opacity: number;
  color: string;
}

const FLAKE_COLORS = ['#FFFFFF', '#E6F2FF', '#DCEEFF'];

export function SnowfallCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let animationId = 0;

    const setSize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const createFlake = (randomY: boolean): Snowflake => {
      // Three distinct sizes: small (1.1px), medium (2.1px), large (3.4px)
      const tier = Math.random();
      let radius = 1.1;
      let speedY = 0.42;
      let opacity = 0.3;

      if (tier > 0.84) {
        radius = 3.2;
        speedY = 0.92;
        opacity = 0.52 + Math.random() * 0.13;
      } else if (tier > 0.42) {
        radius = 2.0;
        speedY = 0.65;
        opacity = 0.36 + Math.random() * 0.14;
      } else {
        radius = 1.15;
        speedY = 0.38;
        opacity = 0.25 + Math.random() * 0.12;
      }

      return {
        x: Math.random() * width,
        y: randomY ? Math.random() * height : -10,
        radius,
        speedY,
        swayAmp: 0.25 + Math.random() * 0.55,
        swaySpeed: 0.008 + Math.random() * 0.014,
        phase: Math.random() * Math.PI * 2,
        opacity,
        color: FLAKE_COLORS[Math.floor(Math.random() * FLAKE_COLORS.length)],
      };
    };

    setSize();
    const flakeCount = Math.min(68, Math.max(32, Math.floor(width / 22)));
    const flakes: Snowflake[] = Array.from({ length: flakeCount }, () => createFlake(true));

    const drawStatic = () => {
      ctx.clearRect(0, 0, width, height);
      for (const f of flakes) {
        ctx.save();
        ctx.globalAlpha = f.opacity * 0.85;
        ctx.fillStyle = f.color;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    };

    if (prefersReducedMotion) {
      drawStatic();
      const handleResizeStatic = () => {
        setSize();
        drawStatic();
      };
      window.addEventListener('resize', handleResizeStatic);
      return () => {
        window.removeEventListener('resize', handleResizeStatic);
      };
    }

    let frame = 0;
    const tick = () => {
      frame += 1;
      ctx.clearRect(0, 0, width, height);

      for (const f of flakes) {
        f.y += f.speedY;
        f.x += Math.sin(frame * f.swaySpeed + f.phase) * f.swayAmp;

        if (f.y > height + 10) {
          f.y = -10;
          f.x = Math.random() * width;
        }
        if (f.x > width + 12) f.x = -12;
        if (f.x < -12) f.x = width + 12;

        ctx.globalAlpha = f.opacity;
        ctx.fillStyle = f.color;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.radius, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.globalAlpha = 1;
      animationId = window.requestAnimationFrame(tick);
    };

    const handleResize = () => setSize();
    window.addEventListener('resize', handleResize);
    animationId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(animationId);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none"
      style={{ zIndex: 5 }}
    />
  );
}
