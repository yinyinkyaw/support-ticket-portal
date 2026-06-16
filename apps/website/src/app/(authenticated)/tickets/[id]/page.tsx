'use client';

import { Button } from '@workspace/ui/components/button';
import Link from 'next/link';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { FieldGroup } from '@workspace/ui/components/field';
import { TicketDetails } from './ticket-details';
import { Suspense, use, useMemo } from 'react';
import { getTicket } from '@/app/actions/ticket';
import { listAgents } from '@/app/actions/agent';
import { useUser } from '@/app/components/user-provider';

export default function TicketDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const user = useUser();
  const ticketPromise = useMemo(() => getTicket({ id }), [id]);
  const agentPromise = useMemo(() => listAgents(), []);

  return (
    <FieldGroup>
      <Link href='/'>
        <Button variant='ghost' className='text-muted-foreground'>
          <ArrowLeft />
          Back to Tickets
        </Button>
      </Link>
      <Suspense
        fallback={
          <div className='flex h-16 items-center justify-center gap-1 text-muted-foreground'>
            <Loader2 className='size-4 animate-spin' />
            Loading
          </div>
        }
      >
        <TicketDetails ticketPromise={ticketPromise} agentPromise={agentPromise} user={user} />
      </Suspense>
    </FieldGroup>
  );
}
