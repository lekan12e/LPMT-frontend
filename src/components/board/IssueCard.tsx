'use client';

import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Bug, Zap, Plus, Star, CornerDownRight } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@/lib/hooks';
import { setSelectedIssue, selectSelectedIssueId, selectIsDragging } from '@/features/issues/issuesSlice';
import { PriorityIcon } from '@/components/issues/PriorityIcon';
import { LabelTag } from '@/components/ui/LabelTag';
import type { Issue, IssueType } from '@/types/issue';

const TYPE_CONFIG: Record<IssueType, { Icon: React.ElementType; bg: string; color: string }> = {
  task:    { Icon: Plus,             bg: '#DBEAFE', color: '#1D4ED8' },
  story:   { Icon: Star,             bg: '#EDE9FE', color: '#7C3AED' },
  bug:     { Icon: Bug,              bg: '#FEE2E2', color: '#B91C1C' },
  epic:    { Icon: Zap,              bg: '#FEF3C7', color: '#B45309' },
  subtask: { Icon: CornerDownRight,  bg: '#F3F4F6', color: '#4B5563' },
};

function getInitials(name: string) {
  return name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2);
}

export function IssueCard({
  issue,
  isDragOverlay = false,
}: {
  issue: Issue;
  isDragOverlay?: boolean;
}) {
  const dispatch = useAppDispatch();
  const selectedId = useAppSelector(selectSelectedIssueId);
  const globalDragging = useAppSelector(selectIsDragging);

  const {
    setNodeRef,
    attributes,
    listeners,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: issue.id,
    data: { issue, colId: issue.status },
  });

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition: isDragging ? undefined : transition,
  };

  const typeConf = TYPE_CONFIG[issue.type] ?? TYPE_CONFIG.task;
  const TypeIcon = typeConf.Icon;
  const isSelected = selectedId === issue.id;
  const isDone = issue.status === 'done';

  const handleClick = () => {
    if (!globalDragging && !isDragging) {
      dispatch(setSelectedIssue(issue.id));
    }
  };

  return (
    <div
      ref={setNodeRef}
      style={{
        ...style,
        borderWidth: '0.5px',
        borderColor: isSelected && !isDragging ? '#534AB7' : '#e5e7eb',
      }}
      {...attributes}
      {...listeners}
      onClick={handleClick}
      className={[
        'flex w-full cursor-pointer select-none flex-col gap-1.5 rounded-[var(--radius-component)] bg-white p-2.5 text-left',
        'border transition-all',
        isDragging && !isDragOverlay ? 'opacity-40 scale-[0.97]' : '',
        isDragOverlay ? 'scale-[1.02] opacity-100 shadow-lg' : '',
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {/* Top row: issue key + type icon */}
      <div className="flex items-center justify-between">
        <span className="font-mono text-[9px] text-gray-400">#{issue.id.slice(0, 8)}</span>
        <span
          className="flex h-3.5 w-3.5 items-center justify-center rounded-sm"
          style={{ backgroundColor: typeConf.bg }}
        >
          <TypeIcon size={9} color={typeConf.color} />
        </span>
      </div>

      {/* Title */}
      <p
        className={[
          'text-[11px] font-normal leading-tight',
          isDone ? 'line-through text-gray-400' : 'text-gray-800',
        ].join(' ')}
      >
        {issue.title}
      </p>

      {/* Meta row */}
      <div className="flex items-center gap-1.5">
        <PriorityIcon priority={issue.priority} size={13} />
        {issue.labels.slice(0, 2).map(({ label }) => (
          <LabelTag key={label.id} label={label} />
        ))}
        {issue.assignee && (
          <div className="ml-auto flex h-4 w-4 items-center justify-center rounded-full bg-brand text-[8px] font-semibold text-white">
            {getInitials(issue.assignee.name)}
          </div>
        )}
      </div>
    </div>
  );
}
