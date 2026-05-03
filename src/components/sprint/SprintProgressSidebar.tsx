'use client';

import { BarChart2 } from 'lucide-react';
import { useAppSelector } from '@/lib/hooks';
import { selectBoardIssues } from '@/features/issues/issuesSlice';
import { useGetSprintVelocityQuery } from '@/features/sprints/sprintsApi';
import { RingChart } from '@/components/progress/RingChart';
import { ColumnBreakdown } from '@/components/progress/ColumnBreakdown';
import { VelocityChart } from '@/components/progress/VelocityChart';
import type { Sprint } from '@/types/sprint';

interface SprintProgressSidebarProps {
  sprint: Sprint | null;
  projectId: string;
}

export function SprintProgressSidebar({ sprint, projectId }: SprintProgressSidebarProps) {
  const boardIssues = useAppSelector(selectBoardIssues);
  const { data: velocityData = [] } = useGetSprintVelocityQuery(projectId, {
    skip: !projectId,
  });

  const total = boardIssues.length;
  const done = boardIssues.filter((i) => i.status === 'done').length;
  const inProgress = boardIssues.filter((i) => i.status === 'in_progress').length;
  const pct = total > 0 ? Math.round((done / total) * 100) : 0;

  const daysLeft = sprint?.endDate
    ? Math.max(0, Math.ceil((new Date(sprint.endDate).getTime() - Date.now()) / 86400000))
    : null;

  return (
    <aside className="flex w-[280px] flex-shrink-0 flex-col gap-4 overflow-y-auto border-l border-gray-200 bg-white px-4 py-4">
      {/* Header */}
      <div className="flex items-center gap-2">
        <BarChart2 size={14} className="text-gray-400" />
        <span className="text-[12px] font-medium text-gray-600">Sprint progress</span>
      </div>

      {/* Big completion ring */}
      <div className="flex justify-center">
        <RingChart
          percentage={pct}
          color="#1D9E75"
          label="complete"
          size={100}
          strokeWidth={8}
        />
      </div>

      {/* Stat grid */}
      <div
        className="grid grid-cols-2 gap-1 rounded-[var(--radius-component)] p-2"
        style={{ backgroundColor: '#F9FAFB' }}
      >
        {[
          { value: total,       label: 'Total issues',   color: undefined },
          { value: done,        label: 'Done issues',    color: '#1D9E75' },
          { value: inProgress,  label: 'In progress',    color: '#378ADD' },
          { value: daysLeft !== null ? `${daysLeft}d` : '—', label: 'Remaining', color: undefined },
        ].map(({ value, label, color }) => (
          <div key={label} className="flex flex-col gap-0.5 p-1">
            <span
              className="text-[18px] font-medium leading-none"
              style={{ color: color ?? '#111827' }}
            >
              {value}
            </span>
            <span className="text-[10px] text-gray-400">{label}</span>
          </div>
        ))}
      </div>

      {/* By column */}
      <div>
        <span className="mb-2 block text-[11px] font-medium text-gray-500">By column</span>
        <ColumnBreakdown issues={boardIssues} />
      </div>

      {/* Velocity */}
      <div>
        <span className="mb-2 block text-[11px] font-medium text-gray-500">Velocity</span>
        <VelocityChart data={velocityData} currentSprintName={sprint?.name} />
      </div>
    </aside>
  );
}
