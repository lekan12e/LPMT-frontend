'use client';

import { useState, useRef, useCallback } from 'react';
import { useSendMessageMutation } from '@/features/channels/channelsApi';
import { useChannelSocket } from '@/hooks/useChannelSocket';

function debounce<T extends (...args: unknown[]) => void>(fn: T, ms: number): T {
  let timer: ReturnType<typeof setTimeout>;
  return ((...args: unknown[]) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), ms);
  }) as T;
}

export function MessageInput({ channelId, channelName }: { channelId: string; channelName?: string }) {
  const [content, setContent] = useState('');
  const [sendMessage, { isLoading }] = useSendMessageMutation();
  const { emitTyping } = useChannelSocket(channelId);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const debouncedTyping = useCallback(debounce(() => emitTyping(), 1000), [emitTyping]);

  const submit = async () => {
    const trimmed = content.trim();
    if (!trimmed || isLoading) return;
    setContent('');
    try {
      await sendMessage({ channelId, content: trimmed }).unwrap();
    } catch { /* optimistic handles UI */ }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      submit();
    }
  };

  return (
    <div className="border-t border-gray-100 px-4 py-3">
      <textarea
        ref={textareaRef}
        value={content}
        onChange={(e) => { setContent(e.target.value); debouncedTyping(); }}
        onKeyDown={handleKeyDown}
        placeholder={`Message ${channelName ? `#${channelName}` : ''}…`}
        rows={1}
        className="w-full resize-none rounded-[var(--radius-component)] border border-gray-200 px-3 py-2 text-[13px] outline-none focus:border-brand focus:ring-1 focus:ring-brand"
        style={{ minHeight: '40px', maxHeight: '144px' }}
        onInput={(e) => {
          const el = e.currentTarget;
          el.style.height = 'auto';
          el.style.height = `${el.scrollHeight}px`;
        }}
      />
      <p className="mt-1 text-[10px] text-gray-400">
        Enter to send · Shift+Enter for new line
      </p>
    </div>
  );
}
