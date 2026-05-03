'use client';

import type { IssueLabel } from '@/types/issue';

function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result
    ? { r: parseInt(result[1], 16), g: parseInt(result[2], 16), b: parseInt(result[3], 16) }
    : null;
}

export function LabelTag({ label }: { label: IssueLabel }) {
  const rgb = hexToRgb(label.color);
  const bg = rgb ? `rgba(${rgb.r},${rgb.g},${rgb.b},0.15)` : '#e5e7eb';
  return (
    <span
      className="inline-flex items-center rounded-full px-1.5 py-0.5 text-[10px] font-medium"
      style={{ backgroundColor: bg, color: label.color }}
    >
      {label.name}
    </span>
  );
}
