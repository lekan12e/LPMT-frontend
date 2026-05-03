'use client';

interface VelocityPoint {
  sprintName: string;
  completed: number;
}

interface VelocityChartProps {
  data: VelocityPoint[];
  currentSprintName?: string;
}

export function VelocityChart({ data, currentSprintName }: VelocityChartProps) {
  if (!data.length) {
    return <p className="text-[11px] text-gray-400">No velocity data yet.</p>;
  }

  const max = Math.max(...data.map((d) => d.completed), 1);

  return (
    <div className="flex flex-col gap-1">
      <div className="flex h-[60px] items-end gap-1">
        {data.map((point) => {
          const isCurrent = point.sprintName === currentSprintName;
          const height = Math.max(((point.completed / max) * 100), 4);
          return (
            <div
              key={point.sprintName}
              className="flex flex-1 flex-col items-center"
              title={`${point.sprintName}: ${point.completed} pts`}
            >
              <div
                className="w-full rounded-t-sm"
                style={{
                  height: `${height}%`,
                  backgroundColor: isCurrent ? '#1D9E75' : '#A7F3D0',
                  transition: 'height 0.4s',
                }}
              />
            </div>
          );
        })}
      </div>
      <div className="flex gap-1">
        {data.map((point) => {
          const isCurrent = point.sprintName === currentSprintName;
          return (
            <span
              key={point.sprintName}
              className="flex-1 truncate text-center text-[9px]"
              style={{ color: isCurrent ? '#1D9E75' : '#9CA3AF', fontWeight: isCurrent ? 500 : 400 }}
            >
              {point.sprintName}
            </span>
          );
        })}
      </div>
    </div>
  );
}
