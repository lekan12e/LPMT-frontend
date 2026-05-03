import type { User } from './auth';

export interface TeamRole {
  id: string;
  name: 'Owner' | 'Admin' | 'Member' | 'Viewer' | string;
  description?: string;
  is_system: boolean;
  canManageTeam: boolean;
  canInviteMembers: boolean;
  can_remove_members: boolean;
  can_create_projects: boolean;
  can_delete_projects: boolean;
  canManageBilling: boolean;
  can_view_audit_logs: boolean;
}

export interface Team {
  id: string;
  name: string;
  slug: string;
  description?: string;
  owner_id: string;
  createdAt: string;
  updatedAt: string;
}

export interface TeamMember {
  id: string;
  teamId: string;
  userId: string;
  roleId: string;
  status: 'active' | 'invited' | 'suspended';
  joinedAt: string;
  user: Pick<User, 'id' | 'name' | 'avatarUrl' | 'email'>;
  role: TeamRole;
}

export interface TeamInvite {
  id: string;
  teamId: string;
  email: string;
  status: 'pending' | 'accepted' | 'expired' | 'revoked';
  expiresAt: string;
  createdAt: string;
  role: Pick<TeamRole, 'id' | 'name'>;
  invitedBy: Pick<User, 'id' | 'name'>;
}

export interface Channel {
  id: string;
  teamId: string;
  name: string;
  description?: string;
  isPrivate: boolean;
  memberCount: number;
}

export interface MessageReaction {
  emoji: string;
  count: number;
  userIds: string[];
}

export interface Message {
  id: string;
  channelId: string;
  authorId: string;
  author: User;
  content: string;
  reactions: MessageReaction[];
  createdAt: string;
  updatedAt: string;
  isEdited: boolean;
}
