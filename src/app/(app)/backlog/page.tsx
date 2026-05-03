'use client';

import { BacklogList } from '@/components/backlog/BacklogList';

const PROJECT_ID = process.env.NEXT_PUBLIC_DEFAULT_PROJECT_ID ?? '';

export default function BacklogPage() {
  return <BacklogList projectId={PROJECT_ID} />;
}
