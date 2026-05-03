'use client';

import { formatDistanceToNow } from 'date-fns';
import { MessageReactions } from './MessageReactions';
import type { Message } from '@/types/team';

function getInitials(name: string) {
  return name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2);
}

export function MessageItem({ message, showAvatar }: { message: Message; showAvatar: boolean }) {
  return (
    <div className="group flex items-start gap-2.5 px-4 py-1 hover:bg-gray-50">
      {showAvatar ? (
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand text-[11px] font-semibold text-white">
          {getInitials(message.author.name)}
        </div>
      ) : (
        <div className="w-8 shrink-0" />
      )}

      <div className="flex-1 min-w-0">
        {showAvatar && (
          <div className="flex items-baseline gap-2">
            <span className="text-[13px] font-semibold text-gray-800">{message.author.name}</span>
            <span className="text-[10px] text-gray-400">
              {formatDistanceToNow(new Date(message.createdAt), { addSuffix: true })}
            </span>
          </div>
        )}
        <p className="whitespace-pre-wrap text-[13px] leading-relaxed text-gray-700">
          {message.content}
          {message.isEdited && (
            <span className="ml-1 text-[10px] text-gray-400">(edited)</span>
          )}
        </p>
        {message.reactions.length > 0 && (
          <div className="mt-1">
            <MessageReactions message={message} />
          </div>
        )}
      </div>
    </div>
  );
}
