'use client';
import { useEnhancedEffects } from '@/hooks/browser/useEnhancedEffects';
import Image from 'next/image';

export default function ChatEffects() {
  if (!useEnhancedEffects()) return null;

  return (
    <>
      {/* Retro sprite — static at bottom of viewport */}
      <div
        style={{
          position: 'fixed',
          bottom: 0,
          left: 0,
          zIndex: 20,
          pointerEvents: 'none',
          width: 64,
          height: 49,
        }}
      >
        <Image
          src="/sprites/jinwoo.gif"
          alt=""
          width={132}
          height={100}
          unoptimized
          style={{
            width: 64,
            height: 'auto',
            imageRendering: 'pixelated',
            filter: 'drop-shadow(0 0 6px rgba(168,85,247,0.9)) drop-shadow(0 0 2px rgba(168,85,247,1))',
          }}
        />
      </div>
    </>
  );
}
