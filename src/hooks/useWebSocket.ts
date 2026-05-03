'use client';

import { useEffect, useRef, useState } from 'react';
import { io, type Socket } from 'socket.io-client';
import toast from 'react-hot-toast';
import { useAppDispatch, useAppSelector } from '@/lib/hooks';
import { selectCurrentUser } from '@/features/auth/authSlice';
import { selectIsDragging, moveIssueOptimistic, setBoardIssues, selectBoardIssues } from '@/features/issues/issuesSlice';
import { addNotification, incrementUnreadCount } from '@/features/notifications/notificationsSlice';
import { appendMessage } from '@/features/channels/channelsSlice';
import { issuesApi } from '@/features/issues/issuesApi';
import { sprintsApi } from '@/features/sprints/sprintsApi';
import { commentsApi } from '@/features/comments/commentsApi';
import type { Issue, IssueStatus } from '@/types/issue';
import type { Sprint } from '@/types/sprint';
import type { Notification } from '@/types/notification';
import type { Message } from '@/types/team';

// Module-level socket — shared across component remounts
let socketInstance: Socket | null = null;

export function getSocket(): Socket | null {
  return socketInstance;
}

const NOTIFICATION_LABELS: Record<string, string> = {
  issue_assigned: 'Issue assigned to you',
  issue_commented: 'New comment on your issue',
  role_changed: 'Your role was changed',
  project_member_added: 'Added to a project',
};

export function useWebSocket(projectId?: string) {
  const dispatch = useAppDispatch();
  const user = useAppSelector(selectCurrentUser);
  const isDragging = useAppSelector(selectIsDragging);
  const boardIssues = useAppSelector(selectBoardIssues);
  const [isConnected, setIsConnected] = useState(false);

  // Keep refs current for use inside stable event handlers
  const isDraggingRef = useRef(isDragging);
  const boardIssuesRef = useRef(boardIssues);
  const projectIdRef = useRef(projectId);
  useEffect(() => { isDraggingRef.current = isDragging; });
  useEffect(() => { boardIssuesRef.current = boardIssues; });
  useEffect(() => { projectIdRef.current = projectId; });

  useEffect(() => {
    if (!process.env.NEXT_PUBLIC_WS_URL) return;

    // Reuse existing connection
    if (!socketInstance) {
      socketInstance = io(process.env.NEXT_PUBLIC_WS_URL, {
        withCredentials: true,
        transports: ['websocket'],
        reconnection: true,
        reconnectionDelay: 1000,
        reconnectionAttempts: 5,
      });
    }

    const socket = socketInstance;

    socket.on('connect', () => {
      setIsConnected(true);
      if (projectIdRef.current) socket.emit('join:project', { projectId: projectIdRef.current });
      if (user?.id) socket.emit('join:user', { userId: user.id });
    });

    socket.on('disconnect', () => setIsConnected(false));

    socket.on('issue:updated', (payload: Issue) => {
      if (!isDraggingRef.current) {
        const updated = boardIssuesRef.current.map((i) => (i.id === payload.id ? payload : i));
        dispatch(setBoardIssues(updated));
        dispatch(issuesApi.util.invalidateTags([{ type: 'Issue', id: payload.id }]));
      }
    });

    socket.on('issue:moved', (payload: { id: string; status: IssueStatus; position: number; movedBy: string }) => {
      if (payload.movedBy !== user?.id) {
        dispatch(moveIssueOptimistic({
          issueId: payload.id,
          newStatus: payload.status,
          newPosition: payload.position,
        }));
      }
    });

    socket.on('sprint:updated', (_payload: Sprint) => {
      dispatch(sprintsApi.util.invalidateTags(['Sprint']));
    });

    socket.on('notification:new', (payload: Notification) => {
      dispatch(addNotification(payload));
      dispatch(incrementUnreadCount());
      toast(NOTIFICATION_LABELS[payload.type] ?? 'New notification', {
        icon: '🔔',
        duration: 4000,
      });
    });

    socket.on('comment:created', (payload: { issueId: string }) => {
      dispatch(commentsApi.util.invalidateTags([{ type: 'Comment', id: payload.issueId }]));
    });

    socket.on('message:created', (payload: Message) => {
      dispatch(appendMessage({ channelId: payload.channelId, message: payload }));
    });

    return () => {
      socket.off('connect');
      socket.off('disconnect');
      socket.off('issue:updated');
      socket.off('issue:moved');
      socket.off('sprint:updated');
      socket.off('notification:new');
      socket.off('comment:created');
      socket.off('message:created');
    };
  }, [dispatch, user?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  // Join/leave project room when projectId changes
  useEffect(() => {
    if (socketInstance?.connected && projectId) {
      socketInstance.emit('join:project', { projectId });
    }
  }, [projectId]);

  return { socket: socketInstance, isConnected };
}
