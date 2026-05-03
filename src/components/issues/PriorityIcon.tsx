'use client';

import { ChevronsUp, ChevronUp, Minus, ChevronDown } from 'lucide-react';
import type { IssuePriority } from '@/types/issue';

const CONFIG: Record<IssuePriority, { Icon: React.ElementType; color: string }> = {
  critical: { Icon: ChevronsUp, color: '#E24B4A' },
  high:     { Icon: ChevronUp,  color: '#A32D2D' },
  medium:   { Icon: Minus,      color: '#BA7517' },
  low:      { Icon: ChevronDown,color: '#3B6D11' },
};

export function PriorityIcon({ priority, size = 13 }: { priority: IssuePriority; size?: number }) {
  const { Icon, color } = CONFIG[priority] ?? CONFIG.medium;
  return (
    <span
      className="inline-flex items-center justify-center rounded-sm"
      style={{ width: size, height: size, backgroundColor: `${color}20` }}
    >
      <Icon size={size - 3} color={color} strokeWidth={2.5} />
    </span>
  );
}
