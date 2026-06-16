import { Badge } from '@workspace/ui/components/badge';
import type { Ticket } from '@/lib/api/types';

/** Matches `Ticket::slaStatus()` values from the API. */
export const SLA_STATUS_VALUES = ['On Track', 'Due Soon', 'Overdue'] as const;

export type SlaStatus = (typeof SLA_STATUS_VALUES)[number];

const SLA_STATUS_BADGE_KEYS = {
  'On Track': 'on-track',
  'Due Soon': 'due-soon',
  Overdue: 'overdue',
} as const satisfies Record<SlaStatus, 'on-track' | 'due-soon' | 'overdue'>;

const SLA_STATUS_LABELS: Record<SlaStatus, string> = {
  'On Track': 'On track',
  'Due Soon': 'Due Soon',
  Overdue: 'Overdue',
};

function isSlaStatus(value: string | null | undefined): value is SlaStatus {
  return SLA_STATUS_VALUES.includes(value as SlaStatus);
}

type SlaStatusBadgeProps = {
  slaStatus: Ticket['sla_status'];
};

export function SLAStatusBadge({ slaStatus }: SlaStatusBadgeProps) {
  if (!slaStatus) {
    return '-';
  }

  const resolvedStatus = isSlaStatus(slaStatus) ? slaStatus : 'On Track';

  return (
    <Badge variant='sla' slaStatus={SLA_STATUS_BADGE_KEYS[resolvedStatus]}>
      {SLA_STATUS_LABELS[resolvedStatus]}
    </Badge>
  );
}
