import { createApi } from '@reduxjs/toolkit/query/react';
import { baseQueryWithReauth } from '@/api/baseQuery';
import type { Comment } from '@/types/auth';
import { selectCurrentUser } from '@/features/auth/authSlice';

export const commentsApi = createApi({
  reducerPath: 'commentsApi',
  baseQuery: baseQueryWithReauth,
  tagTypes: ['Comment'],
  endpoints: (builder) => ({
    getComments: builder.query<Comment[], string>({
      query: (issueId) => `/issues/${issueId}/comments`,
      providesTags: (_r, _e, issueId) => [{ type: 'Comment', id: issueId }],
    }),

    createComment: builder.mutation<Comment, { issueId: string; body: string }>({
      query: ({ issueId, body }) => ({
        url: `/issues/${issueId}/comments`,
        method: 'POST',
        body: { body },
      }),
      async onQueryStarted({ issueId, body }, { dispatch, getState, queryFulfilled }) {
        const user = selectCurrentUser(getState() as Parameters<typeof selectCurrentUser>[0]);
        const tempId = `temp-${Date.now()}`;
        const tempComment: Comment = {
          id: tempId,
          issueId,
          authorId: user?.id ?? '',
          author: user ?? { id: '', name: 'You', email: '', timezone: '', status: 'active', email_verified: true, avatarUrl: undefined },
          body,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          isEdited: false,
        };
        const patch = dispatch(
          commentsApi.util.updateQueryData('getComments', issueId, (draft) => {
            draft.unshift(tempComment);
          }),
        );
        try {
          await queryFulfilled;
        } catch {
          patch.undo();
        }
      },
      invalidatesTags: (_r, _e, { issueId }) => [{ type: 'Comment', id: issueId }],
    }),

    updateComment: builder.mutation<Comment, { id: string; issueId: string; body: string }>({
      query: ({ id, body }) => ({ url: `/comments/${id}`, method: 'PATCH', body: { body } }),
      invalidatesTags: (_r, _e, { issueId }) => [{ type: 'Comment', id: issueId }],
    }),

    deleteComment: builder.mutation<void, { id: string; issueId: string }>({
      query: ({ id }) => ({ url: `/comments/${id}`, method: 'DELETE' }),
      invalidatesTags: (_r, _e, { issueId }) => [{ type: 'Comment', id: issueId }],
    }),
  }),
});

export const {
  useGetCommentsQuery,
  useCreateCommentMutation,
  useUpdateCommentMutation,
  useDeleteCommentMutation,
} = commentsApi;
