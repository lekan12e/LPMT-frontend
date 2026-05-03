'use client';

import { useCallback, useEffect, useMemo, useRef } from 'react';
import type { DragEndEvent } from '@dnd-kit/core';
import toast from 'react-hot-toast';
import { useAppDispatch, useAppSelector } from '@/lib/hooks';
import {
  setBoardIssues,
  moveIssueOptimistic,
  rollbackIssue,
  setIsDragging,
  selectBoardIssues,
} from '@/features/issues/issuesSlice';
import { useGetActiveSprintQuery } from '@/features/sprints/sprintsApi';
import { useGetSprintIssuesQuery, useMoveIssueMutation } from '@/features/issues/issuesApi';
import { useFractionalIndex } from './useFractionalIndex';
import type { Issue, IssueStatus } from '@/types/issue';
import type { Sprint } from '@/types/sprint';

const BOARD_STATUSES: IssueStatus[] = ['todo', 'in_progress', 'in_review', 'done'];

export function useBoard(projectId: string): {
  sprint: Sprint | null;
  issuesByStatus: Record<IssueStatus, Issue[]>;
  isLoading: boolean;
  isError: boolean;
  handleDragEnd: (event: DragEndEvent) => void;
  totalCount: number;
  doneCount: number;
  progressPct: number;
} {
  const dispatch = useAppDispatch();
  const boardIssues = useAppSelector(selectBoardIssues);
  const boardIssuesRef = useRef(boardIssues);
  useEffect(() => {
    boardIssuesRef.current = boardIssues;
  });

  const { data: activeSprint = null, isLoading: sprintLoading } =
    useGetActiveSprintQuery(projectId, { skip: !projectId });

  const sprintId = activeSprint?.id;

  const {
    data: sprintIssues,
    isLoading: issuesLoading,
    isError,
  } = useGetSprintIssuesQuery(sprintId!, { skip: !sprintId });

  // Sync RTK Query data into local Redux slice
  useEffect(() => {
    if (sprintIssues) {
      dispatch(setBoardIssues(sprintIssues));
    }
  }, [sprintIssues, dispatch]);

  const [moveIssue] = useMoveIssueMutation();
  const { getNewPosition, checkAndRebalance } = useFractionalIndex(projectId);

  const issuesByStatus = useMemo(() => {
    const map: Record<IssueStatus, Issue[]> = {
      backlog: [],
      todo: [],
      in_progress: [],
      in_review: [],
      done: [],
      cancelled: [],
    };
    boardIssues.forEach((issue) => {
      map[issue.status]?.push(issue);
    });
    BOARD_STATUSES.forEach((s) => map[s].sort((a, b) => a.position - b.position));
    return map;
  }, [boardIssues]);

  const handleDragEnd = useCallback(
    (event: DragEndEvent) => {
      const { active, over } = event;
      dispatch(setIsDragging(false));

      if (!over) return;

      const activeId = active.id as string;
      const overId = over.id as string;

      // over.data.current.colId is set on both cards (useSortable) and columns (useDroppable)
      const overData = over.data.current as { colId?: IssueStatus } | undefined;
      const targetStatus = overData?.colId ?? (overId as IssueStatus);

      if (!BOARD_STATUSES.includes(targetStatus)) return;

      const current = boardIssuesRef.current;
      const activeIssue = current.find((i) => i.id === activeId);
      if (!activeIssue) return;

      const targetColItems = current
        .filter((i) => i.status === targetStatus)
        .sort((a, b) => a.position - b.position);

      const overIsCard = current.some((i) => i.id === overId);
      const newPosition = getNewPosition(
        activeId,
        overIsCard ? overId : null,
        targetColItems,
      );

      const snapshot: Issue = { ...activeIssue };

      dispatch(moveIssueOptimistic({ issueId: activeId, newStatus: targetStatus, newPosition }));

      // Compute expected post-update column items for rebalance check
      const expectedColItems = [
        ...current.filter((i) => i.status === targetStatus && i.id !== activeId),
        { id: activeId, position: newPosition },
      ];

      moveIssue({ id: activeId, status: targetStatus, position: newPosition })
        .unwrap()
        .then(() => checkAndRebalance(expectedColItems))
        .catch(() => {
          dispatch(rollbackIssue(snapshot));
          toast.error('Failed to move issue — changes reverted');
        });
    },
    [dispatch, getNewPosition, moveIssue, checkAndRebalance],
  );

  const totalCount = boardIssues.length;
  const doneCount = boardIssues.filter((i) => i.status === 'done').length;
  const progressPct = totalCount > 0 ? Math.round((doneCount / totalCount) * 100) : 0;

  return {
    sprint: activeSprint,
    issuesByStatus,
    isLoading: sprintLoading || issuesLoading,
    isError,
    handleDragEnd,
    totalCount,
    doneCount,
    progressPct,
  };
}
