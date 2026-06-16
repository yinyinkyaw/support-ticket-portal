import { Badge } from '@workspace/ui/components/badge';
import type { Ticket } from '@/lib/api/types';

/** Matches `App\Enums\StatusEnum` in the API. */
export const STATUS_VALUES = ['open', 'in-progress', 'resolved', 'closed'] as const;

export type Status = (typeof STATUS_VALUES)[number];

const STATUS_LABELS: Record<Status, string> = {
  open: 'Open',
  'in-progress': 'In progress',
  resolved: 'Resolved',
  closed: 'Closed',
};

function isStatus(value: string | null | undefined): value is Status {
  return STATUS_VALUES.includes(value as Status);
}

export function formatStatusLabel(status: string | null | undefined): string {
  if (status && isStatus(status)) {
    return STATUS_LABELS[status];
  }

  return status ?? 'Open';
}

type StatusBadgeProps = {
  status: Ticket['status'];
};

export function StatusBadge({ status }: StatusBadgeProps) {
  const resolvedStatus = status && isStatus(status) ? status : 'open';

  return <Badge variant='outline'>{STATUS_LABELS[resolvedStatus]}</Badge>;
}
