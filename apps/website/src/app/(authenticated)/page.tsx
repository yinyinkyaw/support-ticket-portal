'use client';

import { TicketTable } from '@/app/components/ticket-table';
import { listTickets } from '@/app/actions/ticket';
import type { ListTicketsQuery } from '@/app/actions/ticket.types';
import { Button } from '@workspace/ui/components/button';
import { Field, FieldGroup } from '@workspace/ui/components/field';
import { Input } from '@workspace/ui/components/input';
import { Loader2, Plus } from 'lucide-react';
import Link from 'next/link';
import { Suspense, useMemo } from 'react';
import { useUser } from '../components/user-provider';
import { canCreateTicket } from '@/lib/permission/can-create-ticket';
import { useQueryState, useQueryStates } from 'nuqs';
import { useDebounce } from '@uidotdev/usehooks';
import { parseAsString, parseAsStringLiteral } from 'nuqs';
import { STATUS_VALUES, type Status } from '@/app/components/status-badge';
import { PRIORITY_VALUES, type Priority } from '@/app/components/priority-status-badge';
import { canManageTicketFields } from '@/lib/permission/can-manage-ticket-fields';
import { StatusSelect } from '@/app/components/status-select';
import { PrioritySelect } from '@/app/components/priority-select';
import { listOrganisations } from '../actions/organisation';
import { OrganisationSelect } from '../components/organisation-select';

export default function Home() {
  const user = useUser();
  const canCreate = canCreateTicket(user);
  const canManageFields = canManageTicketFields(user);
  const [filter, setFilter] = useQueryStates({
    search: parseAsString.withDefault(''),
    organisation_id: parseAsString.withDefault(''),
    status: parseAsStringLiteral(STATUS_VALUES),
    priority: parseAsStringLiteral(PRIORITY_VALUES),
  });
  const [search, setSearch] = useQueryState('search');

  const debouncedSearch = useDebounce(search, 1500);
  const ticketQuery = useMemo<ListTicketsQuery>(
    () => ({
      ...(filter.organisation_id && { organisation_id: filter.organisation_id }),
      ...(debouncedSearch && { search: debouncedSearch }),
      ...(filter.status && { status: filter.status }),
      ...(filter.priority && { priority: filter.priority }),
    }),
    [debouncedSearch, filter.organisation_id, filter.status, filter.priority]
  );
  const ticketListPromise = useMemo(() => listTickets(ticketQuery), [ticketQuery]);
  const organisationListPromise = useMemo(() => listOrganisations(), []);

  return (
    <FieldGroup>
      {canCreate && (
        <Field className='w-fit'>
          <Link href='/tickets/create'>
            <Button>
              <Plus />
              New Ticket
            </Button>
          </Link>
        </Field>
      )}
      <Field orientation={'horizontal'}>
        <Input
          placeholder='Search by Ticket ID or Title'
          value={search || ''}
          onChange={(e) => setSearch(e.target.value)}
        />
        {canManageFields && (
          <>
            <Suspense fallback={null}>
              <OrganisationSelect
                organisationPromise={organisationListPromise}
                value={filter.organisation_id || undefined}
                onValueChange={(value) => void setFilter({ organisation_id: value ? String(value) : '' })}
              />
            </Suspense>
            <StatusSelect
              value={filter.status ?? undefined}
              onValueChange={(value) => void setFilter({ status: value ? (value as Status) : null })}
            />
            <PrioritySelect
              value={filter.priority ?? undefined}
              onValueChange={(value) => void setFilter({ priority: value ? (value as Priority) : null })}
            />
          </>
        )}
      </Field>
      <Suspense
        fallback={
          <div className='w-full h-16 flex items-center justify-center gap-1 text-muted-foreground'>
            <Loader2 className='animate-spin size-4' />
            Loading
          </div>
        }
      >
        <TicketTable ticketPromise={ticketListPromise} query={ticketQuery} />
      </Suspense>
    </FieldGroup>
  );
}
