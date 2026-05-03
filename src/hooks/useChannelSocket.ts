'use client';

import { useEffect, useRef, useCallback } from 'react';
import { getSocket } from './useWebSocket';
import { useAppDispatch } from '@/lib/hooks';
import { appendMessage, setTypingUsers } from '@/features/channels/channelsSlice';
import type { Message } from '@/types/team';

export function useChannelSocket(channelId: string | null) {
  const dispatch = useAppDispatch();
  const prevChannelId = useRef<string | null>(null);

  useEffect(() => {
    const socket = getSocket();
    if (!socket || !channelId) return;

    // Leave previous channel room
    if (prevChannelId.current && prevChannelId.current !== channelId) {
      socket.emit('leave:channel', { channelId: prevChannelId.current });
    }

    socket.emit('join:channel', { channelId });
    prevChannelId.current = channelId;

    const onMessage = (payload: Message) => {
      if (payload.channelId === channelId) {
        dispatch(appendMessage({ channelId, message: payload }));
      }
    };

    const onTyping = (payload: { channelId: string; users: string[] }) => {
      dispatch(setTypingUsers({ channelId: payload.channelId, users: payload.users }));
    };

    socket.on('message:created', onMessage);
    socket.on('typing:update', onTyping);

    return () => {
      socket.off('message:created', onMessage);
      socket.off('typing:update', onTyping);
      socket.emit('leave:channel', { channelId });
    };
  }, [channelId, dispatch]);

  const emitTyping = useCallback(() => {
    const socket = getSocket();
    if (socket && channelId) {
      socket.emit('typing:start', { channelId });
    }
  }, [channelId]);

  return { emitTyping };
}
