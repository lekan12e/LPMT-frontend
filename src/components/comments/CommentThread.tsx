'use client';

import { useGetCommentsQuery } from '@/features/comments/commentsApi';
import { CommentItem } from './CommentItem';
import { CommentInput } from './CommentInput';

export function CommentThread({ issueId }: { issueId: string }) {
  const { data: comments = [], isLoading } = useGetCommentsQuery(issueId);

  return (
    <div className="flex flex-col gap-3">
      <span className="text-[10px] font-medium uppercase tracking-wide text-gray-400">
        Activity · {comments.length}
      </span>

      {isLoading ? (
        <div className="space-y-2">
          {[1, 2].map((i) => (
            <div key={i} className="flex gap-2">
              <div className="h-5 w-5 rounded-full bg-gray-100" />
              <div className="flex-1 space-y-1">
                <div className="h-2 w-24 rounded bg-gray-100" />
                <div className="h-2 w-full rounded bg-gray-100" />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {comments.map((c) => (
            <CommentItem key={c.id} comment={c} issueId={issueId} />
          ))}
        </div>
      )}

      <CommentInput issueId={issueId} />
    </div>
  );
}
