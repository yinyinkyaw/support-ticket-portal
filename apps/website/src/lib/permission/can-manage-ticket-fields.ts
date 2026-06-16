import type { MeUser } from '@/lib/api';

export function canManageTicketFields(user: MeUser): boolean {
  return !user.organisation || user.role === 'agent';
}
