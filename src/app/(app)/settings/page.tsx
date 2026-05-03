'use client';

import { useState } from 'react';
import { ProfileSettings } from '@/components/settings/ProfileSettings';
import { ProjectSettings } from '@/components/settings/ProjectSettings';
import { TeamSettings } from '@/components/settings/TeamSettings';
import { NotificationSettings } from '@/components/settings/NotificationSettings';

const PROJECT_ID = process.env.NEXT_PUBLIC_DEFAULT_PROJECT_ID ?? '';
type Tab = 'profile' | 'project' | 'team' | 'notifications';

const TABS: { key: Tab; label: string }[] = [
  { key: 'profile',       label: 'Profile' },
  { key: 'project',       label: 'Project' },
  { key: 'team',          label: 'Team' },
  { key: 'notifications', label: 'Notifications' },
];

export default function SettingsPage() {
  const [tab, setTab] = useState<Tab>('profile');

  return (
    <div className="h-full overflow-y-auto p-6">
      <h1 className="mb-4 text-[15px] font-semibold text-gray-800">Settings</h1>

      {/* Tabs */}
      <div className="mb-6 flex border-b border-gray-100">
        {TABS.map(({ key, label }) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={`px-4 py-2 text-[13px] font-medium transition-colors ${
              tab === key
                ? 'border-b-2 border-brand text-brand'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Content */}
      {tab === 'profile'       && <ProfileSettings />}
      {tab === 'project'       && <ProjectSettings projectId={PROJECT_ID} />}
      {tab === 'team'          && <TeamSettings />}
      {tab === 'notifications' && <NotificationSettings />}
    </div>
  );
}
