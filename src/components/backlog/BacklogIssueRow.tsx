'use client';

import { useDraggable } from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical, Plus } from 'lucide-react';
import { PriorityIcon } from '@/components/issues/PriorityIcon';
import type { Issue } from '@/types/issue';

const TYPE_COLORS: Record<string, string> = {
  task: '#1D4ED8', story: '#7C3AED', bug: '#B91C1C', epic: '#B45309', subtask: '#4B5563',
};

function getInitials(name: string) {
  return name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2);
}

interface BacklogIssueRowProps {
  issue: Issue;
  onAddToSprint?: (issue: Issue) => void;
}

export function BacklogIssueRow({ issue, onAddToSprint }: BacklogIssueRowProps) {
  const { setNodeRef, attributes, listeners, transform, isDragging } = useDraggable({
    id: issue.id,
    data: { issue },
  });

  const style: React.CSSProperties = {
    transform: CSS.Translate.toString(transform),
    opacity: isDragging ? 0.4 : 1,
    height: '52px',
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="group flex items-center gap-2 border-b border-gray-100 px-4 hover:bg-gray-50"
    >
      {/* Drag handle */}
      <span
        {...attributes}
        {...listeners}
        className="cursor-grab text-gray-300 hover:text-gray-500 active:cursor-grabbing"
      >
        <GripVertical size={14} />
      </span>

      {/* Type color dot */}
      <span
        className="h-2 w-2 shrink-0 rounded-sm"
        style={{ backgroundColor: TYPE_COLORS[issue.type] ?? '#6B7280' }}
      />

      <PriorityIcon priority={issue.priority} size={13} />

      <span className="w-16 shrink-0 font-mono text-[10px] text-gray-400">
        #{issue.id.slice(0, 8)}
      </span>

      <span className="flex-1 truncate text-[12px] text-gray-700">{issue.title}</span>

      {issue.storyPoints !== undefined && (
        <span className="shrink-0 rounded-full bg-gray-100 px-1.5 py-0.5 text-[10px] text-gray-500">
          {issue.storyPoints}
        </span>
      )}

      {issue.assignee && (
        <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand text-[8px] font-semibold text-white">
          {getInitials(issue.assignee.name)}
        </div>
      )}

      {onAddToSprint && (
        <button
          onClick={() => onAddToSprint(issue)}
          className="hidden shrink-0 items-center gap-1 rounded-[var(--radius-component)] border border-gray-200 px-1.5 py-0.5 text-[10px] text-gray-500 hover:border-brand hover:text-brand group-hover:flex"
        >
          <Plus size={10} /> Sprint
        </button>
      )}
    </div>
  );
}
