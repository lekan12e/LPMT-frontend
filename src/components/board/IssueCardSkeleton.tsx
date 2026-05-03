'use client';

export function IssueCardSkeleton() {
  return (
    <div
      className="flex w-full flex-col gap-2 rounded-[var(--radius-component)] bg-white p-2.5"
      style={{ border: '0.5px solid #e5e7eb', minHeight: '85px' }}
    >
      <div className="h-2 w-16 rounded bg-gray-100" />
      <div className="h-2.5 w-full rounded bg-gray-100" />
      <div className="h-2.5 w-4/5 rounded bg-gray-100" />
      <div className="mt-1 flex gap-2">
        <div className="h-2 w-8 rounded bg-gray-100" />
        <div className="h-2 w-10 rounded bg-gray-100" />
        <div className="ml-auto h-4 w-4 rounded-full bg-gray-100" />
      </div>
    </div>
  );
}
