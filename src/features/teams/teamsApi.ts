import { createApi } from '@reduxjs/toolkit/query/react';
import { baseQueryWithReauth } from '@/api/baseQuery';
import type { Team } from '@/types/team';

export const teamsApi = createApi({
  reducerPath: 'teamsApi',
  baseQuery: baseQueryWithReauth,
  tagTypes: ['Team'],
  endpoints: (builder) => ({
    getMyTeams: builder.query<Team[], void>({
      query: () => '/teams/mine',
      providesTags: [{ type: 'Team', id: 'LIST' }],
    }),

    updateTeam: builder.mutation<Team, { id: string; name?: string; description?: string }>({
      query: ({ id, ...body }) => ({ url: `/teams/${id}`, method: 'PATCH', body }),
      invalidatesTags: (_r, _e, { id }) => [{ type: 'Team', id }],
    }),
  }),
});

export const { useGetMyTeamsQuery, useUpdateTeamMutation } = teamsApi;
