import { createApi } from '@reduxjs/toolkit/query/react';
import { baseQueryWithReauth } from '@/api/baseQuery';
import type { Sprint, CreateSprintDto } from '@/types/sprint';
import type { IssueType, IssuePriority } from '@/types/issue';

interface CompleteSprintDto {
  moveToSprintId?: string;
}

interface SprintVelocityPoint {
  sprintName: string;
  completed: number;
}

interface VelocityPoint {
  sprintName: string;
  committed: number;
  completed: number;
}

interface BurndownPoint {
  date: string;
  ideal: number;
  actual: number;
}

interface IssueDistribution {
  byType: { type: IssueType; count: number }[];
  byPriority: { priority: IssuePriority; count: number }[];
}

interface CFDPoint {
  date: string;
  todo: number;
  in_progress: number;
  in_review: number;
  done: number;
}

export const sprintsApi = createApi({
  reducerPath: 'sprintsApi',
  baseQuery: baseQueryWithReauth,
  tagTypes: ['Sprint'],
  endpoints: (builder) => ({
    getSprints: builder.query<Sprint[], string>({
      query: (projectId) => `/projects/${projectId}/sprints`,
      providesTags: (_r, _e, projectId) => [{ type: 'Sprint', id: projectId }],
    }),

    getActiveSprint: builder.query<Sprint | null, string>({
      query: (projectId) => `/projects/${projectId}/sprints/active`,
      providesTags: (_r, _e, projectId) => [{ type: 'Sprint', id: `${projectId}-active` }],
    }),

    getSprintVelocity: builder.query<SprintVelocityPoint[], string>({
      query: (projectId) => `/projects/${projectId}/sprints/velocity?limit=6`,
    }),

    startSprint: builder.mutation<Sprint, string>({
      query: (id) => ({ url: `/sprints/${id}/start`, method: 'POST' }),
      invalidatesTags: ['Sprint'],
    }),

    completeSprint: builder.mutation<Sprint, { id: string; body: CompleteSprintDto }>({
      query: ({ id, body }) => ({ url: `/sprints/${id}/complete`, method: 'POST', body }),
      invalidatesTags: ['Sprint'],
    }),

    createSprint: builder.mutation<Sprint, CreateSprintDto>({
      query: (body) => ({ url: '/sprints', method: 'POST', body }),
      invalidatesTags: ['Sprint'],
    }),

    getBurndown: builder.query<BurndownPoint[], string>({
      query: (sprintId) => `/sprints/${sprintId}/burndown`,
    }),

    getVelocity: builder.query<VelocityPoint[], string>({
      query: (projectId) => `/projects/${projectId}/velocity?limit=10`,
    }),

    getIssueDistribution: builder.query<IssueDistribution, string>({
      query: (projectId) => `/projects/${projectId}/issues/distribution`,
    }),

    getCFD: builder.query<CFDPoint[], string>({
      query: (sprintId) => `/sprints/${sprintId}/cfd`,
    }),
  }),
});

export const {
  useGetSprintsQuery,
  useGetActiveSprintQuery,
  useGetSprintVelocityQuery,
  useStartSprintMutation,
  useCompleteSprintMutation,
  useCreateSprintMutation,
  useGetBurndownQuery,
  useGetVelocityQuery,
  useGetIssueDistributionQuery,
  useGetCFDQuery,
} = sprintsApi;
