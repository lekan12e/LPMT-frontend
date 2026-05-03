import { createApi } from '@reduxjs/toolkit/query/react';
import { baseQueryWithReauth } from '@/api/baseQuery';
import type { ProjectMember } from '@/types/project';
import type { Permission } from '@/types/auth';

export const membersApi = createApi({
  reducerPath: 'membersApi',
  baseQuery: baseQueryWithReauth,
  tagTypes: ['Member', 'Invite'],
  endpoints: (builder) => ({
    getMembers: builder.query<ProjectMember[], string>({
      query: (projectId) => `/projects/${projectId}/members`,
      providesTags: (_r, _e, projectId) => [{ type: 'Member', id: projectId }],
    }),

    updateMemberRole: builder.mutation<
      ProjectMember,
      { projectId: string; userId: string; permissions: Partial<Permission> }
    >({
      query: ({ projectId, userId, permissions }) => ({
        url: `/projects/${projectId}/members/${userId}/role`,
        method: 'PATCH',
        body: permissions,
      }),
      invalidatesTags: (_r, _e, { projectId }) => [{ type: 'Member', id: projectId }],
    }),

    removeMember: builder.mutation<void, { projectId: string; userId: string }>({
      query: ({ projectId, userId }) => ({
        url: `/projects/${projectId}/members/${userId}`,
        method: 'DELETE',
      }),
      invalidatesTags: (_r, _e, { projectId }) => [{ type: 'Member', id: projectId }],
    }),

    inviteMember: builder.mutation<void, { projectId: string; email: string; role?: Partial<Permission> }>({
      query: ({ projectId, email, role }) => ({
        url: `/projects/${projectId}/invites`,
        method: 'POST',
        body: { email, role },
      }),
      invalidatesTags: (_r, _e, { projectId }) => [{ type: 'Invite', id: projectId }],
    }),
  }),
});

export const {
  useGetMembersQuery,
  useUpdateMemberRoleMutation,
  useRemoveMemberMutation,
  useInviteMemberMutation,
} = membersApi;
