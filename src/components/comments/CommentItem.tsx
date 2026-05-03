'use client';

import { useState } from 'react';
import { formatDistanceToNow } from 'date-fns';
import toast from 'react-hot-toast';
import { useAppSelector } from '@/lib/hooks';
import { selectCurrentUser } from '@/features/auth/authSlice';
import { useUpdateCommentMutation, useDeleteCommentMutation } from '@/features/comments/commentsApi';
import type { Comment } from '@/types/auth';

function getInitials(name: string) {
  return name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2);
}

export function CommentItem({ comment, issueId }: { comment: Comment; issueId: string }) {
  const currentUser = useAppSelector(selectCurrentUser);
  const isOwn = currentUser?.id === comment.authorId;
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(comment.body);
  const [updateComment, { isLoading: saving }] = useUpdateCommentMutation();
  const [deleteComment] = useDeleteCommentMutation();

  const saveEdit = async () => {
    if (!draft.trim() || draft === comment.body) { setEditing(false); return; }
    try {
      await updateComment({ id: comment.id, issueId, body: draft }).unwrap();
      setEditing(false);
    } catch { toast.error('Failed to update comment'); }
  };

  const handleDelete = async () => {
    if (!confirm('Delete this comment?')) return;
    try { await deleteComment({ id: comment.id, issueId }).unwrap(); }
    catch { toast.error('Failed to delete comment'); }
  };

  return (
    <div className="flex items-start gap-2">
      <div className="flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full bg-gray-300 text-[9px] font-semibold text-white">
        {getInitials(comment.author.name)}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-baseline gap-2">
          <span className="text-[11px] font-medium text-gray-800">{comment.author.name}</span>
          <span className="text-[10px] text-gray-400">
            {formatDistanceToNow(new Date(comment.createdAt), { addSuffix: true })}
          </span>
          {comment.isEdited && (
            <span className="text-[10px] text-gray-400">(edited)</span>
          )}
        </div>

        {editing ? (
          <div className="mt-1">
            <textarea
              autoFocus
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              rows={2}
              className="w-full resize-none rounded border border-brand px-2 py-1 text-[12px] outline-none"
            />
            <div className="mt-1 flex gap-2">
              <button
                onClick={saveEdit}
                disabled={saving}
                className="text-[11px] font-medium text-brand hover:underline disabled:opacity-60"
              >
                Save
              </button>
              <button onClick={() => setEditing(false)} className="text-[11px] text-gray-400 hover:underline">
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <p className="mt-0.5 whitespace-pre-wrap text-[12px] leading-relaxed text-gray-700">
            {comment.body}
          </p>
        )}

        {isOwn && !editing && (
          <div className="mt-0.5 flex gap-2">
            <button onClick={() => setEditing(true)} className="text-[10px] text-gray-400 hover:text-gray-600">
              Edit
            </button>
            <button onClick={handleDelete} className="text-[10px] text-red-400 hover:text-red-600">
              Delete
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
