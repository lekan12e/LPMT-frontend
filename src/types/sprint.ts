export type SprintStatus = 'planned' | 'active' | 'completed';

export interface Sprint {
  id: string;
  projectId: string;
  name: string;
  goal?: string;
  startDate?: string;
  endDate?: string;
  status: SprintStatus;
  createdAt: string;
  updatedAt: string;
  _count?: { issues: number };
}

export interface CreateSprintDto {
  projectId: string;
  name: string;
  goal?: string;
  startDate?: string;
  endDate?: string;
}
