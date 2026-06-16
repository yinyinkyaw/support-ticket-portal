import type { MeUser } from '@/lib/api';

export function canCreateTicket(user: MeUser): boolean {
  return Boolean(user.organisation) && user.role === 'client';
}
