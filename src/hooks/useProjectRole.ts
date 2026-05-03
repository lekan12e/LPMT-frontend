'use client';

import { useGetMyRoleQuery } from '@/features/projects/projectsApi';
import type { Permission } from '@/types/auth';

export function useProjectRole(projectId: string): {
  role: Permission | undefined;
  isLoading: boolean;
} {
  const { data: role, isLoading } = useGetMyRoleQuery(projectId, {
    skip: !projectId,
  });
  return { role, isLoading };
}
