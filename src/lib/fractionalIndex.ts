// Pure functions — no React, no Redux

export function midpoint(before: number | null, after: number | null): number {
  if (before === null && after === null) return 1.0;
  if (before === null) return (after as number) / 2;
  if (after === null) return before + 1;
  return (before + after) / 2;
}

export function needsRebalance(positions: number[]): boolean {
  const sorted = [...positions].sort((a, b) => a - b);
  for (let i = 1; i < sorted.length; i++) {
    if (sorted[i] - sorted[i - 1] < 1e-9) return true;
  }
  return false;
}

export function rebalance(count: number): number[] {
  return Array.from({ length: count }, (_, i) => i + 1);
}

export function computeNewPosition(
  _items: { id: string; position: number }[],
  activeId: string,
  overId: string | null,
  targetColItems: { id: string; position: number }[],
): number {
  const sorted = targetColItems
    .filter((i) => i.id !== activeId)
    .sort((a, b) => a.position - b.position);

  if (!overId || sorted.length === 0) {
    return sorted.length === 0 ? 1 : sorted[sorted.length - 1].position + 1;
  }

  const overIndex = sorted.findIndex((i) => i.id === overId);

  if (overIndex === -1) return sorted[sorted.length - 1].position + 1;

  const before = overIndex > 0 ? sorted[overIndex - 1].position : null;
  const after = sorted[overIndex].position;

  return midpoint(before, after);
}
