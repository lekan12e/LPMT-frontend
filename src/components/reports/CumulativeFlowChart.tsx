'use client';

import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from 'recharts';

interface CFDPoint {
  date: string;
  todo: number;
  in_progress: number;
  in_review: number;
  done: number;
}

const AREA_CONFIG = [
  { key: 'todo',        color: '#888780', label: 'To do' },
  { key: 'in_progress', color: '#378ADD', label: 'In progress' },
  { key: 'in_review',   color: '#BA7517', label: 'In review' },
  { key: 'done',        color: '#1D9E75', label: 'Done' },
] as const;

export function CumulativeFlowChart({ data = [] }: { data?: CFDPoint[] }) {
  if (!data.length) {
    return <div className="flex h-60 items-center justify-center"><p className="text-[12px] text-gray-400">No flow data for this sprint</p></div>;
  }

  return (
    <ResponsiveContainer width="100%" height={240}>
      <AreaChart data={data} margin={{ top: 4, right: 16, bottom: 4, left: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
        <XAxis dataKey="date" tick={{ fontSize: 10 }} tickLine={false} />
        <YAxis tick={{ fontSize: 10 }} tickLine={false} axisLine={false} />
        <Tooltip wrapperStyle={{ fontSize: '11px' }} />
        <Legend wrapperStyle={{ fontSize: '11px' }} />
        {AREA_CONFIG.map(({ key, color, label }) => (
          <Area
            key={key}
            type="monotone"
            dataKey={key}
            stackId="1"
            stroke={color}
            fill={`${color}60`}
            name={label}
          />
        ))}
      </AreaChart>
    </ResponsiveContainer>
  );
}
