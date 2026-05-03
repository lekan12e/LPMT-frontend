'use client';

import { format } from 'date-fns';
import toast from 'react-hot-toast';
import { useUpdateMemberRoleMutation, useRemoveMemberMutation } from '@/features/members/membersApi';
import { useProjectRole } from '@/hooks/useProjectRole';
import { can } from '@/lib/permissions';
import type { ProjectMember, ProjectRole } from '@/types/project';
import type { Permission } from '@/types/auth';

function getInitials(name: string) {
  return name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2);
}

const FLAG_LABELS: { key: keyof Permission; label: string }[] = [
  { key: 'canCreateIssues', label: 'create' },
  { key: 'canEditIssues',   label: 'edit' },
  { key: 'canDeleteIssues', label: 'delete' },
  { key: 'canManageSprints', label: 'sprints' },
  { key: 'canManageMembers', label: 'members' },
  { key: 'canManageProject', label: 'project' },
  { key: 'can_view_reports', label: 'reports' },
];

function roleToPermission(role: ProjectRole): Permission {
  return {
    canManageProject: role.canManageProject,
    canManageMembers: role.canManageMembers,
    canCreateIssues: role.canCreateIssues,
    canEditIssues: role.canEditIssues,
    canDeleteIssues: role.canDeleteIssues,
    canManageSprints: role.canManageSprints,
    can_manage_channels: role.can_manage_channels,
    can_view_reports: role.can_view_reports,
  };
}

export function MemberRow({ member, projectId }: { member: ProjectMember; projectId: string }) {
  const { role: myRole } = useProjectRole(projectId);
  const canManage = can('canManageMembers', myRole);
  const [updateRole] = useUpdateMemberRoleMutation();
  const [removeMember] = useRemoveMemberMutation();
  const perms = roleToPermission(member.role);

  const toggleFlag = async (key: keyof Permission) => {
    if (!canManage) return;
    try {
      await updateRole({
        projectId,
        userId: member.userId,
        permissions: { [key]: !perms[key] },
      }).unwrap();
    } catch { toast.error('Failed to update permission'); }
  };

  const handleRemove = async () => {
    if (!confirm(`Remove ${member.user.name} from this project?`)) return;
    try {
      await removeMember({ projectId, userId: member.userId }).unwrap();
      toast.success('Member removed');
    } catch { toast.error('Failed to remove member'); }
  };

  return (
    <div
      className="grid items-center gap-3 border-b border-gray-50 px-4 py-3"
      style={{ gridTemplateColumns: '2fr 2fr 1fr' }}
    >
      {/* Identity */}
      <div className="flex items-center gap-2.5">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand text-[11px] font-semibold text-white">
          {getInitials(member.user.name)}
        </div>
        <div>
          <p className="text-[13px] font-medium text-gray-800">{member.user.name}</p>
          {'email' in member.user && (
            <p className="text-[11px] text-gray-400">{(member.user as { email?: string }).email}</p>
          )}
        </div>
      </div>

      {/* Permission pills */}
      <div className="flex flex-wrap gap-1">
        {FLAG_LABELS.map(({ key, label }) => (
          <button
            key={key}
            onClick={() => toggleFlag(key)}
            disabled={!canManage}
            className="rounded-full px-1.5 py-0.5 text-[10px] font-medium transition-colors"
            style={{
              backgroundColor: perms[key] ? '#E1F5EE' : '#F3F4F6',
              color: perms[key] ? '#085041' : '#6B7280',
              cursor: canManage ? 'pointer' : 'default',
            }}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Actions */}
      <div className="flex items-center justify-end gap-3">
        <span className="text-[11px] text-gray-400">
          {member.added_at ? format(new Date(member.added_at), 'MMM d, yyyy') : '—'}
        </span>
        {canManage && (
          <button onClick={handleRemove} className="text-[11px] text-red-500 hover:underline">
            Remove
          </button>
        )}
      </div>
    </div>
  );
}
