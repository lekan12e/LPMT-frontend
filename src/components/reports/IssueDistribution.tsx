'use client';

import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const TYPE_COLORS: Record<string, string> = {
  epic: '#B45309', story: '#7C3AED', task: '#1D4ED8', bug: '#B91C1C', subtask: '#4B5563',
};
const PRIORITY_COLORS: Record<string, string> = {
  critical: '#E24B4A', high: '#A32D2D', medium: '#BA7517', low: '#3B6D11',
};

interface DistributionData {
  byType: { type: string; count: number }[];
  byPriority: { priority: string; count: number }[];
}

export function IssueDistribution({ data }: { data?: DistributionData }) {
  if (!data) {
    return <div className="flex h-60 items-center justify-center"><p className="text-[12px] text-gray-400">No distribution data</p></div>;
  }

  const typeData = data.byType.map((d) => ({ name: d.type, value: d.count }));
  const prioData = data.byPriority.map((d) => ({ name: d.priority, value: d.count }));

  return (
    <div className="flex gap-4">
      <div className="flex-1">
        <p className="mb-2 text-center text-[11px] font-medium text-gray-400">By Type</p>
        <ResponsiveContainer width="100%" height={180}>
          <PieChart>
            <Pie data={typeData} dataKey="value" cx="50%" cy="50%" outerRadius={60}>
              {typeData.map((entry) => (
                <Cell key={entry.name} fill={TYPE_COLORS[entry.name] ?? '#9CA3AF'} />
              ))}
            </Pie>
            <Tooltip wrapperStyle={{ fontSize: '11px' }} />
            <Legend wrapperStyle={{ fontSize: '10px' }} />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <div className="flex-1">
        <p className="mb-2 text-center text-[11px] font-medium text-gray-400">By Priority</p>
        <ResponsiveContainer width="100%" height={180}>
          <PieChart>
            <Pie data={prioData} dataKey="value" cx="50%" cy="50%" outerRadius={60}>
              {prioData.map((entry) => (
                <Cell key={entry.name} fill={PRIORITY_COLORS[entry.name] ?? '#9CA3AF'} />
              ))}
            </Pie>
            <Tooltip wrapperStyle={{ fontSize: '11px' }} />
            <Legend wrapperStyle={{ fontSize: '10px' }} />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
