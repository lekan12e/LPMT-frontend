'use client';

import { useState } from 'react';
import { useAppSelector } from '@/lib/hooks';
import { selectBoardIssues } from '@/features/issues/issuesSlice';
import { useGetActiveSprintQuery } from '@/features/sprints/sprintsApi';
import { useGetMyRoleQuery } from '@/features/projects/projectsApi';
import { can } from '@/lib/permissions';
import { KanbanBoard } from '@/components/board/KanbanBoard';
import { IssueDetailPanel } from '@/components/board/IssueDetailPanel';
import { SprintBar } from '@/components/sprint/SprintBar';
import { SprintProgressSidebar } from '@/components/sprint/SprintProgressSidebar';
import { ProgressRings } from '@/components/progress/ProgressRings';
import { CreateIssueModal } from '@/components/issues/CreateIssueModal';

const DEFAULT_PROJECT_ID = process.env.NEXT_PUBLIC_DEFAULT_PROJECT_ID ?? '';

export default function BoardPage() {
  const projectId = DEFAULT_PROJECT_ID;
  const [selectedSprintId, setSelectedSprintId] = useState<string | undefined>();

  const boardIssues = useAppSelector(selectBoardIssues);
  const { data: activeSprint = null } = useGetActiveSprintQuery(projectId, {
    skip: !projectId,
  });
  const { data: role } = useGetMyRoleQuery(projectId, { skip: !projectId });
  const canCreate = can('canCreateIssues', role);

  if (!projectId) {
    return (
      <div className="flex h-full items-center justify-center">
        <p className="text-sm text-gray-400">
          Set NEXT_PUBLIC_DEFAULT_PROJECT_ID in .env.local to load the board.
        </p>
      </div>
    );
  }

  return (
    <div className="relative flex h-full flex-col overflow-hidden">
      <SprintBar
        projectId={projectId}
        selectedSprintId={selectedSprintId}
        onSprintSelect={setSelectedSprintId}
      />
      <ProgressRings issues={boardIssues} />

      <div className="flex flex-1 overflow-hidden">
        <KanbanBoard projectId={projectId} />
        <SprintProgressSidebar sprint={activeSprint} projectId={projectId} />
      </div>

      <IssueDetailPanel />
      {canCreate && <CreateIssueModal projectId={projectId} />}
    </div>
  );
}
