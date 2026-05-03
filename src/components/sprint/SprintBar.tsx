'use client';

import { useGetSprintsQuery } from '@/features/sprints/sprintsApi';
import { useAppSelector } from '@/lib/hooks';
import { selectBoardIssues } from '@/features/issues/issuesSlice';

interface SprintBarProps {
  projectId: string;
  selectedSprintId?: string;
  onSprintSelect?: (id: string) => void;
}

export function SprintBar({ projectId, selectedSprintId, onSprintSelect }: SprintBarProps) {
  const { data: sprints = [], isLoading } = useGetSprintsQuery(projectId, { skip: !projectId });
  const boardIssues = useAppSelector(selectBoardIssues);

  const activeSprint = sprints.find((s) => s.status === 'active');
  const effectiveId = selectedSprintId ?? activeSprint?.id;
  const currentSprint = sprints.find((s) => s.id === effectiveId);

  const total = boardIssues.length;
  const done = boardIssues.filter((i) => i.status === 'done').length;
  const pct = total > 0 ? Math.round((done / total) * 100) : 0;

  const formatDate = (d?: string) =>
    d ? new Date(d).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) : '—';

  return (
    <div
      className="flex flex-shrink-0 items-center gap-3 bg-white px-4 py-2"
      style={{ borderBottom: '0.5px solid #e5e7eb' }}
    >
      {/* Sprint pills */}
      <div className="flex items-center gap-1.5 overflow-x-auto">
        {isLoading ? (
          <div className="h-5 w-20 rounded-full bg-gray-100" />
        ) : (
          sprints.map((sprint) => {
            const isActive = sprint.id === effectiveId;
            return (
              <button
                key={sprint.id}
                onClick={() => onSprintSelect?.(sprint.id)}
                className="whitespace-nowrap rounded-full px-2.5 py-0.5 text-[11px] font-medium transition-colors"
                style={{
                  backgroundColor: isActive ? '#534AB7' : '#EEEDFE',
                  color: isActive ? '#fff' : '#534AB7',
                }}
              >
                {sprint.name}
              </button>
            );
          })
        )}
      </div>

      {/* Dates + progress */}
      {currentSprint && (
        <div className="flex items-center gap-2 text-[11px] text-gray-400">
          <span>
            {formatDate(currentSprint.startDate)} – {formatDate(currentSprint.endDate)}
          </span>
          <span>·</span>
          <span>{total} issues</span>
          <div className="relative h-1.5 w-40 rounded-full bg-gray-200">
            <div
              className="absolute left-0 top-0 h-full rounded-full bg-status-done transition-all"
              style={{ width: `${pct}%` }}
            />
          </div>
          <span className="font-medium text-status-done">{pct}%</span>
        </div>
      )}

      {/* View tabs */}
      <div className="ml-auto flex items-center gap-0.5 rounded-[var(--radius-component)] bg-gray-100 p-0.5">
        {(['Board', 'List', 'Timeline'] as const).map((tab) => (
          <button
            key={tab}
            disabled={tab !== 'Board'}
            className={[
              'rounded-[var(--radius-component)] px-2.5 py-1 text-[11px] font-medium transition-colors',
              tab === 'Board'
                ? 'bg-white text-gray-700 shadow-sm'
                : 'text-gray-400 cursor-not-allowed',
            ].join(' ')}
          >
            {tab}
          </button>
        ))}
      </div>
    </div>
  );
}
