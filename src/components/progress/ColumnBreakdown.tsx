'use client';

import type { Issue, IssueStatus } from '@/types/issue';

const COLS: { status: IssueStatus; label: string; dot: string }[] = [
  { status: 'todo',        label: 'To do',       dot: '#888780' },
  { status: 'in_progress', label: 'In progress', dot: '#378ADD' },
  { status: 'in_review',   label: 'In review',   dot: '#BA7517' },
  { status: 'done',        label: 'Done',        dot: '#1D9E75' },
];

export function ColumnBreakdown({ issues }: { issues: Issue[] }) {
  const total = issues.length;

  return (
    <div className="flex flex-col gap-2">
      {COLS.map(({ status, label, dot }) => {
        const count = issues.filter((i) => i.status === status).length;
        const pct = total > 0 ? Math.round((count / total) * 100) : 0;
        return (
          <div key={status} className="flex items-center gap-2">
            <span
              className="h-2 w-2 flex-shrink-0 rounded-full"
              style={{ backgroundColor: dot }}
            />
            <span className="w-20 text-[11px] text-gray-500">{label}</span>
            <div className="relative h-1.5 w-[70px] flex-shrink-0 rounded-full bg-gray-200">
              <div
                className="absolute left-0 top-0 h-full rounded-full"
                style={{
                  width: `${pct}%`,
                  backgroundColor: dot,
                  transition: 'width 0.4s',
                }}
              />
            </div>
            <span className="ml-auto text-[11px] font-medium text-gray-600">{count}</span>
          </div>
        );
      })}
    </div>
  );
}
