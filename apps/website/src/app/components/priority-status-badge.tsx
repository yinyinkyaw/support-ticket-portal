import { Badge } from '@workspace/ui/components/badge';
import type { Ticket } from '@/lib/api/types';

/** Matches `App\Enums\PriorityEnum` in the API. */
export const PRIORITY_VALUES = ['low', 'normal', 'high'] as const;

export type Priority = (typeof PRIORITY_VALUES)[number];

function isPriority(value: string | null | undefined): value is Priority {
  return PRIORITY_VALUES.includes(value as Priority);
}

function formatPriorityLabel(priority: Priority): string {
  return priority.charAt(0).toUpperCase() + priority.slice(1);
}

type PriorityStatusBadgeProps = {
  priority: Ticket['priority'];
};

export function PriorityStatusBadge({ priority }: PriorityStatusBadgeProps) {
  if (!priority) {
    return '-';
  }
  const resolvedPriority = isPriority(priority) ? priority : 'normal';

  return (
    <Badge variant='status' status={resolvedPriority}>
      {formatPriorityLabel(resolvedPriority)}
    </Badge>
  );
}
