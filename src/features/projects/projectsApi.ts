import { createApi } from '@reduxjs/toolkit/query/react';
import { baseQueryWithReauth } from '@/api/baseQuery';
import type { Project, ProjectMember } from '@/types/project';
import type { Permission } from '@/types/auth';

export const projectsApi = createApi({
  reducerPath: 'projectsApi',
  baseQuery: baseQueryWithReauth,
  tagTypes: ['Project', 'ProjectMember'],
  endpoints: (builder) => ({
    getProjects: builder.query<Project[], void>({
      query: () => '/projects',
      providesTags: [{ type: 'Project', id: 'LIST' }],
    }),

    getProject: builder.query<Project, string>({
      query: (id) => `/projects/${id}`,
      providesTags: (_r, _e, id) => [{ type: 'Project', id }],
    }),

    getMyRole: builder.query<Permission, string>({
      query: (id) => `/projects/${id}/my-role`,
    }),

    getProjectMembers: builder.query<ProjectMember[], string>({
      query: (id) => `/projects/${id}/members`,
      providesTags: (_r, _e, id) => [{ type: 'ProjectMember', id }],
    }),

    updateProject: builder.mutation<Project, { id: string; body: Partial<Pick<Project, 'name' | 'description' | 'status'>> }>({
      query: ({ id, body }) => ({ url: `/projects/${id}`, method: 'PATCH', body }),
      invalidatesTags: (_r, _e, { id }) => [{ type: 'Project', id }],
    }),
  }),
});

export const {
  useGetProjectsQuery,
  useGetProjectQuery,
  useGetMyRoleQuery,
  useGetProjectMembersQuery,
  useUpdateProjectMutation,
} = projectsApi;
