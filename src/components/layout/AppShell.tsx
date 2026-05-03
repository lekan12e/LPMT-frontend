'use client';

import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';
import { AuthProvider } from '@/components/providers/AuthProvider';
import { useWebSocket } from '@/hooks/useWebSocket';

const DEFAULT_PROJECT_ID = process.env.NEXT_PUBLIC_DEFAULT_PROJECT_ID;

function AppShellInner({ children }: { children: React.ReactNode }) {
  // Initialize the global WebSocket connection once per session.
  useWebSocket(DEFAULT_PROJECT_ID);

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      <div className="flex flex-1 flex-col overflow-hidden">
        <Topbar />
        <main className="flex-1 overflow-auto bg-gray-50">{children}</main>
      </div>
    </div>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      <AppShellInner>{children}</AppShellInner>
    </AuthProvider>
  );
}
