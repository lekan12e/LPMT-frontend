'use client';

import { computeNewPosition, needsRebalance, rebalance } from '@/lib/fractionalIndex';
import { useReorderIssuesMutation } from '@/features/issues/issuesApi';

export function useFractionalIndex(projectId: string) {
  const [reorderIssues] = useReorderIssuesMutation();

  const getNewPosition = (
    activeId: string,
    overId: string | null,
    targetColItems: { id: string; position: number }[],
  ): number => {
    return computeNewPosition([], activeId, overId, targetColItems);
  };

  const checkAndRebalance = async (colItems: { id: string; position: number }[]) => {
    const positions = colItems.map((i) => i.position);
    if (needsRebalance(positions)) {
      const newPositions = rebalance(colItems.length);
      const sorted = [...colItems].sort((a, b) => a.position - b.position);
      await reorderIssues({
        projectId,
        positions: sorted.map((item, i) => ({ id: item.id, position: newPositions[i] })),
      });
    }
  };

  return { getNewPosition, checkAndRebalance };
}
