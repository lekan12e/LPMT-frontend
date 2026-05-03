import { createApi } from '@reduxjs/toolkit/query/react';
import { baseQueryWithReauth } from '@/api/baseQuery';
import type { Issue, CreateIssueDto, UpdateIssueDto, IssueStatus } from '@/types/issue';

interface MoveIssueBody {
  status: IssueStatus;
  position: number;
  sprintId?: string;
}

interface ReorderIssuesBody {
  projectId: string;
  positions: { id: string; position: number }[];
}

export const issuesApi = createApi({
  reducerPath: 'issuesApi',
  baseQuery: baseQueryWithReauth,
  tagTypes: ['Issue'],
  endpoints: (builder) => ({
    getSprintIssues: builder.query<Issue[], string>({
      query: (sprintId) => `/sprints/${sprintId}/issues`,
      providesTags: [{ type: 'Issue', id: 'SPRINT_LIST' }],
    }),

    getBacklogIssues: builder.query<Issue[], string>({
      query: (projectId) => `/projects/${projectId}/issues?sprint=none`,
      providesTags: [{ type: 'Issue', id: 'BACKLOG' }],
    }),

    getIssue: builder.query<Issue, string>({
      query: (id) => `/issues/${id}`,
      providesTags: (_r, _e, id) => [{ type: 'Issue', id }],
    }),

    createIssue: builder.mutation<Issue, CreateIssueDto>({
      query: (body) => ({ url: '/issues', method: 'POST', body }),
      invalidatesTags: [{ type: 'Issue', id: 'SPRINT_LIST' }, { type: 'Issue', id: 'BACKLOG' }],
    }),

    updateIssue: builder.mutation<Issue, { id: string; body: UpdateIssueDto }>({
      query: ({ id, body }) => ({ url: `/issues/${id}`, method: 'PATCH', body }),
      invalidatesTags: (_r, _e, { id }) => [{ type: 'Issue', id }],
    }),

    moveIssue: builder.mutation<Issue, { id: string } & MoveIssueBody>({
      query: ({ id, ...body }) => ({ url: `/issues/${id}/move`, method: 'PATCH', body }),
    }),

    assignToSprint: builder.mutation<Issue, { id: string; sprintId: string | null }>({
      query: ({ id, sprintId }) => ({
        url: `/issues/${id}/sprint`,
        method: 'PATCH',
        body: { sprintId },
      }),
      invalidatesTags: [{ type: 'Issue', id: 'BACKLOG' }, { type: 'Issue', id: 'SPRINT_LIST' }],
    }),

    reorderIssues: builder.mutation<void, ReorderIssuesBody>({
      query: (body) => ({ url: '/issues/reorder', method: 'PATCH', body }),
    }),

    deleteIssue: builder.mutation<void, string>({
      query: (id) => ({ url: `/issues/${id}`, method: 'DELETE' }),
      invalidatesTags: [{ type: 'Issue', id: 'SPRINT_LIST' }, { type: 'Issue', id: 'BACKLOG' }],
    }),
  }),
});

export const {
  useGetSprintIssuesQuery,
  useGetBacklogIssuesQuery,
  useGetIssueQuery,
  useCreateIssueMutation,
  useUpdateIssueMutation,
  useMoveIssueMutation,
  useAssignToSprintMutation,
  useReorderIssuesMutation,
  useDeleteIssueMutation,
} = issuesApi;
