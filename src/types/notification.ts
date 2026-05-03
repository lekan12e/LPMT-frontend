// Notifications are entity-reference based — no title or body fields.
// Use entity_type + entity_id to build the link on the frontend.
export type NotificationType =
  | 'issue_assigned'
  | 'issue_commented'
  | 'role_changed'
  | 'project_member_added'
  | string;

export interface Notification {
  id: string;
  userId: string;
  type: NotificationType;
  entity_type: 'issue' | 'comment' | 'project' | 'team' | string;
  entity_id: string;
  actor_id?: string;
  isRead: boolean;
  createdAt: string;
}
