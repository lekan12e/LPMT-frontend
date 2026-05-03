'use client';

import { useState, useMemo, useRef } from 'react';
import { addDays, parseISO, subDays, addMonths, startOfMonth } from 'date-fns';
import { useGetSprintsQuery } from '@/features/sprints/sprintsApi';
import { useGetSprintIssuesQuery } from '@/features/issues/issuesApi';
import { TimelineRuler, COL_WIDTH, getDaysOffset, type ZoomLevel } from './TimelineRuler';
import { TimelineRow } from './TimelineRow';
import type { Sprint } from '@/types/sprint';
import type { Issue } from '@/types/issue';

const SPRINT_COLORS = ['#534AB7', '#378ADD', '#1D9E75', '#BA7517', '#E24B4A'];

function SprintRow({ sprint, timelineStart, zoom, index }: { sprint: Sprint; timelineStart: Date; zoom: ZoomLevel; index: number }) {
  const { data: issues = [] } = useGetSprintIssuesQuery(sprint.id, { skip: sprint.status === 'completed' });
  const color = SPRINT_COLORS[index % SPRINT_COLORS.length];

  if (!sprint.startDate || !sprint.endDate) return null;
  const start = parseISO(sprint.startDate);
  const end = parseISO(sprint.endDate);

  return (
    <>
      <div className="flex" style={{ borderBottom: '0.5px solid #f0f0f0' }}>
        <div className="flex w-40 shrink-0 items-center border-r border-gray-100 px-3">
          <span className="truncate text-[11px] font-semibold text-gray-700">{sprint.name}</span>
        </div>
        <div className="flex-1" style={{ minWidth: 0 }}>
          <TimelineRow
            label={sprint.name}
            startDate={start}
            endDate={end}
            color={color}
            type="sprint"
            timelineStart={timelineStart}
            zoom={zoom}
          />
        </div>
      </div>
      {issues.map((issue: Issue) => (
        <div key={issue.id} className="flex" style={{ borderBottom: '0.5px solid #f8f8f8' }}>
          <div className="flex w-40 shrink-0 items-center border-r border-gray-100 px-3 pl-6">
            <span className="truncate text-[10px] text-gray-500">{issue.title}</span>
          </div>
          <div className="flex-1" style={{ minWidth: 0 }}>
            {issue.dueDate ? (
              <TimelineRow
                label={issue.title}
                startDate={start}
                endDate={parseISO(issue.dueDate)}
                color={color}
                type="issue"
                timelineStart={timelineStart}
                zoom={zoom}
                indent
              />
            ) : (
              <div className="flex h-7 items-center px-2">
                <span className="text-[9px] text-gray-300">No due date</span>
              </div>
            )}
          </div>
        </div>
      ))}
    </>
  );
}

export function TimelineView({ projectId }: { projectId: string }) {
  const { data: sprints = [], isLoading } = useGetSprintsQuery(projectId);
  const [zoom, setZoom] = useState<ZoomLevel>('month');
  const scrollRef = useRef<HTMLDivElement>(null);

  const timelineStart = useMemo(() => {
    const dates = sprints.filter((s) => s.startDate).map((s) => parseISO(s.startDate!));
    return dates.length ? subDays(new Date(Math.min(...dates.map((d) => d.getTime()))), 7) : startOfMonth(new Date());
  }, [sprints]);

  const timelineEnd = useMemo(() => {
    const dates = sprints.filter((s) => s.endDate).map((s) => parseISO(s.endDate!));
    return dates.length ? addDays(new Date(Math.max(...dates.map((d) => d.getTime()))), 14) : addMonths(new Date(), 3);
  }, [sprints]);

  const todayOffset = getDaysOffset(timelineStart, new Date()) * COL_WIDTH[zoom];

  return (
    <div className="flex h-full flex-col overflow-hidden">
      {/* Toolbar */}
      <div className="flex items-center gap-2 border-b border-gray-100 px-4 py-2">
        <h1 className="text-[13px] font-semibold text-gray-800">Timeline</h1>
        <div className="ml-auto flex rounded-[var(--radius-component)] bg-gray-100 p-0.5">
          {(['week', 'month', 'quarter'] as ZoomLevel[]).map((z) => (
            <button
              key={z}
              onClick={() => setZoom(z)}
              className={`rounded-[var(--radius-component)] px-2.5 py-1 text-[11px] font-medium transition-colors ${
                zoom === z ? 'bg-white text-gray-700 shadow-sm' : 'text-gray-400'
              }`}
            >
              {z.charAt(0).toUpperCase() + z.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <div className="flex flex-1 items-center justify-center">
          <span className="text-[12px] text-gray-400">Loading timeline…</span>
        </div>
      ) : (
        <div className="flex flex-1 overflow-hidden">
          {/* Fixed label column */}
          <div className="w-40 shrink-0" />
          {/* Scrollable area */}
          <div ref={scrollRef} className="flex-1 overflow-x-auto overflow-y-hidden">
            <div style={{ minWidth: 'max-content' }}>
              <TimelineRuler
                startDate={timelineStart}
                endDate={timelineEnd}
                zoom={zoom}
                todayOffset={todayOffset}
              />
              <div className="overflow-y-auto" style={{ maxHeight: 'calc(100vh - 140px)' }}>
                {sprints.map((sprint, i) => (
                  <SprintRow
                    key={sprint.id}
                    sprint={sprint}
                    timelineStart={timelineStart}
                    zoom={zoom}
                    index={i}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
