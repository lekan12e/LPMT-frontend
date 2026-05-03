'use client';

import { useState, useRef, useMemo } from 'react';
import { useVirtualizer } from '@tanstack/react-virtual';
import {
  DndContext,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import { Search } from 'lucide-react';
import toast from 'react-hot-toast';
import { useGetBacklogIssuesQuery, useAssignToSprintMutation } from '@/features/issues/issuesApi';
import { BacklogIssueRow } from './BacklogIssueRow';
import { BacklogGroupHeader } from './BacklogGroupHeader';
import { SprintPanel } from './SprintPanel';
import type { Issue, IssuePriority } from '@/types/issue';

type GroupBy = 'none' | 'priority' | 'type';

const PRIORITY_ORDER: IssuePriority[] = ['critical', 'high', 'medium', 'low'];
const PRIORITY_COLORS: Record<string, string> = {
  critical: '#E24B4A', high: '#A32D2D', medium: '#BA7517', low: '#3B6D11',
};

function groupIssues(issues: Issue[], by: GroupBy): { key: string; label: string; color?: string; items: Issue[] }[] {
  if (by === 'priority') {
    return PRIORITY_ORDER.map((p) => ({
      key: p,
      label: p.charAt(0).toUpperCase() + p.slice(1),
      color: PRIORITY_COLORS[p],
      items: issues.filter((i) => i.priority === p),
    })).filter((g) => g.items.length > 0);
  }
  if (by === 'type') {
    const types = [...new Set(issues.map((i) => i.type))];
    return types.map((t) => ({
      key: t,
      label: t.charAt(0).toUpperCase() + t.slice(1),
      items: issues.filter((i) => i.type === t),
    }));
  }
  return [{ key: 'all', label: 'All issues', items: issues }];
}

export function BacklogList({ projectId }: { projectId: string }) {
  const { data: issues = [], isLoading } = useGetBacklogIssuesQuery(projectId);
  const [assignToSprint] = useAssignToSprintMutation();
  const [search, setSearch] = useState('');
  const [groupBy, setGroupBy] = useState<GroupBy>('none');
  const parentRef = useRef<HTMLDivElement>(null);

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }));

  const filtered = useMemo(
    () => issues.filter((i) => i.title.toLowerCase().includes(search.toLowerCase())),
    [issues, search],
  );

  const groups = useMemo(() => groupIssues(filtered, groupBy), [filtered, groupBy]);

  // Flatten groups into virtual rows
  const flatRows = useMemo(() => {
    return groups.flatMap((g) => [
      { type: 'header' as const, group: g },
      ...g.items.map((issue) => ({ type: 'issue' as const, issue })),
    ]);
  }, [groups]);

  const virtualizer = useVirtualizer({
    count: flatRows.length,
    getScrollElement: () => parentRef.current,
    estimateSize: (i) => (flatRows[i].type === 'header' ? 32 : 52),
    overscan: 5,
  });

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over?.data.current?.sprintId) return;
    const issueId = active.id as string;
    const sprintId = over.data.current.sprintId as string;
    try {
      await assignToSprint({ id: issueId, sprintId }).unwrap();
      toast.success('Added to sprint');
    } catch { toast.error('Failed to assign to sprint'); }
  };

  const handleAddToSprint = (issue: Issue, sprintId: string) => {
    assignToSprint({ id: issue.id, sprintId }).unwrap()
      .then(() => toast.success('Added to sprint'))
      .catch(() => toast.error('Failed to assign'));
  };

  return (
    <DndContext sensors={sensors} onDragEnd={handleDragEnd}>
      <div className="flex h-full overflow-hidden">
        {/* Left: issue list */}
        <div className="flex flex-1 flex-col overflow-hidden">
          {/* Toolbar */}
          <div className="flex items-center gap-3 border-b border-gray-100 px-4 py-2.5">
            <h1 className="text-[13px] font-semibold text-gray-800">
              Backlog
              <span className="ml-2 text-[11px] font-normal text-gray-400">({filtered.length})</span>
            </h1>
            <div className="relative ml-auto">
              <Search size={12} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search backlog…"
                className="w-48 rounded-[var(--radius-component)] border border-gray-200 py-1.5 pl-7 pr-3 text-[12px] outline-none focus:border-brand"
              />
            </div>
            <select
              value={groupBy}
              onChange={(e) => setGroupBy(e.target.value as GroupBy)}
              className="rounded-[var(--radius-component)] border border-gray-200 px-2 py-1.5 text-[12px] outline-none"
            >
              <option value="none">No grouping</option>
              <option value="priority">Priority</option>
              <option value="type">Type</option>
            </select>
          </div>

          {/* Virtual list */}
          {isLoading ? (
            <div className="flex h-24 items-center justify-center">
              <span className="text-[12px] text-gray-400">Loading backlog…</span>
            </div>
          ) : (
            <div ref={parentRef} className="flex-1 overflow-auto">
              <div style={{ height: `${virtualizer.getTotalSize()}px`, position: 'relative' }}>
                {virtualizer.getVirtualItems().map((vi) => {
                  const row = flatRows[vi.index];
                  return (
                    <div
                      key={vi.key}
                      style={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        width: '100%',
                        height: `${vi.size}px`,
                        transform: `translateY(${vi.start}px)`,
                      }}
                    >
                      {row.type === 'header' ? (
                        <BacklogGroupHeader
                          label={row.group.label}
                          count={row.group.items.length}
                          color={row.group.color}
                        />
                      ) : (
                        <BacklogIssueRow
                          issue={row.issue}
                          onAddToSprint={(issue) => handleAddToSprint(issue, '')}
                        />
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Right: sprint panel */}
        <SprintPanel projectId={projectId} />
      </div>
    </DndContext>
  );
}
