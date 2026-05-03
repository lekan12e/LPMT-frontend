'use client';

import { useState } from 'react';
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  TouchSensor,
  closestCorners,
  useSensor,
  useSensors,
  type DragStartEvent,
  type DragEndEvent,
} from '@dnd-kit/core';
import { useAppDispatch } from '@/lib/hooks';
import { setIsDragging } from '@/features/issues/issuesSlice';
import { useBoard } from '@/hooks/useBoard';
import { KanbanColumn } from './KanbanColumn';
import { IssueCard } from './IssueCard';
import type { Issue, IssueStatus } from '@/types/issue';

const BOARD_STATUSES: IssueStatus[] = ['todo', 'in_progress', 'in_review', 'done'];

export function KanbanBoard({ projectId }: { projectId: string }) {
  const dispatch = useAppDispatch();
  const { issuesByStatus, isLoading, handleDragEnd } = useBoard(projectId);
  const [activeIssue, setActiveIssue] = useState<Issue | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 150, tolerance: 5 } }),
  );

  const handleDragStart = (event: DragStartEvent) => {
    const issue = event.active.data.current?.issue as Issue | undefined;
    setActiveIssue(issue ?? null);
    dispatch(setIsDragging(true));
  };

  const handleDragEndLocal = (event: DragEndEvent) => {
    setActiveIssue(null);
    handleDragEnd(event);
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEndLocal}
    >
      <div className="flex flex-1 gap-3 overflow-x-auto p-4">
        {BOARD_STATUSES.map((status) => (
          <KanbanColumn
            key={status}
            status={status}
            issues={issuesByStatus[status] ?? []}
            isLoading={isLoading}
          />
        ))}
      </div>

      <DragOverlay>
        {activeIssue && <IssueCard issue={activeIssue} isDragOverlay />}
      </DragOverlay>
    </DndContext>
  );
}
