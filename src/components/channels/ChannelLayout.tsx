'use client';

import { useAppSelector } from '@/lib/hooks';
import { selectActiveChannelId } from '@/features/channels/channelsSlice';
import { useGetChannelsQuery } from '@/features/channels/channelsApi';
import { ChannelList } from './ChannelList';
import { MessageArea } from './MessageArea';

export function ChannelLayout({ teamId }: { teamId: string }) {
  const activeChannelId = useAppSelector(selectActiveChannelId);
  const { data: channels = [] } = useGetChannelsQuery(teamId);
  const activeChannel = channels.find((c) => c.id === activeChannelId);

  return (
    <div className="flex h-full overflow-hidden">
      <ChannelList teamId={teamId} />

      <div className="flex flex-1 flex-col overflow-hidden">
        {activeChannel ? (
          <MessageArea channel={activeChannel} />
        ) : (
          <div className="flex flex-1 items-center justify-center">
            <p className="text-[12px] text-gray-400">Select a channel to start messaging</p>
          </div>
        )}
      </div>
    </div>
  );
}
