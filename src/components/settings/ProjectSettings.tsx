'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { useGetProjectQuery, useUpdateProjectMutation } from '@/features/projects/projectsApi';
import { useProjectRole } from '@/hooks/useProjectRole';
import { can } from '@/lib/permissions';

const schema = z.object({
  name: z.string().min(1, 'Required'),
  description: z.string().optional(),
});
type FormValues = z.infer<typeof schema>;

export function ProjectSettings({ projectId }: { projectId: string }) {
  const { data: project } = useGetProjectQuery(projectId, { skip: !projectId });
  const { role } = useProjectRole(projectId);
  const canManage = can('canManageProject', role);
  const [updateProject, { isLoading }] = useUpdateProjectMutation();

  const { register, handleSubmit, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    values: { name: project?.name ?? '', description: project?.description ?? '' },
  });

  const onSubmit = async (values: FormValues) => {
    if (!projectId) return;
    try {
      await updateProject({ id: projectId, body: values }).unwrap();
      toast.success('Project updated');
    } catch { toast.error('Failed to update project'); }
  };

  if (!canManage) {
    return <p className="text-[12px] text-gray-400">You don&apos;t have permission to manage this project.</p>;
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="max-w-lg space-y-4">
      <h3 className="text-[13px] font-semibold text-gray-700">Project settings</h3>
      <div>
        <label className="mb-1 block text-[11px] font-medium text-gray-500">Project name</label>
        <input {...register('name')} className="w-full rounded-[var(--radius-component)] border border-gray-300 px-3 py-2 text-sm outline-none focus:border-brand" />
        {errors.name && <p className="mt-1 text-[11px] text-red-500">{errors.name.message}</p>}
      </div>
      <div>
        <label className="mb-1 block text-[11px] font-medium text-gray-500">Project key (read-only)</label>
        <input value={project?.key ?? ''} readOnly className="w-full rounded-[var(--radius-component)] border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-500" />
      </div>
      <div>
        <label className="mb-1 block text-[11px] font-medium text-gray-500">Description</label>
        <textarea {...register('description')} rows={3} className="w-full resize-none rounded-[var(--radius-component)] border border-gray-300 px-3 py-2 text-sm outline-none focus:border-brand" />
      </div>
      <button type="submit" disabled={isLoading} className="flex items-center gap-2 rounded-[var(--radius-component)] bg-brand px-4 py-2 text-sm text-white disabled:opacity-60">
        {isLoading && <Loader2 size={13} className="animate-spin" />} Save
      </button>
    </form>
  );
}
