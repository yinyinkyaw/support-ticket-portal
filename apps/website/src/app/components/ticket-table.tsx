'use client';

import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from '@workspace/ui/components/table';
import { use, useMemo, useState, useTransition } from 'react';
import { listTickets, updateTicketField } from '@/app/actions/ticket';
import { ListTicketsResponse, type ListTicketsQuery, type Ticket } from '@/app/actions/ticket.types';
import Link from 'next/link';
import { PRIORITY_VALUES, type Priority, PriorityStatusBadge } from '@/app/components/priority-status-badge';
import { PrioritySelect } from '@/app/components/priority-select';
import { STATUS_VALUES, type Status, StatusBadge } from '@/app/components/status-badge';
import { StatusSelect } from '@/app/components/status-select';
import { SLAStatusBadge } from '@/app/components/sla-status-badge';
import { useUser } from '@/app/components/user-provider';
import { canManageTicketFields } from '@/lib/permission/can-manage-ticket-fields';
import { formatTicketDateTime, getSlaDeadline } from '@/lib/format-date';
import { cn } from '@workspace/ui/lib/utils';
import { EmptyTableRow } from './table';
import { Button } from '@workspace/ui/components/button';
import { Field, FieldGroup } from '@workspace/ui/components/field';
import { Loader2 } from 'lucide-react';
import { toast } from '@workspace/ui/components/sonner';

type TicketTableHeader = {
  name: string;
  className?: string;
};

export function TicketTable({
  ticketPromise,
  query,
}: {
  ticketPromise: Promise<ListTicketsResponse>;
  query: ListTicketsQuery;
}) {
  const initialTickets = use(ticketPromise);
  const queryKey = useMemo(() => JSON.stringify(query), [query]);

  return <TicketTableContent key={queryKey} initialTickets={initialTickets} query={query} />;
}

function TicketTableContent({
  initialTickets,
  query,
}: {
  initialTickets: ListTicketsResponse;
  query: ListTicketsQuery;
}) {
  const [additionalTickets, setAdditionalTickets] = useState<Ticket[]>([]);
  const [nextCursor, setNextCursor] = useState<string | null>(() => initialTickets.data?.meta.next_cursor ?? null);
  const [isPending, startTransition] = useTransition();

  const tickets = [...(initialTickets.data?.data ?? []), ...additionalTickets];
  const user = useUser();
  const canManageFields = canManageTicketFields(user);

  const isEmpty = tickets.length === 0;

  const headers: TicketTableHeader[] = [
    {
      name: 'ID',
      className: 'w-[100px]',
    },
    {
      name: 'Created on',
      className: 'w-28',
    },
    ...(canManageFields
      ? [
          {
            name: 'Deadline On',
            className: 'w-28',
          },
        ]
      : []),
    {
      name: 'Title',
      className: 'w-48',
    },
    ...(canManageFields
      ? [
          {
            name: 'Organisation',
            className: 'w-40',
          },
        ]
      : []),
    {
      name: 'Status',
      className: 'w-40',
    },
    {
      name: 'Priority',
      className: 'w-40',
    },
    {
      name: 'SLA Status',
      className: 'w-28',
    },
  ];

  function handleLoadMore() {
    if (!nextCursor) {
      return;
    }

    startTransition(async () => {
      const result = await listTickets({ ...query, cursor: nextCursor });

      if (!result.data) {
        return;
      }

      setAdditionalTickets((currentTickets) => [...currentTickets, ...result.data.data]);
      setNextCursor(result.data.meta.next_cursor);
    });
  }

  return (
    <FieldGroup>
      <Field className='overflow-hidden rounded-md border'>
        <Table className='table-fixed'>
          <TableHeader>
            <TableRow>
              {headers.map((headCol) => (
                <TableHead className={cn(headCol?.className)} key={headCol.name}>
                  {headCol.name}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {isEmpty && <EmptyTableRow columnCount={headers.length} />}
            {tickets.map((ticket) => (
              <TableRow key={ticket.id}>
                <TableCell className='font-medium'>
                  <Link href={`/tickets/${ticket.id}`} className='link-table-cell'>
                    {ticket.id}
                  </Link>
                </TableCell>
                <TableCell>
                  <Link href={`/tickets/${ticket.id}`} className='link-table-cell text-muted-foreground'>
                    {formatTicketDateTime(ticket.created_at)}
                  </Link>
                </TableCell>
                {canManageFields && (
                  <TableCell>
                    <Link href={`/tickets/${ticket.id}`} className='link-table-cell text-muted-foreground'>
                      {formatTicketDateTime(getSlaDeadline(ticket) ?? null)}
                    </Link>
                  </TableCell>
                )}
                <TableCell>
                  <Link href={`/tickets/${ticket.id}`} className='link-table-cell text-pretty'>
                    {ticket.title}
                  </Link>
                </TableCell>
                {canManageFields && (
                  <TableCell>
                    <Link href={`/tickets/${ticket.id}`} className='link-table-cell text-pretty'>
                      {ticket.organisation?.name}
                    </Link>
                  </TableCell>
                )}
                <TableCell>
                  {canManageFields ? (
                    <StatusColumnAction ticket={ticket} />
                  ) : (
                    <Link href={`/tickets/${ticket.id}`} className='link-table-cell'>
                      <StatusBadge status={ticket.status} />
                    </Link>
                  )}
                </TableCell>
                <TableCell>
                  {canManageFields ? (
                    <PriorityColumnAction ticket={ticket} />
                  ) : (
                    <Link href={`/tickets/${ticket.id}`} className='link-table-cell'>
                      <PriorityStatusBadge priority={ticket.priority} />
                    </Link>
                  )}
                </TableCell>

                <TableCell>
                  <Link href={`/tickets/${ticket.id}`} className='link-table-cell'>
                    <SLAStatusBadge slaStatus={ticket.sla_status} />
                  </Link>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Field>
      {nextCursor && (
        <Button variant='secondary' className='w-fit' disabled={isPending} onClick={handleLoadMore}>
          {isPending && <Loader2 className='animate-spin' />}
          Load more
        </Button>
      )}
    </FieldGroup>
  );
}

function StatusColumnAction({ ticket }: { ticket: Ticket }) {
  const status = STATUS_VALUES.includes(ticket.status as Status) ? (ticket.status as Status) : 'open';
  const [updatedStatus, setUpdatedStatus] = useState<Status>(status);
  const [isUpdating, setIsUpdating] = useState(false);

  async function handleChange(newStatus: unknown) {
    if (typeof newStatus !== 'string' || !STATUS_VALUES.includes(newStatus as Status) || newStatus === updatedStatus) {
      return;
    }

    const nextStatus = newStatus as Status;
    setUpdatedStatus(nextStatus);
    setIsUpdating(true);

    try {
      const result = await updateTicketField(ticket.id, { status: nextStatus });

      if (result.error) {
        toast.error(result.error.message);
        setUpdatedStatus(status);
        return;
      }

      const responseStatus = result.data.data.status;
      setUpdatedStatus(STATUS_VALUES.includes(responseStatus as Status) ? (responseStatus as Status) : nextStatus);
      toast.success('Update Ticket Status Successfully!');
    } finally {
      setIsUpdating(false);
    }
  }

  return (
    <div
      className='inline-flex'
      onClick={(event) => event.stopPropagation()}
      onPointerDown={(event) => event.stopPropagation()}
    >
      <StatusSelect value={updatedStatus} onValueChange={handleChange} disabled={isUpdating} />
    </div>
  );
}

function PriorityColumnAction({ ticket }: { ticket: Ticket }) {
  const priority = PRIORITY_VALUES.includes(ticket.priority as Priority) ? (ticket.priority as Priority) : 'normal';
  const [updatedPriority, setUpdatedPriority] = useState<Priority>(priority);
  const [isUpdating, setIsUpdating] = useState(false);

  async function handleChange(newPriority: unknown) {
    if (
      typeof newPriority !== 'string' ||
      !PRIORITY_VALUES.includes(newPriority as Priority) ||
      newPriority === updatedPriority
    ) {
      return;
    }

    const nextPriority = newPriority as Priority;
    setIsUpdating(true);
    setUpdatedPriority(nextPriority);

    try {
      const result = await updateTicketField(ticket.id, { priority: nextPriority });

      if (result.error) {
        toast.error(result.error.message);
        setUpdatedPriority(priority);
        return;
      }

      const responsePriority = result.data.data.priority;
      setUpdatedPriority(
        PRIORITY_VALUES.includes(responsePriority as Priority) ? (responsePriority as Priority) : nextPriority
      );
      toast.success('Update Ticket Priority Successfully!');
    } finally {
      setIsUpdating(false);
    }
  }

  return (
    <div
      className='inline-flex'
      onClick={(event) => event.stopPropagation()}
      onPointerDown={(event) => event.stopPropagation()}
    >
      <PrioritySelect value={updatedPriority} onValueChange={handleChange} disabled={isUpdating} />
    </div>
  );
}
