import { Ticket } from './api';

const displayDateFormatter = new Intl.DateTimeFormat('en-US', {
  month: 'long',
  day: 'numeric',
  year: 'numeric',
});

const ticketDateTimeFormatter = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
  hour12: true,
});

const SLA_THRESHOLD_HOURS = {
  low: 72,
  normal: 24,
  high: 8,
} as const;

export function formatTicketDateTime(value: string | Date | null | undefined): string {
  if (!value) {
    return '—';
  }

  const date = value instanceof Date ? value : new Date(value);

  if (Number.isNaN(date.getTime())) {
    return typeof value === 'string' ? value : '—';
  }

  return ticketDateTimeFormatter.format(date);
}

export function formatDisplayDate(value: string | null | undefined): string {
  if (!value) {
    return '—';
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return displayDateFormatter.format(date);
}

export function getSlaDeadline(ticket: Ticket): Date | null {
  if (!ticket.created_at) {
    return null;
  }

  const createdAt = new Date(ticket.created_at);

  if (Number.isNaN(createdAt.getTime())) {
    return null;
  }

  const priority = ticket.priority in SLA_THRESHOLD_HOURS ? ticket.priority : 'normal';
  const thresholdHours = SLA_THRESHOLD_HOURS[priority as keyof typeof SLA_THRESHOLD_HOURS];
  const deadline = new Date(createdAt);
  deadline.setHours(deadline.getHours() + thresholdHours);

  return deadline;
}
