'use client';

import { Bell } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@/lib/hooks';
import { toggleDropdown, selectIsDropdownOpen } from '@/features/notifications/notificationsSlice';
import { useNotifications } from '@/hooks/useNotifications';
import { NotificationDropdown } from './NotificationDropdown';

export function NotificationBell() {
  const dispatch = useAppDispatch();
  const isOpen = useAppSelector(selectIsDropdownOpen);
  const { unreadCount } = useNotifications();

  const display = unreadCount > 99 ? '99+' : String(unreadCount);

  return (
    <div className="relative">
      <button
        onClick={() => dispatch(toggleDropdown())}
        className="relative flex h-8 w-8 items-center justify-center rounded-[var(--radius-component)] text-gray-400 hover:bg-gray-100 hover:text-gray-600"
        aria-label="Notifications"
      >
        <Bell size={16} />
        {unreadCount > 0 && (
          <span className="absolute right-0.5 top-0.5 flex min-w-[14px] items-center justify-center rounded-full bg-red-500 px-0.5 text-[8px] font-bold text-white leading-none h-3.5">
            {display}
          </span>
        )}
      </button>

      {isOpen && <NotificationDropdown />}
    </div>
  );
}
