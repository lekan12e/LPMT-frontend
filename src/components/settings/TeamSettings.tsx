'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { useGetMyTeamsQuery, useUpdateTeamMutation } from '@/features/teams/teamsApi';

const schema = z.object({ name: z.string().min(1, 'Required'), description: z.string().optional() });
type FormValues = z.infer<typeof schema>;

export function TeamSettings() {
  const { data: teams = [] } = useGetMyTeamsQuery();
  const team = teams[0];
  const [updateTeam, { isLoading }] = useUpdateTeamMutation();

  const { register, handleSubmit, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    values: { name: team?.name ?? '', description: team?.description ?? '' },
  });

  const onSubmit = async (values: FormValues) => {
    if (!team) return;
    try {
      await updateTeam({ id: team.id, ...values }).unwrap();
      toast.success('Team updated');
    } catch { toast.error('Failed to update team'); }
  };

  if (!team) return <p className="text-[12px] text-gray-400">No team found.</p>;

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="max-w-lg space-y-4">
      <h3 className="text-[13px] font-semibold text-gray-700">Team settings</h3>
      <div>
        <label className="mb-1 block text-[11px] font-medium text-gray-500">Team name</label>
        <input {...register('name')} className="w-full rounded-[var(--radius-component)] border border-gray-300 px-3 py-2 text-sm outline-none focus:border-brand" />
        {errors.name && <p className="mt-1 text-[11px] text-red-500">{errors.name.message}</p>}
      </div>
      <div>
        <label className="mb-1 block text-[11px] font-medium text-gray-500">Slug (read-only)</label>
        <input value={team.slug} readOnly className="w-full rounded-[var(--radius-component)] border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-500" />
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
