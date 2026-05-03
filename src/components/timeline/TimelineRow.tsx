'use client';

import { differenceInDays } from 'date-fns';
import { COL_WIDTH, type ZoomLevel } from './TimelineRuler';

interface TimelineRowProps {
  label: string;
  startDate: Date;
  endDate: Date;
  color: string;
  type: 'sprint' | 'issue';
  timelineStart: Date;
  zoom: ZoomLevel;
  indent?: boolean;
}

export function TimelineRow({
  label,
  startDate,
  endDate,
  color,
  type,
  timelineStart,
  zoom,
  indent = false,
}: TimelineRowProps) {
  const colW = COL_WIDTH[zoom];
  const leftDays = differenceInDays(startDate, timelineStart);
  const widthDays = differenceInDays(endDate, startDate) + 1;
  const left = Math.max(0, leftDays * colW);
  const width = Math.max(colW, widthDays * colW);

  return (
    <div
      className="relative flex items-center"
      style={{ height: type === 'sprint' ? '36px' : '28px', paddingLeft: indent ? '24px' : '0' }}
    >
      <div
        className="absolute flex items-center overflow-hidden rounded-sm"
        style={{
          left,
          width,
          height: type === 'sprint' ? '24px' : '18px',
          backgroundColor: type === 'sprint' ? color : `${color}40`,
          border: type === 'issue' ? `1px solid ${color}` : 'none',
        }}
        title={`${label}: ${startDate.toLocaleDateString()} – ${endDate.toLocaleDateString()}`}
      >
        <span
          className="truncate px-2"
          style={{
            fontSize: type === 'sprint' ? '11px' : '10px',
            fontWeight: type === 'sprint' ? 600 : 400,
            color: type === 'sprint' ? '#fff' : color,
          }}
        >
          {label}
        </span>
      </div>
    </div>
  );
}
