'use client';

import type { IssuePriority } from '@/types/issue';

const PRIORITY_STYLES: Record<IssuePriority, { bg: string; text: string; label: string }> = {
  critical: { bg: '#FCEBEB', text: '#791F1F', label: 'Critical' },
  high:     { bg: '#FCEBEB', text: '#A32D2D', label: 'High' },
  medium:   { bg: '#FAEEDA', text: '#633806', label: 'Medium' },
  low:      { bg: '#EAF3DE', text: '#27500A', label: 'Low' },
};

export function PriorityBadge({ priority }: { priority: IssuePriority }) {
  const { bg, text, label } = PRIORITY_STYLES[priority] ?? PRIORITY_STYLES.medium;
  return (
    <span
      className="inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium"
      style={{ backgroundColor: bg, color: text }}
    >
      {label}
    </span>
  );
}
