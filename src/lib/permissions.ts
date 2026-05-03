import type { Permission } from '@/types/auth';

export function can(
  action: keyof Permission,
  role: Permission | null | undefined,
): boolean {
  if (!role) return false;
  return role[action] === true;
}
