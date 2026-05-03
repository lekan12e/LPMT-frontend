'use client';

import { eachDayOfInterval, format, differenceInDays } from 'date-fns';

export type ZoomLevel = 'week' | 'month' | 'quarter';

export const COL_WIDTH: Record<ZoomLevel, number> = {
  week: 40,
  month: 20,
  quarter: 8,
};

interface TimelineRulerProps {
  startDate: Date;
  endDate: Date;
  zoom: ZoomLevel;
  todayOffset: number;
}

export function TimelineRuler({ startDate, endDate, zoom, todayOffset }: TimelineRulerProps) {
  const days = eachDayOfInterval({ start: startDate, end: endDate });
  const colW = COL_WIDTH[zoom];

  const labels =
    zoom === 'week'
      ? days.map((d) => ({ left: days.indexOf(d) * colW, text: format(d, 'EEE d') }))
      : zoom === 'month'
      ? days.filter((_, i) => i % 7 === 0).map((d) => ({
          left: days.indexOf(d) * colW,
          text: `Wk ${format(d, 'w')}`,
        }))
      : days.filter((d) => d.getDate() === 1).map((d) => ({
          left: days.indexOf(d) * colW,
          text: format(d, 'MMM'),
        }));

  const totalWidth = days.length * colW;

  return (
    <div
      className="sticky top-0 z-10 flex-shrink-0 border-b border-gray-200 bg-white"
      style={{ width: totalWidth, height: '32px', position: 'relative' }}
    >
      {labels.map((l, i) => (
        <span
          key={i}
          className="absolute top-0 flex items-center px-1 text-[10px] text-gray-400"
          style={{ left: l.left, height: '32px', borderLeft: '0.5px solid #e5e7eb' }}
        >
          {l.text}
        </span>
      ))}
      {/* Today marker */}
      <div
        className="absolute top-0 z-20 h-full w-px bg-red-400"
        style={{ left: todayOffset }}
        title="Today"
      />
    </div>
  );
}

export function getDaysOffset(start: Date, date: Date): number {
  return differenceInDays(date, start);
}
