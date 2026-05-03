'use client';

import type { IssueStatus } from '@/types/issue';

const STATUS_STYLES: Record<IssueStatus, { bg: string; text: string; label: string }> = {
  backlog:     { bg: '#F3F4F6', text: '#6B7280', label: 'Backlog' },
  todo:        { bg: '#F1EFE8', text: '#5F5E5A', label: 'To do' },
  in_progress: { bg: '#E6F1FB', text: '#185FA5', label: 'In progress' },
  in_review:   { bg: '#FAEEDA', text: '#633806', label: 'In review' },
  done:        { bg: '#E1F5EE', text: '#085041', label: 'Done' },
  cancelled:   { bg: '#F3F4F6', text: '#6B7280', label: 'Cancelled' },
};

export function StatusBadge({ status }: { status: IssueStatus }) {
  const { bg, text, label } = STATUS_STYLES[status] ?? STATUS_STYLES.todo;
  return (
    <span
      className="inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium"
      style={{ backgroundColor: bg, color: text }}
    >
      {label}
    </span>
  );
}
