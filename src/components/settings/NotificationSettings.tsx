'use client';

import { useState } from 'react';
import toast from 'react-hot-toast';
import { useUpdateNotificationPrefsMutation } from '@/features/auth/authApi';
import type { NotificationPreferences } from '@/types/auth';

const PREFS: { key: keyof NotificationPreferences; label: string; description: string }[] = [
  { key: 'issueAssigned',    label: 'Issue assigned',        description: 'When an issue is assigned to you' },
  { key: 'issueCommented',   label: 'Issue commented',       description: 'When someone comments on your issues' },
  { key: 'issueMentioned',   label: 'Issue mention',         description: 'When you are mentioned in a comment' },
  { key: 'sprintStarted',    label: 'Sprint started',        description: 'When a sprint is started in your project' },
  { key: 'sprintCompleted',  label: 'Sprint completed',      description: 'When a sprint is completed' },
  { key: 'inviteAccepted',   label: 'Invite accepted',       description: 'When your team invite is accepted' },
];

export function NotificationSettings() {
  const [prefs, setPrefs] = useState<NotificationPreferences>({
    issueAssigned: true,
    issueCommented: true,
    issueMentioned: true,
    sprintStarted: false,
    sprintCompleted: false,
    inviteAccepted: true,
  });
  const [updatePrefs, { isLoading }] = useUpdateNotificationPrefsMutation();

  const toggle = (key: keyof NotificationPreferences) => {
    setPrefs((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const save = async () => {
    try {
      await updatePrefs(prefs).unwrap();
      toast.success('Notification preferences saved');
    } catch { toast.error('Failed to save preferences'); }
  };

  return (
    <div className="max-w-lg space-y-4">
      <h3 className="text-[13px] font-semibold text-gray-700">Notification preferences</h3>
      <div className="space-y-3">
        {PREFS.map(({ key, label, description }) => (
          <div key={key} className="flex items-center justify-between rounded-[var(--radius-component)] border border-gray-100 px-3 py-2.5">
            <div>
              <p className="text-[12px] font-medium text-gray-700">{label}</p>
              <p className="text-[11px] text-gray-400">{description}</p>
            </div>
            {/* Custom toggle */}
            <button
              onClick={() => toggle(key)}
              className="relative h-5 w-9 rounded-full transition-colors"
              style={{ backgroundColor: prefs[key] ? '#534AB7' : '#D1D5DB' }}
            >
              <span
                className="absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-transform"
                style={{ left: prefs[key] ? '18px' : '2px' }}
              />
            </button>
          </div>
        ))}
      </div>
      <button
        onClick={save}
        disabled={isLoading}
        className="rounded-[var(--radius-component)] bg-brand px-4 py-2 text-sm text-white disabled:opacity-60"
      >
        Save preferences
      </button>
    </div>
  );
}
