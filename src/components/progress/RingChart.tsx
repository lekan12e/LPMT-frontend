'use client';

interface RingChartProps {
  percentage: number;
  color: string;
  label: string;
  size?: number;
  strokeWidth?: number;
}

export function RingChart({
  percentage,
  color,
  label,
  size = 40,
  strokeWidth = 3.5,
}: RingChartProps) {
  const r = size / 2 - strokeWidth;
  const cx = size / 2;
  const cy = size / 2;
  const circumference = 2 * Math.PI * r;
  const filled = ((percentage / 100) * circumference).toFixed(1);
  const dashoffset = (circumference / 4).toFixed(1);

  return (
    <div className="flex flex-col items-center gap-1">
      <svg width={size} height={size} style={{ overflow: 'visible' }}>
        {/* Track */}
        <circle
          cx={cx}
          cy={cy}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          opacity={0.15}
        />
        {/* Fill */}
        <circle
          cx={cx}
          cy={cy}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeDasharray={`${filled} ${circumference.toFixed(1)}`}
          strokeDashoffset={`-${dashoffset}`}
          strokeLinecap="round"
          style={{ transition: 'stroke-dasharray 0.4s ease' }}
        />
        {/* Center text */}
        <text
          x={cx}
          y={cy + 3}
          textAnchor="middle"
          fontSize={9}
          fontWeight={500}
          fill={color}
        >
          {percentage}%
        </text>
      </svg>
      <span
        className="max-w-[60px] text-center text-[10px] text-gray-400"
        title={label}
      >
        {label}
      </span>
    </div>
  );
}
