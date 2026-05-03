'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutGrid,
  AlignLeft,
  Clock,
  TrendingUp,
  Users,
  MessageSquare,
  Settings,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@/lib/hooks';
import { toggleSidebar, selectSidebarExpanded } from '@/features/ui/uiSlice';
import { selectCurrentUser } from '@/features/auth/authSlice';

const NAV_ITEMS = [
  { href: '/board',    icon: LayoutGrid,    label: 'Board' },
  { href: '/backlog',  icon: AlignLeft,     label: 'Backlog' },
  { href: '/timeline', icon: Clock,         label: 'Timeline' },
  { href: '/reports',  icon: TrendingUp,    label: 'Reports' },
];

const SECONDARY_ITEMS = [
  { href: '/members',  icon: Users,         label: 'Members' },
  { href: '/channels', icon: MessageSquare, label: 'Channels' },
];

function getInitials(name: string) {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

export function Sidebar() {
  const dispatch = useAppDispatch();
  const expanded = useAppSelector(selectSidebarExpanded);
  const user = useAppSelector(selectCurrentUser);
  const pathname = usePathname();

  return (
    <aside
      className="flex h-full flex-col border-r border-gray-200 bg-white transition-all duration-200 ease-in-out"
      style={{ width: expanded ? '220px' : '52px' }}
    >
      {/* Toggle button */}
      <div className="flex h-[46px] items-center justify-end border-b border-gray-100 px-2">
        <button
          onClick={() => dispatch(toggleSidebar())}
          title={expanded ? 'Collapse sidebar' : 'Expand sidebar'}
          className="flex h-7 w-7 items-center justify-center rounded-[var(--radius-component)] text-gray-400 hover:bg-gray-100 hover:text-gray-600"
        >
          {expanded ? <ChevronLeft size={16} /> : <ChevronRight size={16} />}
        </button>
      </div>

      {/* Primary nav */}
      <nav className="flex flex-1 flex-col gap-0.5 overflow-y-auto p-2">
        {NAV_ITEMS.map(({ href, icon: Icon, label }) => {
          const active = pathname === href || pathname.startsWith(href + '/');
          return (
            <Link
              key={href}
              href={href}
              title={expanded ? undefined : label}
              className={`flex h-9 items-center gap-3 rounded-[var(--radius-component)] px-2 text-sm transition-colors ${
                active
                  ? 'bg-brand-light text-brand font-medium'
                  : 'text-gray-500 hover:bg-gray-100 hover:text-gray-700'
              }`}
            >
              <Icon size={16} className="shrink-0" />
              {expanded && <span className="truncate">{label}</span>}
            </Link>
          );
        })}

        <div className="my-1 h-px bg-gray-100" />

        {SECONDARY_ITEMS.map(({ href, icon: Icon, label }) => {
          const active = pathname === href || pathname.startsWith(href + '/');
          return (
            <Link
              key={href}
              href={href}
              title={expanded ? undefined : label}
              className={`flex h-9 items-center gap-3 rounded-[var(--radius-component)] px-2 text-sm transition-colors ${
                active
                  ? 'bg-brand-light text-brand font-medium'
                  : 'text-gray-500 hover:bg-gray-100 hover:text-gray-700'
              }`}
            >
              <Icon size={16} className="shrink-0" />
              {expanded && <span className="truncate">{label}</span>}
            </Link>
          );
        })}
      </nav>

      {/* Bottom: settings + user avatar */}
      <div className="flex flex-col gap-0.5 border-t border-gray-100 p-2">
        <Link
          href="/settings"
          title={expanded ? undefined : 'Settings'}
          className={`flex h-9 items-center gap-3 rounded-[var(--radius-component)] px-2 text-sm transition-colors ${
            pathname.startsWith('/settings')
              ? 'bg-brand-light text-brand font-medium'
              : 'text-gray-500 hover:bg-gray-100 hover:text-gray-700'
          }`}
        >
          <Settings size={16} className="shrink-0" />
          {expanded && <span className="truncate">Settings</span>}
        </Link>

        {user && (
          <div
            title={expanded ? undefined : user.name}
            className="flex h-9 items-center gap-3 px-2"
          >
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand text-[11px] font-semibold text-white">
              {getInitials(user.name)}
            </div>
            {expanded && (
              <span className="truncate text-sm text-gray-700">{user.name}</span>
            )}
          </div>
        )}
      </div>
    </aside>
  );
}
