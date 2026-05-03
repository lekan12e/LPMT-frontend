'use client';

import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer,
} from 'recharts';

interface BurndownPoint { date: string; ideal: number; actual: number; }

const CustomTooltip = ({ active, payload, label }: { active?: boolean; payload?: { name: string; value: number; color: string }[]; label?: string }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-[var(--radius-component)] border border-gray-100 bg-white px-3 py-2 shadow-lg text-[12px]">
      <p className="mb-1 font-medium text-gray-600">{label}</p>
      {payload.map((p) => (
        <p key={p.name} style={{ color: p.color }}>{p.name}: {p.value} pts</p>
      ))}
    </div>
  );
};

export function BurndownChart({ data = [] }: { data?: BurndownPoint[] }) {
  if (!data.length) {
    return <div className="flex h-60 items-center justify-center"><p className="text-[12px] text-gray-400">No burndown data for this sprint</p></div>;
  }

  return (
    <ResponsiveContainer width="100%" height={240}>
      <LineChart data={data} margin={{ top: 4, right: 16, bottom: 4, left: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
        <XAxis dataKey="date" tick={{ fontSize: 10 }} tickLine={false} />
        <YAxis tick={{ fontSize: 10 }} tickLine={false} axisLine={false} />
        <Tooltip content={<CustomTooltip />} />
        <Legend wrapperStyle={{ fontSize: '11px' }} />
        <Line type="monotone" dataKey="ideal" stroke="#d1d5db" strokeDasharray="5 5" strokeWidth={1.5} dot={false} name="Ideal" />
        <Line type="monotone" dataKey="actual" stroke="#534AB7" strokeWidth={2} dot={false} name="Actual" />
      </LineChart>
    </ResponsiveContainer>
  );
}
