import { createApi } from '@reduxjs/toolkit/query/react';
import { baseQueryWithReauth } from '@/api/baseQuery';
import type { Channel, Message } from '@/types/team';
import { selectCurrentUser } from '@/features/auth/authSlice';
import { appendMessage } from './channelsSlice';

interface GetMessagesResponse {
  messages: Message[];
  nextCursor: string | null;
}

export const channelsApi = createApi({
  reducerPath: 'channelsApi',
  baseQuery: baseQueryWithReauth,
  tagTypes: ['Channel', 'Message'],
  endpoints: (builder) => ({
    getChannels: builder.query<Channel[], string>({
      query: (teamId) => `/teams/${teamId}/channels`,
      providesTags: [{ type: 'Channel', id: 'LIST' }],
    }),

    getMessages: builder.query<GetMessagesResponse, { channelId: string; before?: string }>({
      query: ({ channelId, before }) =>
        `/channels/${channelId}/messages?limit=50${before ? `&before=${before}` : ''}`,
      providesTags: (_r, _e, { channelId }) => [{ type: 'Message', id: channelId }],
    }),

    sendMessage: builder.mutation<Message, { channelId: string; content: string }>({
      query: ({ channelId, content }) => ({
        url: `/channels/${channelId}/messages`,
        method: 'POST',
        body: { content },
      }),
      async onQueryStarted({ channelId, content }, { dispatch, getState, queryFulfilled }) {
        const user = selectCurrentUser(getState() as Parameters<typeof selectCurrentUser>[0]);
        const tempMsg: Message = {
          id: `temp-${Date.now()}`,
          channelId,
          authorId: user?.id ?? '',
          author: user ?? { id: '', name: 'You', email: '', timezone: '', status: 'active', email_verified: true },
          content,
          reactions: [],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          isEdited: false,
        };
        dispatch(appendMessage({ channelId, message: tempMsg }));
        try {
          const { data } = await queryFulfilled;
          dispatch(appendMessage({ channelId, message: data }));
        } catch { /* optimistic stays until next fetch */ }
      },
    }),

    addReaction: builder.mutation<void, { messageId: string; emoji: string }>({
      query: ({ messageId, emoji }) => ({
        url: `/messages/${messageId}/reactions`,
        method: 'POST',
        body: { emoji },
      }),
    }),

    removeReaction: builder.mutation<void, { messageId: string; emoji: string }>({
      query: ({ messageId, emoji }) => ({
        url: `/messages/${messageId}/reactions/${emoji}`,
        method: 'DELETE',
      }),
    }),
  }),
});

export const {
  useGetChannelsQuery,
  useGetMessagesQuery,
  useSendMessageMutation,
  useAddReactionMutation,
  useRemoveReactionMutation,
} = channelsApi;
