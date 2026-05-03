import { createApi } from '@reduxjs/toolkit/query/react';
import { baseQueryWithReauth } from '@/api/baseQuery';
import type { Notification } from '@/types/notification';
import { setNotifications, markAllRead, markRead } from './notificationsSlice';

export const notificationsApi = createApi({
  reducerPath: 'notificationsApi',
  baseQuery: baseQueryWithReauth,
  tagTypes: ['Notification'],
  endpoints: (builder) => ({
    getNotifications: builder.query<Notification[], void>({
      query: () => '/notifications?limit=20',
      providesTags: [{ type: 'Notification', id: 'LIST' }],
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          dispatch(setNotifications(data));
        } catch { /* no-op */ }
      },
    }),

    getUnreadCount: builder.query<{ count: number }, void>({
      query: () => '/notifications/unread-count',
    }),

    markAllRead: builder.mutation<void, void>({
      query: () => ({ url: '/notifications/read-all', method: 'PATCH' }),
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        dispatch(markAllRead());
        try {
          await queryFulfilled;
        } catch {
          // rollback not critical — count will resync on next poll
        }
      },
    }),

    markRead: builder.mutation<void, string>({
      query: (id) => ({ url: `/notifications/${id}/read`, method: 'PATCH' }),
      async onQueryStarted(id, { dispatch, queryFulfilled }) {
        dispatch(markRead(id));
        try {
          await queryFulfilled;
        } catch { /* no-op */ }
      },
    }),
  }),
});

export const {
  useGetNotificationsQuery,
  useGetUnreadCountQuery,
  useMarkAllReadMutation,
  useMarkReadMutation,
} = notificationsApi;
