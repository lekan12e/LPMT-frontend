'use client';

import type { UseFormRegister, FieldErrors, Control } from 'react-hook-form';
import type { IssueType, IssuePriority } from '@/types/issue';
import type { ProjectMember } from '@/types/project';
import type { Sprint } from '@/types/sprint';

export interface IssueFormValues {
  title: string;
  description?: string;
  type: IssueType;
  priority: IssuePriority;
  assigneeId?: string;
  storyPoints?: number;
  sprintId?: string;
}

interface IssueFormProps {
  register: UseFormRegister<IssueFormValues>;
  errors: FieldErrors<IssueFormValues>;
  control?: Control<IssueFormValues>;
  members?: ProjectMember[];
  sprints?: Sprint[];
  projectName?: string;
}

const TYPE_OPTIONS: { value: IssueType; label: string }[] = [
  { value: 'task',    label: 'Task' },
  { value: 'story',   label: 'Story' },
  { value: 'bug',     label: 'Bug' },
  { value: 'epic',    label: 'Epic' },
];

const PRIORITY_OPTIONS: { value: IssuePriority; label: string }[] = [
  { value: 'critical', label: 'Critical' },
  { value: 'high',     label: 'High' },
  { value: 'medium',   label: 'Medium' },
  { value: 'low',      label: 'Low' },
];

export function IssueForm({ register, errors, members = [], sprints = [], projectName }: IssueFormProps) {
  return (
    <div className="flex flex-col gap-4">
      {/* Project (read-only) */}
      {projectName && (
        <div>
          <label className="mb-1 block text-[11px] font-medium text-gray-500">Project</label>
          <div className="rounded-[var(--radius-component)] border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-600">
            {projectName}
          </div>
        </div>
      )}

      {/* Type */}
      <div>
        <label className="mb-1 block text-[11px] font-medium text-gray-500">Type</label>
        <div className="flex gap-1.5">
          {TYPE_OPTIONS.map(({ value, label }) => (
            <label key={value} className="flex-1">
              <input {...register('type')} type="radio" value={value} className="sr-only" />
              <span className="flex cursor-pointer items-center justify-center rounded-[var(--radius-component)] border border-gray-200 px-2 py-1 text-[11px] font-medium text-gray-600 transition-colors has-[:checked]:border-brand has-[:checked]:bg-brand-light has-[:checked]:text-brand">
                {label}
              </span>
            </label>
          ))}
        </div>
      </div>

      {/* Title */}
      <div>
        <label className="mb-1 block text-[11px] font-medium text-gray-500">
          Title <span className="text-red-500">*</span>
        </label>
        <input
          {...register('title')}
          autoFocus
          placeholder="Issue title"
          className="w-full rounded-[var(--radius-component)] border border-gray-300 px-3 py-2 text-sm outline-none focus:border-brand focus:ring-1 focus:ring-brand"
        />
        {errors.title && (
          <p className="mt-1 text-[11px] text-red-500">{errors.title.message}</p>
        )}
      </div>

      {/* Description */}
      <div>
        <label className="mb-1 block text-[11px] font-medium text-gray-500">Description</label>
        <textarea
          {...register('description')}
          rows={3}
          placeholder="Optional description…"
          className="w-full resize-none rounded-[var(--radius-component)] border border-gray-300 px-3 py-2 text-sm outline-none focus:border-brand focus:ring-1 focus:ring-brand"
        />
      </div>

      {/* Priority */}
      <div>
        <label className="mb-1 block text-[11px] font-medium text-gray-500">Priority</label>
        <select
          {...register('priority')}
          className="w-full rounded-[var(--radius-component)] border border-gray-300 px-3 py-2 text-sm outline-none focus:border-brand"
        >
          {PRIORITY_OPTIONS.map(({ value, label }) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </select>
      </div>

      {/* Assignee */}
      <div>
        <label className="mb-1 block text-[11px] font-medium text-gray-500">Assignee</label>
        <select
          {...register('assigneeId')}
          className="w-full rounded-[var(--radius-component)] border border-gray-300 px-3 py-2 text-sm outline-none focus:border-brand"
        >
          <option value="">Unassigned</option>
          {members.map((m) => (
            <option key={m.userId} value={m.userId}>{m.user.name}</option>
          ))}
        </select>
      </div>

      {/* Sprint */}
      <div>
        <label className="mb-1 block text-[11px] font-medium text-gray-500">Sprint</label>
        <select
          {...register('sprintId')}
          className="w-full rounded-[var(--radius-component)] border border-gray-300 px-3 py-2 text-sm outline-none focus:border-brand"
        >
          <option value="">No sprint (backlog)</option>
          {sprints.map((s) => (
            <option key={s.id} value={s.id}>{s.name}</option>
          ))}
        </select>
      </div>

      {/* Story points */}
      <div>
        <label className="mb-1 block text-[11px] font-medium text-gray-500">Story points</label>
        <input
          {...register('storyPoints', { valueAsNumber: true })}
          type="number"
          min={0}
          max={100}
          placeholder="0"
          className="w-full rounded-[var(--radius-component)] border border-gray-300 px-3 py-2 text-sm outline-none focus:border-brand"
        />
      </div>
    </div>
  );
}
