'use client';

import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Loader2, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAppDispatch, useAppSelector } from '@/lib/hooks';
import {
  selectCreateIssueOpen,
  setCreateIssueOpen,
} from '@/features/ui/uiSlice';
import {
  addOptimisticIssue,
  removeOptimisticIssue,
  selectBoardIssues,
} from '@/features/issues/issuesSlice';
import { useCreateIssueMutation } from '@/features/issues/issuesApi';
import { useGetSprintsQuery } from '@/features/sprints/sprintsApi';
import { useGetProjectMembersQuery, useGetProjectQuery } from '@/features/projects/projectsApi';
import { IssueForm, type IssueFormValues } from './IssueForm';
import type { Issue } from '@/types/issue';

const createIssueSchema = z.object({
  title: z.string().min(1, 'Title is required').max(255),
  description: z.string().optional(),
  type: z.enum(['task', 'story', 'bug', 'epic', 'subtask']),
  priority: z.enum(['critical', 'high', 'medium', 'low']),
  assigneeId: z.string().optional(),
  storyPoints: z.number().int().min(0).max(100).optional(),
  sprintId: z.string().optional(),
});

interface CreateIssueModalProps {
  projectId: string;
}

export function CreateIssueModal({ projectId }: CreateIssueModalProps) {
  const dispatch = useAppDispatch();
  const open = useAppSelector(selectCreateIssueOpen);
  const boardIssues = useAppSelector(selectBoardIssues);

  const { data: project } = useGetProjectQuery(projectId, { skip: !projectId });
  const { data: members = [] } = useGetProjectMembersQuery(projectId, { skip: !projectId });
  const { data: sprints = [] } = useGetSprintsQuery(projectId, { skip: !projectId });
  const [createIssue, { isLoading }] = useCreateIssueMutation();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<IssueFormValues>({
    resolver: zodResolver(createIssueSchema),
    defaultValues: { type: 'task', priority: 'medium' },
  });

  const close = () => {
    dispatch(setCreateIssueOpen(false));
    reset();
  };

  // 'C' keyboard shortcut
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement).tagName;
      const inInput = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
      if (e.key === 'c' && !e.metaKey && !e.ctrlKey && !inInput) {
        dispatch(setCreateIssueOpen(true));
      }
      if (e.key === 'Escape') close();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  });

  const onSubmit = async (values: IssueFormValues) => {
    const tempId = `temp-${Date.now()}`;
    const todoItems = boardIssues.filter((i) => i.status === 'todo');
    const firstPos = todoItems.length > 0
      ? Math.min(...todoItems.map((i) => i.position)) / 2
      : 1.0;

    const tempIssue: Issue = {
      id: tempId,
      title: values.title,
      description: values.description,
      type: values.type,
      priority: values.priority,
      status: 'todo',
      position: firstPos,
      projectId,
      sprintId: values.sprintId || undefined,
      assigneeId: values.assigneeId || undefined,
      storyPoints: values.storyPoints,
      labels: [],
      _count: { comments: 0, attachments: 0, children: 0 },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    dispatch(addOptimisticIssue(tempIssue));
    close();

    try {
      await createIssue({
        projectId,
        title: values.title,
        description: values.description,
        type: values.type,
        priority: values.priority,
        status: 'todo',
        sprintId: values.sprintId || undefined,
        assigneeId: values.assigneeId || undefined,
        storyPoints: values.storyPoints,
      }).unwrap();
      toast.success('Issue created');
    } catch (err: unknown) {
      dispatch(removeOptimisticIssue(tempId));
      const msg = (err as { data?: { message?: string } })?.data?.message ?? 'Failed to create issue';
      toast.error(msg);
    }
  };

  if (typeof document === 'undefined') return null;

  return createPortal(
    <>
      {/* Backdrop */}
      {open && (
        <div
          className="fixed inset-0 z-40 bg-black/30"
          onClick={close}
        />
      )}

      {/* Modal */}
      <div
        className={`fixed left-1/2 top-1/2 z-50 w-full max-w-lg -translate-x-1/2 -translate-y-1/2 rounded-[var(--radius-modal)] bg-white shadow-xl transition-all duration-200 ${
          open ? 'scale-100 opacity-100' : 'pointer-events-none scale-95 opacity-0'
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
          <h2 className="text-[14px] font-medium text-gray-800">Create issue</h2>
          <button
            onClick={close}
            className="flex h-6 w-6 items-center justify-center rounded text-gray-400 hover:bg-gray-100"
          >
            <X size={14} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="max-h-[65vh] overflow-y-auto px-5 py-4">
            <IssueForm
              register={register}
              errors={errors}
              members={members}
              sprints={sprints}
              projectName={project?.name}
            />
          </div>

          {/* Footer */}
          <div className="flex justify-end gap-2 border-t border-gray-100 px-5 py-3">
            <button
              type="button"
              onClick={close}
              className="rounded-[var(--radius-component)] px-4 py-2 text-sm text-gray-600 hover:bg-gray-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="flex items-center gap-2 rounded-[var(--radius-component)] bg-brand px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-brand-dark disabled:opacity-60"
            >
              {isLoading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              Create issue
            </button>
          </div>
        </form>
      </div>
    </>,
    document.body,
  );
}
