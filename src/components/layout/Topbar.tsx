'use client';

import { useState, useRef, useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { Plus } from 'lucide-react';
import { useAppSelector, useAppDispatch } from '@/lib/hooks';
import { selectCurrentUser } from '@/features/auth/authSlice';
import { setCreateIssueOpen } from '@/features/ui/uiSlice';
import { useLogoutMutation } from '@/features/auth/authApi';
import { NotificationBell } from '@/components/notifications/NotificationBell';

function getPageName(pathname: string): string {
  const segment = pathname.split('/').filter(Boolean)[0] ?? '';
  return segment.charAt(0).toUpperCase() + segment.slice(1);
}

function getInitials(name: string) {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

export function Topbar() {
  const pathname = usePathname();
  const router = useRouter();
  const dispatch = useAppDispatch();
  const user = useAppSelector(selectCurrentUser);
  const [logout] = useLogoutMutation();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const pageName = getPageName(pathname);

  // Close dropdown on outside click
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const handleSignOut = async () => {
    try {
      await logout().unwrap();
    } catch {
      // ignore — clearCredentials fires regardless via onQueryStarted
    } finally {
      router.push('/login');
    }
  };

  return (
    <header
      className="flex h-[46px] shrink-0 items-center justify-between bg-white px-4"
      style={{ borderBottom: 'var(--border-width-thin) solid #e5e7eb' }}
    >
      {/* Breadcrumb */}
      <span className="text-[12px] text-gray-400">
        PulseApp {pageName && <span className="text-gray-400">/ {pageName}</span>}
      </span>

      {/* Right side */}
      <div className="flex items-center gap-3">
        {/* Create button */}
        <button
          onClick={() => dispatch(setCreateIssueOpen(true))}
          className="flex items-center gap-1.5 rounded-[var(--radius-component)] bg-brand px-3 py-1.5 text-[12px] font-medium text-white transition-colors hover:bg-brand-dark"
        >
          <Plus size={13} />
          Create
        </button>

        <NotificationBell />

        {/* User avatar + dropdown */}
        {user && (
          <div className="relative" ref={dropdownRef}>
            <button
              onClick={() => setDropdownOpen((v) => !v)}
              className="flex h-8 w-8 items-center justify-center rounded-full bg-brand text-[11px] font-semibold text-white"
            >
              {getInitials(user.name)}
            </button>

            {dropdownOpen && (
              <div
                className="absolute right-0 top-10 z-50 w-44 overflow-hidden rounded-[var(--radius-component)] bg-white shadow-lg"
                style={{ border: 'var(--border-width-thin) solid #e5e7eb' }}
              >
                <button
                  className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50"
                  onClick={() => { setDropdownOpen(false); router.push('/profile'); }}
                >
                  Profile
                </button>
                <button
                  className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50"
                  onClick={() => { setDropdownOpen(false); router.push('/settings'); }}
                >
                  Settings
                </button>
                <div className="my-1 h-px bg-gray-100" />
                <button
                  className="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-gray-50"
                  onClick={handleSignOut}
                >
                  Sign out
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  );
}
