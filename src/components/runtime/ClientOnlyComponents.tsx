'use client';

import dynamic from 'next/dynamic';
import type { ComponentProps } from 'react';
import { useEnhancedEffects } from '@/hooks/browser/useEnhancedEffects';
import type { Session } from 'next-auth';

// Shared visual components
export const ParticleBackground = dynamic(() => import('@/components/effects/ParticleBackground'), { ssr: false });
const HexagonGridDynamic = dynamic(() => import('@/components/effects/HexagonGrid'), { ssr: false });
export function HexagonGrid(props: ComponentProps<typeof HexagonGridDynamic>) {
  return useEnhancedEffects() ? <HexagonGridDynamic {...props} /> : null;
}

// Chat
import type { ChatMessage } from '@/app/api/chat/messages/route';
const ChatRoomDynamic = dynamic(() => import('@/components/chat/ChatRoom'), { ssr: false });
export function ClientChatRoom({ session }: { session: Session | null }) {
  return <ChatRoomDynamic session={session} />;
}
