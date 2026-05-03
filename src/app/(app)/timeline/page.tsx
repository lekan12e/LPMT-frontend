'use client';

import { TimelineView } from '@/components/timeline/TimelineView';

const PROJECT_ID = process.env.NEXT_PUBLIC_DEFAULT_PROJECT_ID ?? '';

export default function TimelinePage() {
  return <TimelineView projectId={PROJECT_ID} />;
}
