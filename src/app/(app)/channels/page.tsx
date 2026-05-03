'use client';

import { ChannelLayout } from '@/components/channels/ChannelLayout';

const TEAM_ID = process.env.NEXT_PUBLIC_DEFAULT_TEAM_ID ?? '';

export default function ChannelsPage() {
  if (!TEAM_ID) {
    return (
      <div className="flex h-full items-center justify-center">
        <p className="text-sm text-gray-400">Set NEXT_PUBLIC_DEFAULT_TEAM_ID in .env.local</p>
      </div>
    );
  }
  return <ChannelLayout teamId={TEAM_ID} />;
}
