'use client';

import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer,
} from 'recharts';

interface VelocityPoint { sprintName: string; committed: number; completed: number; }

export function VelocityChart({ data = [] }: { data?: VelocityPoint[] }) {
  if (!data.length) {
    return <div className="flex h-60 items-center justify-center"><p className="text-[12px] text-gray-400">No velocity data yet</p></div>;
  }

  return (
    <ResponsiveContainer width="100%" height={240}>
      <BarChart data={data} margin={{ top: 4, right: 16, bottom: 4, left: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
        <XAxis dataKey="sprintName" tick={{ fontSize: 10 }} tickLine={false} />
        <YAxis tick={{ fontSize: 10 }} tickLine={false} axisLine={false} />
        <Tooltip wrapperStyle={{ fontSize: '12px' }} />
        <Legend wrapperStyle={{ fontSize: '11px' }} />
        <Bar dataKey="committed" fill="#EEEDFE" name="Committed" radius={[3, 3, 0, 0]} />
        <Bar dataKey="completed" fill="#534AB7" name="Completed" radius={[3, 3, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}
