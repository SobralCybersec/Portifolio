'use client';

import { useEffect, useRef } from 'react';
import { useReducedMotion } from 'framer-motion';

const glyphs = 'アイウエオカキクケコサシスセソ0123456789ABCDEF각성길드던전';
const cellSize = 12;

export default function MatrixBackground({ dense = false }: { dense?: boolean } = {}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (reduceMotion) return;

    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    let frame = 0;
    let timer = 0;
    let drops: number[] = [];
    const delay = dense ? 65 : 125;
    const spacing = dense ? 17 : 22;

    const resize = () => {
      const scale = Math.min(1, (dense ? 960 : 420) / Math.max(window.innerWidth, window.innerHeight));
      canvas.width = Math.max(1, Math.round(window.innerWidth * scale));
      canvas.height = Math.max(1, Math.round(window.innerHeight * scale));
      drops = Array.from(
        { length: Math.ceil(canvas.width / spacing) },
        () => Math.floor((Math.random() - 0.35) * canvas.height / cellSize),
      );
      ctx.font = `${cellSize}px monospace`;
    };

    const draw = () => {
      if (document.hidden) return;

      ctx.globalCompositeOperation = 'destination-out';
      ctx.fillStyle = 'rgba(0, 0, 0, 0.24)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.globalCompositeOperation = 'source-over';

      for (let index = 0; index < drops.length; index += 1) {
        const y = drops[index] * cellSize;
        if (y >= 0 && y <= canvas.height) {
          ctx.fillStyle = index % 3 === 0 ? '#38bdf8' : '#a855f7';
          ctx.fillText(glyphs[Math.floor(Math.random() * glyphs.length)], index * spacing, y);
        }
        drops[index] = y > canvas.height && Math.random() > 0.94 ? 0 : drops[index] + 1;
      }

      timer = window.setTimeout(() => {
        frame = window.requestAnimationFrame(draw);
      }, delay);
    };

    const updateVisibility = () => {
      window.clearTimeout(timer);
      window.cancelAnimationFrame(frame);
      if (!document.hidden) frame = window.requestAnimationFrame(draw);
    };

    resize();
    updateVisibility();
    window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', updateVisibility);

    return () => {
      window.clearTimeout(timer);
      window.cancelAnimationFrame(frame);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', updateVisibility);
    };
  }, [dense, reduceMotion]);

  return reduceMotion ? null : <canvas ref={canvasRef} className="matrix-background" aria-hidden="true" />;
}
