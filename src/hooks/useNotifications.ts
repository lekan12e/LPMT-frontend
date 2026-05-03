'use client';

import { useAppSelector } from '@/lib/hooks';
import { selectNotifications, selectUnreadCount, selectIsDropdownOpen } from '@/features/notifications/notificationsSlice';
import { useGetNotificationsQuery, useGetUnreadCountQuery } from '@/features/notifications/notificationsApi';

export function useNotifications() {
  const notifications = useAppSelector(selectNotifications);
  const unreadCount = useAppSelector(selectUnreadCount);
  const isDropdownOpen = useAppSelector(selectIsDropdownOpen);

  // Fetches and syncs to Redux; poll unread count every 60s
  useGetNotificationsQuery();
  const { data: unreadData } = useGetUnreadCountQuery(undefined, { pollingInterval: 60000 });

  return {
    notifications,
    unreadCount: unreadData?.count ?? unreadCount,
    isDropdownOpen,
  };
}
