import { configureStore } from '@reduxjs/toolkit';
import { authApi } from '@/features/auth/authApi';
import { projectsApi } from '@/features/projects/projectsApi';
import { sprintsApi } from '@/features/sprints/sprintsApi';
import { issuesApi } from '@/features/issues/issuesApi';
import { commentsApi } from '@/features/comments/commentsApi';
import { notificationsApi } from '@/features/notifications/notificationsApi';
import { membersApi } from '@/features/members/membersApi';
import { channelsApi } from '@/features/channels/channelsApi';
import { teamsApi } from '@/features/teams/teamsApi';
import authReducer from '@/features/auth/authSlice';
import uiReducer from '@/features/ui/uiSlice';
import issuesReducer from '@/features/issues/issuesSlice';
import notificationsReducer from '@/features/notifications/notificationsSlice';
import channelsReducer from '@/features/channels/channelsSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    ui: uiReducer,
    issues: issuesReducer,
    notifications: notificationsReducer,
    channels: channelsReducer,
    [authApi.reducerPath]: authApi.reducer,
    [projectsApi.reducerPath]: projectsApi.reducer,
    [sprintsApi.reducerPath]: sprintsApi.reducer,
    [issuesApi.reducerPath]: issuesApi.reducer,
    [commentsApi.reducerPath]: commentsApi.reducer,
    [notificationsApi.reducerPath]: notificationsApi.reducer,
    [membersApi.reducerPath]: membersApi.reducer,
    [channelsApi.reducerPath]: channelsApi.reducer,
    [teamsApi.reducerPath]: teamsApi.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware()
      .concat(authApi.middleware)
      .concat(projectsApi.middleware)
      .concat(sprintsApi.middleware)
      .concat(issuesApi.middleware)
      .concat(commentsApi.middleware)
      .concat(notificationsApi.middleware)
      .concat(membersApi.middleware)
      .concat(channelsApi.middleware)
      .concat(teamsApi.middleware),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
