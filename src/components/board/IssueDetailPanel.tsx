'use client';

import { useState, useRef } from 'react';
import { X } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@/lib/hooks';
import { selectSelectedIssueId, setSelectedIssue } from '@/features/issues/issuesSlice';
import { useGetIssueQuery, useUpdateIssueMutation } from '@/features/issues/issuesApi';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { PriorityBadge } from '@/components/ui/PriorityBadge';
import { LabelTag } from '@/components/ui/LabelTag';
import { CommentThread } from '@/components/comments/CommentThread';
import toast from 'react-hot-toast';

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-[10px] font-medium uppercase tracking-wide text-gray-400">
        {label}
      </span>
      <div className="text-[12px] text-gray-700">{children}</div>
    </div>
  );
}

function getInitials(name: string) {
  return name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2);
}

export function IssueDetailPanel() {
  const dispatch = useAppDispatch();
  const selectedIssueId = useAppSelector(selectSelectedIssueId);
  const { data: issue, isLoading } = useGetIssueQuery(selectedIssueId!, {
    skip: !selectedIssueId,
  });
  const [updateIssue, { isLoading: isSaving }] = useUpdateIssueMutation();

  const [editingTitle, setEditingTitle] = useState(false);
  const [titleDraft, setTitleDraft] = useState('');
  const [editingDesc, setEditingDesc] = useState(false);
  const [descDraft, setDescDraft] = useState('');
  const titleInputRef = useRef<HTMLInputElement>(null);

  const handleClose = () => dispatch(setSelectedIssue(null));

  const handleTitleClick = () => {
    if (!issue) return;
    setTitleDraft(issue.title);
    setEditingTitle(true);
    setTimeout(() => titleInputRef.current?.focus(), 0);
  };

  const handleTitleBlur = async () => {
    setEditingTitle(false);
    if (!issue || titleDraft === issue.title || !titleDraft.trim()) return;
    try {
      await updateIssue({ id: issue.id, body: { title: titleDraft } }).unwrap();
    } catch {
      toast.error('Failed to update title');
    }
  };

  const handleDescBlur = async () => {
    setEditingDesc(false);
    if (!issue || descDraft === (issue.description ?? '')) return;
    try {
      await updateIssue({ id: issue.id, body: { description: descDraft } }).unwrap();
    } catch {
      toast.error('Failed to update description');
    }
  };

  return (
    <div
      className={`absolute right-0 top-0 z-30 flex h-full w-[300px] flex-col border-l border-gray-200 bg-white shadow-lg transition-transform duration-200 ${
        selectedIssueId ? 'translate-x-0' : 'translate-x-full'
      }`}
    >
      {/* Header */}
      <div className="flex items-center justify-between border-b border-gray-100 px-3 py-2.5">
        <span className="font-mono text-[11px] text-brand">
          #{issue?.id.slice(0, 8) ?? '—'}
        </span>
        <button
          onClick={handleClose}
          className="flex h-6 w-6 items-center justify-center rounded text-gray-400 hover:bg-gray-100"
        >
          <X size={14} />
        </button>
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto px-3 py-3">
        {isLoading ? (
          <div className="space-y-2">
            <div className="h-4 w-full rounded bg-gray-100" />
            <div className="h-4 w-3/4 rounded bg-gray-100" />
          </div>
        ) : issue ? (
          <div className="flex flex-col gap-4">
            {/* Title */}
            <div>
              {editingTitle ? (
                <input
                  ref={titleInputRef}
                  value={titleDraft}
                  onChange={(e) => setTitleDraft(e.target.value)}
                  onBlur={handleTitleBlur}
                  onKeyDown={(e) => e.key === 'Enter' && titleInputRef.current?.blur()}
                  className="w-full border-b border-brand bg-transparent text-[15px] font-medium text-gray-900 outline-none"
                />
              ) : (
                <p
                  onClick={handleTitleClick}
                  className="cursor-text text-[15px] font-medium text-gray-900 hover:opacity-75"
                >
                  {isSaving ? <span className="opacity-50">{issue.title}</span> : issue.title}
                </p>
              )}
            </div>

            {/* Status + priority */}
            <div className="flex flex-wrap gap-2">
              <StatusBadge status={issue.status} />
              <PriorityBadge priority={issue.priority} />
            </div>

            {/* Field grid */}
            <div className="grid grid-cols-2 gap-3">
              <Field label="Assignee">
                {issue.assignee ? (
                  <div className="flex items-center gap-1.5">
                    <div className="flex h-4 w-4 items-center justify-center rounded-full bg-brand text-[8px] font-semibold text-white">
                      {getInitials(issue.assignee.name)}
                    </div>
                    <span>{issue.assignee.name}</span>
                  </div>
                ) : (
                  <span className="text-gray-400">Unassigned</span>
                )}
              </Field>
              <Field label="Reporter">
                {issue.reporter ? (
                  <div className="flex items-center gap-1.5">
                    <div className="flex h-4 w-4 items-center justify-center rounded-full bg-gray-300 text-[8px] font-semibold text-white">
                      {getInitials(issue.reporter.name)}
                    </div>
                    <span>{issue.reporter.name}</span>
                  </div>
                ) : (
                  <span className="text-gray-400">—</span>
                )}
              </Field>
              <Field label="Story pts">
                {issue.storyPoints ?? <span className="text-gray-400">—</span>}
              </Field>
              <Field label="Position">
                <span className="font-mono text-[11px]">{issue.position.toFixed(6)}</span>
              </Field>
              <Field label="Labels">
                {issue.labels.length > 0 ? (
                  <div className="flex flex-wrap gap-1">
                    {issue.labels.map(({ label }) => (
                      <LabelTag key={label.id} label={label} />
                    ))}
                  </div>
                ) : (
                  <span className="text-gray-400">—</span>
                )}
              </Field>
              <Field label="Due date">
                {issue.dueDate
                  ? new Date(issue.dueDate).toLocaleDateString()
                  : <span className="text-gray-400">—</span>}
              </Field>
            </div>

            {/* Description */}
            <div>
              <span className="mb-1 block text-[10px] font-medium uppercase tracking-wide text-gray-400">
                Description
              </span>
              {editingDesc ? (
                <textarea
                  value={descDraft}
                  onChange={(e) => setDescDraft(e.target.value)}
                  onBlur={handleDescBlur}
                  rows={4}
                  className="w-full resize-none rounded border border-brand bg-transparent p-1 text-[12px] text-gray-700 outline-none"
                />
              ) : (
                <p
                  onClick={() => {
                    setDescDraft(issue.description ?? '');
                    setEditingDesc(true);
                  }}
                  className="cursor-text whitespace-pre-wrap text-[12px] text-gray-600 hover:opacity-75"
                >
                  {issue.description || (
                    <span className="text-gray-300">Add description…</span>
                  )}
                </p>
              )}
            </div>

            {/* Subtasks */}
            <div>
              <span className="mb-1 block text-[10px] font-medium uppercase tracking-wide text-gray-400">
                Subtasks ({issue._count.children})
              </span>
              <p className="text-[11px] text-gray-400">
                Subtask list available in Phase 3.
              </p>
            </div>

            {/* Comments + Activity */}
            <CommentThread issueId={issue.id} />
          </div>
        ) : null}
      </div>
    </div>
  );
}
