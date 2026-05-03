'use client';

import { useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { LayoutGrid, MessageSquare, AtSign, Zap, UserPlus } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { useAppDispatch, useAppSelector } from '@/lib/hooks';
import {
  selectNotifications,
  selectUnreadCount,
  closeDropdown,
} from '@/features/notifications/notificationsSlice';
import { useMarkAllReadMutation, useMarkReadMutation } from '@/features/notifications/notificationsApi';
import type { Notification } from '@/types/notification';

const TYPE_ICON: Record<string, React.ElementType> = {
  issue_assigned:      LayoutGrid,
  issue_commented:     MessageSquare,
  issue_mentioned:     AtSign,
  sprint_started:      Zap,
  sprint_completed:    Zap,
  project_member_added: UserPlus,
};

const TYPE_LABEL: Record<string, string> = {
  issue_assigned:      'Issue assigned to you',
  issue_commented:     'New comment on your issue',
  issue_mentioned:     'You were mentioned',
  sprint_started:      'Sprint started',
  sprint_completed:    'Sprint completed',
  project_member_added: 'Added to project',
  role_changed:        'Your role was changed',
};

function getNav(n: Notification): string {
  if (n.entity_type === 'issue') return `/board?issue=${n.entity_id}`;
  if (n.entity_type === 'sprint') return '/board';
  return '/board';
}

export function NotificationDropdown() {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const notifications = useAppSelector(selectNotifications);
  const unreadCount = useAppSelector(selectUnreadCount);
  const ref = useRef<HTMLDivElement>(null);
  const [markAllRead] = useMarkAllReadMutation();
  const [markRead] = useMarkReadMutation();

  useEffect(() => {
    function handler(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        dispatch(closeDropdown());
      }
    }
    function keyHandler(e: KeyboardEvent) {
      if (e.key === 'Escape') dispatch(closeDropdown());
    }
    document.addEventListener('mousedown', handler);
    document.addEventListener('keydown', keyHandler);
    return () => {
      document.removeEventListener('mousedown', handler);
      document.removeEventListener('keydown', keyHandler);
    };
  }, [dispatch]);

  const handleClick = (n: Notification) => {
    if (!n.isRead) markRead(n.id);
    dispatch(closeDropdown());
    router.push(getNav(n));
  };

  return (
    <div
      ref={ref}
      className="absolute right-0 top-full z-50 mt-1 flex w-80 flex-col overflow-hidden rounded-[var(--radius-card)] bg-white shadow-xl"
      style={{ border: '0.5px solid #e5e7eb', maxHeight: '400px' }}
    >
      {/* Header */}
      <div className="flex items-center justify-between border-b border-gray-100 px-4 py-3">
        <span className="text-[13px] font-medium text-gray-800">Notifications</span>
        {unreadCount > 0 && (
          <button
            onClick={() => markAllRead()}
            className="text-[11px] text-brand hover:underline"
          >
            Mark all read
          </button>
        )}
      </div>

      {/* List */}
      <div className="flex-1 overflow-y-auto">
        {notifications.length === 0 ? (
          <div className="flex h-24 items-center justify-center">
            <span className="text-[12px] text-gray-400">No notifications yet</span>
          </div>
        ) : (
          notifications.map((n) => {
            const Icon = TYPE_ICON[n.type] ?? LayoutGrid;
            return (
              <button
                key={n.id}
                onClick={() => handleClick(n)}
                className="flex w-full items-start gap-3 px-4 py-3 text-left transition-colors hover:bg-gray-50"
                style={{
                  borderLeft: n.isRead ? 'none' : '2px solid #534AB7',
                  backgroundColor: n.isRead ? undefined : '#FAFAFE',
                }}
              >
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-light">
                  <Icon size={12} className="text-brand" />
                </span>
                <div className="flex-1 min-w-0">
                  <p className="text-[12px] font-medium text-gray-800 leading-tight">
                    {TYPE_LABEL[n.type] ?? n.type}
                  </p>
                  <p className="mt-0.5 text-[10px] text-gray-400">
                    {formatDistanceToNow(new Date(n.createdAt), { addSuffix: true })}
                  </p>
                </div>
              </button>
            );
          })
        )}
      </div>

      {/* Footer */}
      <div className="border-t border-gray-100 px-4 py-2.5">
        <button
          onClick={() => dispatch(closeDropdown())}
          className="text-[11px] text-brand hover:underline"
        >
          View all notifications
        </button>
      </div>
    </div>
  );
}
