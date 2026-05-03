'use client';

import { useState, useRef } from 'react';
import { Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAppSelector } from '@/lib/hooks';
import { selectCurrentUser } from '@/features/auth/authSlice';
import { useCreateCommentMutation } from '@/features/comments/commentsApi';

function getInitials(name: string) {
  return name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2);
}

export function CommentInput({ issueId }: { issueId: string }) {
  const [body, setBody] = useState('');
  const user = useAppSelector(selectCurrentUser);
  const [createComment, { isLoading }] = useCreateCommentMutation();
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const submit = async () => {
    const trimmed = body.trim();
    if (!trimmed || isLoading) return;
    try {
      await createComment({ issueId, body: trimmed }).unwrap();
      setBody('');
    } catch {
      toast.error('Failed to post comment');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') submit();
  };

  return (
    <div className="flex items-start gap-2">
      {user && (
        <div className="flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full bg-brand text-[9px] font-semibold text-white">
          {getInitials(user.name)}
        </div>
      )}
      <div className="flex-1">
        <textarea
          ref={textareaRef}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Add a comment… (⌘+Enter to submit)"
          rows={1}
          className="w-full resize-none rounded-[var(--radius-component)] border border-gray-200 px-2.5 py-1.5 text-[12px] text-gray-700 outline-none focus:border-brand focus:ring-1 focus:ring-brand"
          style={{ minHeight: '32px', maxHeight: '96px' }}
          onInput={(e) => {
            const el = e.currentTarget;
            el.style.height = 'auto';
            el.style.height = `${el.scrollHeight}px`;
          }}
        />
        {body.trim() && (
          <button
            onClick={submit}
            disabled={isLoading}
            className="mt-1.5 flex items-center gap-1.5 rounded-[var(--radius-component)] bg-brand px-3 py-1 text-[11px] font-medium text-white disabled:opacity-60"
          >
            {isLoading && <Loader2 size={10} className="animate-spin" />}
            Save
          </button>
        )}
      </div>
    </div>
  );
}
