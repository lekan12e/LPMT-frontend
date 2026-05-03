'use client';

import { useState } from 'react';
import { Smile } from 'lucide-react';
import { useAddReactionMutation, useRemoveReactionMutation } from '@/features/channels/channelsApi';
import { useAppSelector } from '@/lib/hooks';
import { selectCurrentUser } from '@/features/auth/authSlice';
import type { Message } from '@/types/team';

const QUICK_EMOJIS = ['👍', '❤️', '😄', '🎉', '👀', '🔥', '✅', '🚀'];

export function MessageReactions({ message }: { message: Message }) {
  const user = useAppSelector(selectCurrentUser);
  const [showPicker, setShowPicker] = useState(false);
  const [addReaction] = useAddReactionMutation();
  const [removeReaction] = useRemoveReactionMutation();

  const toggle = (emoji: string) => {
    const reaction = message.reactions.find((r) => r.emoji === emoji);
    if (reaction?.userIds.includes(user?.id ?? '')) {
      removeReaction({ messageId: message.id, emoji });
    } else {
      addReaction({ messageId: message.id, emoji });
    }
    setShowPicker(false);
  };

  return (
    <div className="flex items-center gap-1">
      {message.reactions.map((r) => {
        const reacted = r.userIds.includes(user?.id ?? '');
        return (
          <button
            key={r.emoji}
            onClick={() => toggle(r.emoji)}
            className="flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[11px] transition-colors"
            style={{
              backgroundColor: reacted ? '#EEEDFE' : '#F3F4F6',
              border: reacted ? '1px solid #534AB7' : '1px solid transparent',
            }}
          >
            {r.emoji} <span className="text-[10px] text-gray-600">{r.count}</span>
          </button>
        );
      })}

      <div className="relative">
        <button
          onClick={() => setShowPicker(!showPicker)}
          className="flex h-6 w-6 items-center justify-center rounded-full text-gray-400 hover:bg-gray-100"
        >
          <Smile size={12} />
        </button>
        {showPicker && (
          <div className="absolute bottom-full left-0 z-30 mb-1 flex gap-1 rounded-[var(--radius-component)] bg-white p-1.5 shadow-lg"
            style={{ border: '0.5px solid #e5e7eb' }}>
            {QUICK_EMOJIS.map((e) => (
              <button key={e} onClick={() => toggle(e)} className="text-[16px] hover:scale-125 transition-transform">
                {e}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
