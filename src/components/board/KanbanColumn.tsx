'use client';

import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { IssueCard } from './IssueCard';
import { IssueCardSkeleton } from './IssueCardSkeleton';
import type { Issue, IssueStatus } from '@/types/issue';

const STATUS_CONFIG: Record<IssueStatus, { label: string; dot: string }> = {
  backlog:     { label: 'Backlog',     dot: '#6B7280' },
  todo:        { label: 'To do',       dot: '#888780' },
  in_progress: { label: 'In progress', dot: '#378ADD' },
  in_review:   { label: 'In review',   dot: '#BA7517' },
  done:        { label: 'Done',        dot: '#1D9E75' },
  cancelled:   { label: 'Cancelled',   dot: '#6B7280' },
};

interface KanbanColumnProps {
  status: IssueStatus;
  issues: Issue[];
  isLoading?: boolean;
}

export function KanbanColumn({ status, issues, isLoading }: KanbanColumnProps) {
  const { setNodeRef, isOver } = useDroppable({ id: status, data: { colId: status } });
  const conf = STATUS_CONFIG[status] ?? STATUS_CONFIG.todo;

  return (
    <div
      className="flex w-[210px] flex-shrink-0 flex-col rounded-[var(--radius-card)] bg-gray-50 transition-all"
      style={{
        border: isOver ? '1.5px solid #534AB7' : '0.5px solid #e5e7eb',
      }}
    >
      {/* Column header */}
      <div className="flex items-center gap-2 px-3 py-2.5">
        <span
          className="h-2 w-2 rounded-full flex-shrink-0"
          style={{ backgroundColor: conf.dot }}
        />
        <span className="text-[11px] font-medium text-gray-600">{conf.label}</span>
        <span className="ml-auto flex h-4 min-w-4 items-center justify-center rounded-full bg-gray-200 px-1 text-[10px] font-medium text-gray-500">
          {issues.length}
        </span>
      </div>

      {/* Cards */}
      <SortableContext
        items={issues.map((i) => i.id)}
        strategy={verticalListSortingStrategy}
      >
        <div ref={setNodeRef} className="flex flex-1 flex-col gap-2 overflow-y-auto p-2">
          {isLoading ? (
            <>
              <IssueCardSkeleton />
              <IssueCardSkeleton />
              <IssueCardSkeleton />
            </>
          ) : issues.length === 0 ? (
            <div className="flex min-h-[60px] items-center justify-center">
              <span className="text-[11px] text-gray-300">No issues</span>
            </div>
          ) : (
            issues.map((issue) => <IssueCard key={issue.id} issue={issue} />)
          )}
        </div>
      </SortableContext>
    </div>
  );
}
