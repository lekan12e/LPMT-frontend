export interface User {
  id: string;
  email: string;
  name: string;
  avatarUrl?: string;
  timezone: string;
  status: 'active' | 'inactive' | 'suspended';
  email_verified: boolean;
}

// Auth tokens live in httpOnly cookies — never stored in JS.
// Redux state only holds the user object.
export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

export interface LoginDto {
  email: string;
  password: string;
}

export interface RegisterDto {
  email: string;
  name: string;
  password: string;
}

export interface ProjectPermission {
  canManageProject: boolean;
  canManageMembers: boolean;
  canCreateIssues: boolean;
  canEditIssues: boolean;
  canDeleteIssues: boolean;
  canManageSprints: boolean;
  can_manage_channels: boolean;
  can_view_reports: boolean;
}

export interface TeamPermission {
  canManageTeam: boolean;
  canInviteMembers: boolean;
  can_remove_members: boolean;
  can_create_projects: boolean;
  can_delete_projects: boolean;
  canManageBilling: boolean;
  can_view_audit_logs: boolean;
}

// Alias used by lib/permissions.ts — project-level capability check
export type Permission = ProjectPermission;

export interface NotificationPreferences {
  issueAssigned: boolean;
  issueCommented: boolean;
  issueMentioned: boolean;
  sprintStarted: boolean;
  sprintCompleted: boolean;
  inviteAccepted: boolean;
}

export interface Comment {
  id: string;
  issueId: string;
  authorId: string;
  author: User;
  body: string;
  createdAt: string;
  updatedAt: string;
  isEdited: boolean;
}
