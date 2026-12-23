'use client';

import dynamic from 'next/dynamic';
import { useReducedMotion } from 'framer-motion';
import { useDeferredMount } from '@/hooks/browser/useDeferredMount';
import { useEnhancedEffects } from '@/hooks/browser/useEnhancedEffects';
import { usePathname } from '@/i18n/config/routing';

const MatrixBackground = dynamic(() => import('./MatrixBackground'), { ssr: false });
const HexagonGrid = dynamic(() => import('./HexagonGrid'), { ssr: false });

export default function AmbientBackground() {
  const pathname = usePathname();
  const ready = useDeferredMount(1500);
  const enhanced = useEnhancedEffects();
  const reducedMotion = useReducedMotion();

  return (
    <div className="ambient-background" aria-hidden="true">
      <div className="ambient-background__glow" />
      <div className="ambient-background__particles" />
      {ready && enhanced && pathname === '/' && (
        <div className="ambient-background__hexagons">
          <HexagonGrid cellSize={72} lineColor="rgba(147, 51, 234, 0.19)" />
        </div>
      )}
      {ready && !reducedMotion && <MatrixBackground dense={enhanced} />}
    </div>
  );
}
