'use client';

import { useEffect, useRef } from 'react';
import { useGetMessagesQuery } from '@/features/channels/channelsApi';
import { useAppSelector } from '@/lib/hooks';
import { selectChannelMessages, selectTypingUsers } from '@/features/channels/channelsSlice';
import { MessageItem } from './MessageItem';
import { MessageInput } from './MessageInput';
import type { Channel, Message } from '@/types/team';

function sameAuthorWindow(msgs: Message[], i: number): boolean {
  if (i === 0) return true;
  const prev = msgs[i - 1];
  const curr = msgs[i];
  const timeDiff = new Date(curr.createdAt).getTime() - new Date(prev.createdAt).getTime();
  return prev.authorId !== curr.authorId || timeDiff > 5 * 60 * 1000;
}

export function MessageArea({ channel }: { channel: Channel }) {
  const { isLoading } = useGetMessagesQuery({ channelId: channel.id });
  const messages = useAppSelector(selectChannelMessages(channel.id));
  const typingUsers = useAppSelector(selectTypingUsers(channel.id));
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      <div className="flex items-center gap-2 border-b border-gray-100 px-4 py-3">
        <span className="text-[13px] font-semibold text-gray-800">#{channel.name}</span>
        {channel.description && (
          <span className="text-[12px] text-gray-400">{channel.description}</span>
        )}
      </div>

      <div className="flex-1 overflow-y-auto py-2">
        {isLoading ? (
          <div className="flex h-24 items-center justify-center">
            <span className="text-[12px] text-gray-400">Loading messages…</span>
          </div>
        ) : messages.length === 0 ? (
          <div className="flex h-24 items-center justify-center">
            <span className="text-[12px] text-gray-400">No messages yet. Say hi!</span>
          </div>
        ) : (
          messages.map((msg, i) => (
            <MessageItem key={msg.id} message={msg} showAvatar={sameAuthorWindow(messages, i)} />
          ))
        )}
        {typingUsers.length > 0 && (
          <p className="px-4 py-1 text-[11px] italic text-gray-400">
            {typingUsers.join(', ')} {typingUsers.length === 1 ? 'is' : 'are'} typing…
          </p>
        )}
        <div ref={bottomRef} />
      </div>

      <MessageInput channelId={channel.id} channelName={channel.name} />
    </div>
  );
}
