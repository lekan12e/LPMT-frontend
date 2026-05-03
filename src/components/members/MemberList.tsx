'use client';

import { useState } from 'react';
import { UserPlus, Search } from 'lucide-react';
import { useGetMembersQuery } from '@/features/members/membersApi';
import { useProjectRole } from '@/hooks/useProjectRole';
import { can } from '@/lib/permissions';
import { MemberRow } from './MemberRow';
import { InviteMemberModal } from './InviteMemberModal';

export function MemberList({ projectId }: { projectId: string }) {
  const { data: members = [], isLoading } = useGetMembersQuery(projectId);
  const { role } = useProjectRole(projectId);
  const canManage = can('canManageMembers', role);
  const [showInvite, setShowInvite] = useState(false);
  const [search, setSearch] = useState('');

  const filtered = members.filter((m) =>
    m.user.name.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div className="flex h-full flex-col">
      {/* Header */}
      <div className="flex items-center gap-3 border-b border-gray-100 px-4 py-3">
        <h1 className="text-[13px] font-semibold text-gray-800">
          Members <span className="text-[11px] font-normal text-gray-400">({members.length})</span>
        </h1>
        <div className="relative">
          <Search size={12} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search members…"
            className="w-44 rounded-[var(--radius-component)] border border-gray-200 py-1.5 pl-7 pr-3 text-[12px] outline-none focus:border-brand"
          />
        </div>
        {canManage && (
          <button
            onClick={() => setShowInvite(true)}
            className="ml-auto flex items-center gap-1.5 rounded-[var(--radius-component)] bg-brand px-3 py-1.5 text-[12px] font-medium text-white"
          >
            <UserPlus size={13} /> Invite
          </button>
        )}
      </div>

      {/* Column headers */}
      <div
        className="grid items-center gap-3 border-b border-gray-100 bg-gray-50 px-4 py-2 text-[11px] font-medium text-gray-400"
        style={{ gridTemplateColumns: '2fr 2fr 1fr' }}
      >
        <span>Name</span>
        <span>Permissions</span>
        <span className="text-right">Joined</span>
      </div>

      {/* Rows */}
      <div className="flex-1 overflow-y-auto">
        {isLoading ? (
          <div className="flex h-24 items-center justify-center">
            <span className="text-[12px] text-gray-400">Loading members…</span>
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex h-24 items-center justify-center">
            <span className="text-[12px] text-gray-400">No members found</span>
          </div>
        ) : (
          filtered.map((m) => <MemberRow key={m.id} member={m} projectId={projectId} />)
        )}
      </div>

      {showInvite && (
        <InviteMemberModal projectId={projectId} onClose={() => setShowInvite(false)} />
      )}
    </div>
  );
}
