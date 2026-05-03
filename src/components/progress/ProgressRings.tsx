'use client';

import { RingChart } from './RingChart';
import type { Issue, IssueStatus } from '@/types/issue';

const RING_CONFIG: { status: IssueStatus; label: string; color: string }[] = [
  { status: 'todo',        label: 'To do',       color: '#888780' },
  { status: 'in_progress', label: 'In progress', color: '#378ADD' },
  { status: 'in_review',   label: 'In review',   color: '#BA7517' },
  { status: 'done',        label: 'Done',        color: '#1D9E75' },
];

export function ProgressRings({ issues }: { issues: Issue[] }) {
  const total = issues.length;

  return (
    <div className="flex flex-col gap-1 border-b border-gray-100 bg-white px-4 py-2">
      <span className="text-[11px] font-medium text-gray-400">
        Project progress — drag cards between columns to update
      </span>
      <div className="flex items-center gap-3">
        {RING_CONFIG.map(({ status, label, color }) => {
          const count = issues.filter((i) => i.status === status).length;
          const pct = total > 0 ? Math.round((count / total) * 100) : 0;
          return (
            <RingChart
              key={status}
              percentage={pct}
              color={color}
              label={label}
              size={40}
              strokeWidth={3.5}
            />
          );
        })}
      </div>
    </div>
  );
}
