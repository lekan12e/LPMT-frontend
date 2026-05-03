'use client';

import { MemberList } from '@/components/members/MemberList';

const PROJECT_ID = process.env.NEXT_PUBLIC_DEFAULT_PROJECT_ID ?? '';

export default function MembersPage() {
  return <MemberList projectId={PROJECT_ID} />;
}
