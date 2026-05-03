'use client';

import { useState } from 'react';
import { useDroppable } from '@dnd-kit/core';
import { Plus, Play, CheckCircle } from 'lucide-react';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import { useGetSprintsQuery, useStartSprintMutation, useCompleteSprintMutation, useCreateSprintMutation } from '@/features/sprints/sprintsApi';
import { useProjectRole } from '@/hooks/useProjectRole';
import { can } from '@/lib/permissions';
import type { Sprint } from '@/types/sprint';
import type { Issue } from '@/types/issue';

interface SprintCardProps {
  sprint: Sprint;
  canManage: boolean;
  onDrop?: (issueId: string, sprintId: string) => void;
}

function SprintCard({ sprint, canManage }: SprintCardProps) {
  const { setNodeRef, isOver } = useDroppable({ id: sprint.id, data: { sprintId: sprint.id } });
  const [startSprint] = useStartSprintMutation();
  const [completeSprint] = useCompleteSprintMutation();

  const statusColor = sprint.status === 'active' ? '#1D9E75' : sprint.status === 'completed' ? '#6B7280' : '#378ADD';

  return (
    <div
      ref={setNodeRef}
      className="rounded-[var(--radius-component)] border p-3 transition-colors"
      style={{
        borderColor: isOver ? '#534AB7' : '#e5e7eb',
        backgroundColor: isOver ? '#EEEDFE' : undefined,
      }}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span
              className="inline-flex rounded-full px-1.5 py-0.5 text-[10px] font-medium"
              style={{ backgroundColor: `${statusColor}20`, color: statusColor }}
            >
              {sprint.status}
            </span>
            <span className="truncate text-[12px] font-medium text-gray-700">{sprint.name}</span>
          </div>
          {sprint.startDate && (
            <p className="mt-0.5 text-[10px] text-gray-400">
              {format(new Date(sprint.startDate), 'MMM d')} – {sprint.endDate ? format(new Date(sprint.endDate), 'MMM d, yyyy') : '—'}
            </p>
          )}
        </div>
        {canManage && sprint.status === 'planned' && (
          <button
            onClick={() => startSprint(sprint.id)}
            className="flex shrink-0 items-center gap-1 rounded-[var(--radius-component)] bg-brand px-2 py-1 text-[10px] text-white"
          >
            <Play size={9} /> Start
          </button>
        )}
        {canManage && sprint.status === 'active' && (
          <button
            onClick={() => completeSprint({ id: sprint.id, body: {} })}
            className="flex shrink-0 items-center gap-1 rounded-[var(--radius-component)] border border-gray-200 px-2 py-1 text-[10px] text-gray-600"
          >
            <CheckCircle size={9} /> Complete
          </button>
        )}
      </div>
      {isOver && (
        <p className="mt-2 text-center text-[10px] text-brand">Drop to add to sprint</p>
      )}
    </div>
  );
}

export function SprintPanel({ projectId }: { projectId: string }) {
  const { data: sprints = [] } = useGetSprintsQuery(projectId);
  const { role } = useProjectRole(projectId);
  const canManage = can('canManageSprints', role);
  const [createSprint] = useCreateSprintMutation();
  const [showForm, setShowForm] = useState(false);
  const [sprintName, setSprintName] = useState('');

  const handleCreate = async () => {
    if (!sprintName.trim()) return;
    try {
      await createSprint({ projectId, name: sprintName }).unwrap();
      setSprintName('');
      setShowForm(false);
      toast.success('Sprint created');
    } catch { toast.error('Failed to create sprint'); }
  };

  return (
    <aside className="flex w-[280px] shrink-0 flex-col gap-3 overflow-y-auto border-l border-gray-200 bg-white p-3">
      <div className="flex items-center justify-between">
        <span className="text-[12px] font-medium text-gray-600">Sprints</span>
        {canManage && (
          <button onClick={() => setShowForm(true)} className="text-gray-400 hover:text-brand">
            <Plus size={14} />
          </button>
        )}
      </div>

      {showForm && (
        <div className="flex flex-col gap-2">
          <input
            autoFocus
            value={sprintName}
            onChange={(e) => setSprintName(e.target.value)}
            placeholder="Sprint name"
            className="w-full rounded-[var(--radius-component)] border border-gray-300 px-2.5 py-1.5 text-[12px] outline-none focus:border-brand"
          />
          <div className="flex gap-2">
            <button onClick={handleCreate} className="flex-1 rounded-[var(--radius-component)] bg-brand py-1.5 text-[11px] text-white">
              Create
            </button>
            <button onClick={() => setShowForm(false)} className="flex-1 rounded-[var(--radius-component)] border border-gray-200 py-1.5 text-[11px] text-gray-600">
              Cancel
            </button>
          </div>
        </div>
      )}

      {sprints.map((sprint) => (
        <SprintCard key={sprint.id} sprint={sprint} canManage={canManage} />
      ))}
    </aside>
  );
}
