'use client';

import { Hash } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@/lib/hooks';
import { setActiveChannel, selectActiveChannelId } from '@/features/channels/channelsSlice';
import { useGetChannelsQuery } from '@/features/channels/channelsApi';

export function ChannelList({ teamId }: { teamId: string }) {
  const dispatch = useAppDispatch();
  const activeId = useAppSelector(selectActiveChannelId);
  const { data: channels = [], isLoading } = useGetChannelsQuery(teamId);

  return (
    <aside className="flex w-[220px] shrink-0 flex-col border-r border-gray-200 bg-gray-50">
      <div className="px-4 py-3">
        <span className="text-[11px] font-semibold uppercase tracking-wide text-gray-400">
          Channels
        </span>
      </div>
      <div className="flex-1 overflow-y-auto px-2">
        {isLoading ? (
          <div className="space-y-1.5 px-2 py-2">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-7 rounded bg-gray-200" />
            ))}
          </div>
        ) : (
          channels.map((ch) => (
            <button
              key={ch.id}
              onClick={() => dispatch(setActiveChannel(ch.id))}
              className={`flex w-full items-center gap-2 rounded-[var(--radius-component)] px-2 py-1.5 text-left text-[12px] transition-colors ${
                activeId === ch.id
                  ? 'bg-brand-light font-medium text-brand'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              <Hash size={13} className="shrink-0 text-gray-400" />
              <span className="truncate">{ch.name}</span>
              <span className="ml-auto text-[10px] text-gray-400">{ch.memberCount}</span>
            </button>
          ))
        )}
      </div>
    </aside>
  );
}
