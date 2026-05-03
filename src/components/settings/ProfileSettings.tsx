'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAppSelector } from '@/lib/hooks';
import { selectCurrentUser } from '@/features/auth/authSlice';
import { useUpdateProfileMutation, useChangePasswordMutation } from '@/features/auth/authApi';

const profileSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  avatarUrl: z.string().url('Enter a valid URL').optional().or(z.literal('')),
});

const passwordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Required'),
    newPassword: z.string().min(8, 'At least 8 characters'),
    confirmPassword: z.string().min(1, 'Required'),
  })
  .refine((d) => d.newPassword === d.confirmPassword, {
    message: "Passwords don't match",
    path: ['confirmPassword'],
  });

type ProfileValues = z.infer<typeof profileSchema>;
type PasswordValues = z.infer<typeof passwordSchema>;

export function ProfileSettings() {
  const user = useAppSelector(selectCurrentUser);
  const [updateProfile, { isLoading: saving }] = useUpdateProfileMutation();
  const [changePassword, { isLoading: changingPwd }] = useChangePasswordMutation();

  const { register: regProfile, handleSubmit: handleProfile, formState: { errors: profileErrors } } =
    useForm<ProfileValues>({ resolver: zodResolver(profileSchema), defaultValues: { name: user?.name ?? '', avatarUrl: user?.avatarUrl ?? '' } });

  const { register: regPwd, handleSubmit: handlePwd, reset: resetPwd, formState: { errors: pwdErrors } } =
    useForm<PasswordValues>({ resolver: zodResolver(passwordSchema) });

  const onProfile = async (values: ProfileValues) => {
    try {
      await updateProfile({ name: values.name, avatarUrl: values.avatarUrl || undefined }).unwrap();
      toast.success('Profile updated');
    } catch { toast.error('Failed to update profile'); }
  };

  const onPassword = async (values: PasswordValues) => {
    try {
      await changePassword({ currentPassword: values.currentPassword, newPassword: values.newPassword }).unwrap();
      resetPwd();
      toast.success('Password changed');
    } catch { toast.error('Failed to change password'); }
  };

  return (
    <div className="max-w-lg space-y-8">
      {/* Profile form */}
      <form onSubmit={handleProfile(onProfile)} className="space-y-4">
        <h3 className="text-[13px] font-semibold text-gray-700">Profile</h3>
        <div>
          <label className="mb-1 block text-[11px] font-medium text-gray-500">Display name</label>
          <input {...regProfile('name')} className="w-full rounded-[var(--radius-component)] border border-gray-300 px-3 py-2 text-sm outline-none focus:border-brand" />
          {profileErrors.name && <p className="mt-1 text-[11px] text-red-500">{profileErrors.name.message}</p>}
        </div>
        <div>
          <label className="mb-1 block text-[11px] font-medium text-gray-500">Email (read-only)</label>
          <input value={user?.email ?? ''} readOnly className="w-full rounded-[var(--radius-component)] border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-500" />
        </div>
        <div>
          <label className="mb-1 block text-[11px] font-medium text-gray-500">Avatar URL</label>
          <input {...regProfile('avatarUrl')} placeholder="https://…" className="w-full rounded-[var(--radius-component)] border border-gray-300 px-3 py-2 text-sm outline-none focus:border-brand" />
          {profileErrors.avatarUrl && <p className="mt-1 text-[11px] text-red-500">{profileErrors.avatarUrl.message}</p>}
        </div>
        <button type="submit" disabled={saving} className="flex items-center gap-2 rounded-[var(--radius-component)] bg-brand px-4 py-2 text-sm text-white disabled:opacity-60">
          {saving && <Loader2 size={13} className="animate-spin" />} Save changes
        </button>
      </form>

      {/* Password form */}
      <form onSubmit={handlePwd(onPassword)} className="space-y-4">
        <h3 className="text-[13px] font-semibold text-gray-700">Change password</h3>
        {(['currentPassword', 'newPassword', 'confirmPassword'] as const).map((field) => (
          <div key={field}>
            <label className="mb-1 block text-[11px] font-medium text-gray-500">
              {field === 'currentPassword' ? 'Current password' : field === 'newPassword' ? 'New password' : 'Confirm new password'}
            </label>
            <input {...regPwd(field)} type="password" className="w-full rounded-[var(--radius-component)] border border-gray-300 px-3 py-2 text-sm outline-none focus:border-brand" />
            {pwdErrors[field] && <p className="mt-1 text-[11px] text-red-500">{pwdErrors[field]?.message}</p>}
          </div>
        ))}
        <button type="submit" disabled={changingPwd} className="flex items-center gap-2 rounded-[var(--radius-component)] bg-brand px-4 py-2 text-sm text-white disabled:opacity-60">
          {changingPwd && <Loader2 size={13} className="animate-spin" />} Change password
        </button>
      </form>
    </div>
  );
}
