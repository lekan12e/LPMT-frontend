'use client';

import { useState } from 'react';
import { ChevronDown, ChevronRight } from 'lucide-react';

interface BacklogGroupHeaderProps {
  label: string;
  count: number;
  color?: string;
  onToggle?: (collapsed: boolean) => void;
}

export function BacklogGroupHeader({ label, count, color, onToggle }: BacklogGroupHeaderProps) {
  const [collapsed, setCollapsed] = useState(false);

  const toggle = () => {
    setCollapsed(!collapsed);
    onToggle?.(!collapsed);
  };

  return (
    <div
      className="sticky top-0 z-10 flex items-center gap-2 bg-gray-50 px-4 py-1.5"
      style={{ borderBottom: '0.5px solid #e5e7eb' }}
    >
      <button onClick={toggle} className="text-gray-400 hover:text-gray-600">
        {collapsed ? <ChevronRight size={13} /> : <ChevronDown size={13} />}
      </button>
      {color && (
        <span className="h-2 w-2 rounded-full shrink-0" style={{ backgroundColor: color }} />
      )}
      <span className="text-[11px] font-medium text-gray-600">{label}</span>
      <span className="ml-1 text-[10px] text-gray-400">{count}</span>
    </div>
  );
}
