import type { User } from './auth';

export interface ProjectRole {
  id: string;
  name: 'Manager' | 'Developer' | 'Reporter' | 'Viewer' | string;
  description?: string;
  is_system: boolean;
  canManageProject: boolean;
  canManageMembers: boolean;
  canCreateIssues: boolean;
  canEditIssues: boolean;
  canDeleteIssues: boolean;
  canManageSprints: boolean;
  can_manage_channels: boolean;
  can_view_reports: boolean;
}

export interface Project {
  id: string;
  teamId: string;
  name: string;
  key: string;
  description?: string;
  status: 'active' | 'archived' | 'deleted';
  lead_id?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ProjectMember {
  id: string;
  projectId: string;
  userId: string;
  roleId: string;
  added_at: string;
  user: Pick<User, 'id' | 'name' | 'avatarUrl'>;
  role: ProjectRole;
}
