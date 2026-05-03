import type { User } from './auth';

export type IssueType     = 'epic' | 'story' | 'task' | 'bug' | 'subtask';
export type IssuePriority = 'critical' | 'high' | 'medium' | 'low';
export type IssueStatus   = 'backlog' | 'todo' | 'in_progress' | 'in_review' | 'done' | 'cancelled';

export interface IssueLabel {
  id: string;
  name: string;
  color: string;
}

export interface IssueAttachment {
  id: string;
  filename: string;
  fileUrl: string;
  fileSize: number;
  mimeType?: string;
  createdAt: string;
}

// Issues have no "key" field — only projects have keys (e.g. "PROJ").
// Display label as `${project.key}-${index}` on the frontend if needed.
export interface Issue {
  id: string;
  title: string;
  description?: string;
  type: IssueType;
  priority: IssuePriority;
  status: IssueStatus;
  position: number; // DOUBLE PRECISION — fractional index, use for ordering
  projectId: string;
  sprintId?: string; // undefined / null = backlog
  parentId?: string;
  assigneeId?: string;
  reporterId?: string;
  assignee?: Pick<User, 'id' | 'name' | 'avatarUrl'>;
  reporter?: Pick<User, 'id' | 'name' | 'avatarUrl'>;
  storyPoints?: number;
  dueDate?: string;
  labels: { label: IssueLabel }[];
  _count: {
    comments: number;
    attachments: number;
    children: number;
  };
  createdAt: string;
  updatedAt: string;
}

export interface CreateIssueDto {
  projectId: string;
  title: string;
  description?: string;
  type?: IssueType;
  status?: IssueStatus;
  priority?: IssuePriority;
  sprintId?: string;
  parentId?: string;
  assigneeId?: string;
  dueDate?: string;
  storyPoints?: number;
}

export type UpdateIssueDto = Partial<CreateIssueDto>;

// Drag-and-drop ordering uses fractional indexing — never send a raw position number.
// Look up the issues above and below the drop target, send their IDs.
export interface MoveIssueDto {
  beforeId?: string;       // id of the issue directly above the drop target (null = top)
  afterId?: string;        // id of the issue directly below the drop target (null = bottom)
  sprintId?: string;       // set to move to a different sprint
  moveToBacklog?: boolean; // true = remove from sprint, place in backlog
}
