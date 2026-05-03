'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { X, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { useInviteMemberMutation } from '@/features/members/membersApi';

const schema = z.object({
  email: z.string().email('Enter a valid email'),
  preset: z.enum(['viewer', 'member', 'admin']),
});

type FormValues = z.infer<typeof schema>;

const PRESETS = {
  viewer:  { canCreateIssues: false, canEditIssues: false, canDeleteIssues: false, canManageSprints: false, canManageMembers: false, canManageProject: false, can_manage_channels: false, can_view_reports: true },
  member:  { canCreateIssues: true,  canEditIssues: true,  canDeleteIssues: false, canManageSprints: false, canManageMembers: false, canManageProject: false, can_manage_channels: false, can_view_reports: true },
  admin:   { canCreateIssues: true,  canEditIssues: true,  canDeleteIssues: true,  canManageSprints: true,  canManageMembers: true,  canManageProject: true,  can_manage_channels: true,  can_view_reports: true },
};

export function InviteMemberModal({ projectId, onClose }: { projectId: string; onClose: () => void }) {
  const [invite, { isLoading }] = useInviteMemberMutation();
  const { register, handleSubmit, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { preset: 'member' },
  });

  const onSubmit = async (values: FormValues) => {
    try {
      await invite({ projectId, email: values.email, role: PRESETS[values.preset] }).unwrap();
      toast.success('Invite sent');
      onClose();
    } catch { toast.error('Failed to send invite'); }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30">
      <div className="w-full max-w-sm rounded-[var(--radius-modal)] bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
          <h2 className="text-[14px] font-medium">Invite member</h2>
          <button onClick={onClose}><X size={14} className="text-gray-400" /></button>
        </div>
        <form onSubmit={handleSubmit(onSubmit)} className="px-5 py-4 space-y-4">
          <div>
            <label className="mb-1 block text-[11px] font-medium text-gray-500">Email</label>
            <input {...register('email')} type="email" placeholder="colleague@company.com"
              className="w-full rounded-[var(--radius-component)] border border-gray-300 px-3 py-2 text-sm outline-none focus:border-brand" />
            {errors.email && <p className="mt-1 text-[11px] text-red-500">{errors.email.message}</p>}
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-medium text-gray-500">Role preset</label>
            <select {...register('preset')} className="w-full rounded-[var(--radius-component)] border border-gray-300 px-3 py-2 text-sm outline-none focus:border-brand">
              <option value="viewer">Viewer (read-only)</option>
              <option value="member">Member (create & edit)</option>
              <option value="admin">Admin (full access)</option>
            </select>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={onClose} className="rounded-[var(--radius-component)] px-4 py-2 text-sm text-gray-600 hover:bg-gray-100">Cancel</button>
            <button type="submit" disabled={isLoading} className="flex items-center gap-2 rounded-[var(--radius-component)] bg-brand px-4 py-2 text-sm text-white disabled:opacity-60">
              {isLoading && <Loader2 size={13} className="animate-spin" />} Send invite
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
