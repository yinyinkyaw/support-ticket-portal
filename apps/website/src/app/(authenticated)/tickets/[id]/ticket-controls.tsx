'use client';

import { updateTicketFieldAction } from '@/app/actions/ticket';
import {
  CLEAR_ERROR_INTENT,
  initialUpdateTicketFieldState,
  type UpdateTicketFieldResponse,
} from '@/app/actions/ticket.types';
import { PRIORITY_VALUES, type Priority } from '@/app/components/priority-status-badge';
import { STATUS_VALUES, type Status } from '@/app/components/status-badge';
import { formatTicketDateTime } from '@/lib/format-date';
import type { Ticket } from '@/lib/api/types';
import { Button } from '@workspace/ui/components/button';
import { FieldError } from '@workspace/ui/components/field';
import { Label } from '@workspace/ui/components/label';
import { Separator } from '@workspace/ui/components/separator';
import { toast } from '@workspace/ui/components/sonner';
import { Loader2 } from 'lucide-react';
import { startTransition, Suspense, useActionState, useState } from 'react';
import { ListAgentsData } from '@/app/actions/agent';
import { AgentSelect } from '@/app/components/agent-select';
import { PrioritySelect } from '@/app/components/priority-select';
import { StatusSelect } from '@/app/components/status-select';

const MOCK_ASSIGNEES = [
  { id: 'alex-chen', name: 'Alex Chen' },
  { id: 'sam-patel', name: 'Sam Patel' },
  { id: 'unassigned', name: 'Unassigned' },
] as const;

function resolveStatus(status: Ticket['status']): Status {
  return STATUS_VALUES.includes(status as Status) ? (status as Status) : 'open';
}

function resolvePriority(priority: Ticket['priority']): Priority {
  return PRIORITY_VALUES.includes(priority as Priority) ? (priority as Priority) : 'normal';
}

type TicketControlsProps = {
  ticket: Ticket;
  agents: ListAgentsData | undefined;
};

function clearErrorFormData(): FormData {
  const formData = new FormData();
  formData.set('_intent', CLEAR_ERROR_INTENT);
  return formData;
}

export function TicketControls({ ticket, agents }: TicketControlsProps) {
  const initialStatus = resolveStatus(ticket.status);
  const initialPriority = resolvePriority(ticket.priority);

  const [status, setStatus] = useState<Status>(initialStatus);
  const [priority, setPriority] = useState<Priority>(initialPriority);
  const [assignee, setAssignee] = useState<string | null>(null);
  const [savedStatus, setSavedStatus] = useState<Status>(initialStatus);
  const [savedPriority, setSavedPriority] = useState<Priority>(initialPriority);
  const [savedAssignee, setSavedAssignee] = useState<string | null>(ticket.assignee?.id ?? null);

  async function handleUpdateTicketField(
    previousState: UpdateTicketFieldResponse,
    formData: FormData
  ): Promise<UpdateTicketFieldResponse> {
    const result = await updateTicketFieldAction(previousState, formData);

    if (formData.get('_intent') === CLEAR_ERROR_INTENT) {
      return result;
    }

    if (result.response?.ok && result.data?.data) {
      const updatedStatus = resolveStatus(result.data.data.status);
      const updatedPriority = resolvePriority(result.data.data.priority);

      setStatus(updatedStatus);
      setPriority(updatedPriority);
      setSavedStatus(updatedStatus);
      setSavedPriority(updatedPriority);
      setSavedAssignee(result.data.data.assignee?.id);
      toast.success('Ticket updated');
    }

    return result;
  }

  const [state, action, pending] = useActionState(handleUpdateTicketField, initialUpdateTicketFieldState);
  const hasChanges = status !== savedStatus || priority !== savedPriority || assignee !== savedAssignee;
  const fieldErrors =
    state.error && 'errors' in state.error ? (state.error.errors as unknown as Record<string, string>) : undefined;
  const statusError = fieldErrors?.status;
  const priorityError = fieldErrors?.priority;
  const rootError = state.error && 'message' in state.error ? state.error.message : undefined;

  function clearErrors() {
    if (!state.error) {
      return;
    }

    startTransition(() => {
      action(clearErrorFormData());
    });
  }

  return (
    <aside className='h-fit space-y-5 rounded-xl border bg-background p-4 lg:sticky lg:top-6'>
      <h2 className='text-base font-semibold'>Ticket controls</h2>

      <form action={action} className='space-y-4'>
        <input type='hidden' name='ticketId' value={ticket.id} />
        <input type='hidden' name='status' value={status} />
        <input type='hidden' name='priority' value={priority} />

        <div className='space-y-4'>
          <div className='space-y-2'>
            <Label htmlFor='ticket-status'>Status</Label>
            <StatusSelect
              id='ticket-status'
              value={status}
              disabled={pending}
              className='w-full'
              onValueChange={(value) => {
                if (typeof value !== 'string') {
                  return;
                }

                setStatus(value as Status);
                clearErrors();
              }}
            />
            {statusError && <FieldError errors={[{ message: statusError }]} />}
          </div>

          <div className='space-y-2'>
            <Label htmlFor='ticket-priority'>Priority</Label>
            <PrioritySelect
              id='ticket-priority'
              value={priority}
              disabled={pending}
              className='w-full'
              onValueChange={(value) => {
                if (typeof value !== 'string') {
                  return;
                }

                setPriority(value as Priority);
                clearErrors();
              }}
            />
            {priorityError && <FieldError errors={[{ message: priorityError }]} />}
          </div>

          <div className='space-y-2'>
            <Label htmlFor='ticket-assignee'>Assignee</Label>
            <Suspense fallback={null}>
              <AgentSelect
                id='ticket-assignee'
                value={assignee}
                disabled={pending}
                onValueChange={(value) => {
                  if (typeof value === 'string') {
                    setAssignee(value);
                  }
                }}
                agents={agents}
              />
            </Suspense>
          </div>
        </div>

        {rootError && <FieldError errors={[{ message: rootError }]} />}

        <Button type='submit' className='w-full' disabled={pending || !hasChanges}>
          {pending && <Loader2 className='animate-spin' />}
          Save changes
        </Button>
      </form>

      <Separator />

      <div className='space-y-1.5 text-sm text-muted-foreground'>
        <p>
          Organisation: <span className='font-semibold text-foreground'>{ticket.organisation?.name ?? '—'}</span>
        </p>
        <p>Created: {formatTicketDateTime(ticket.created_at)}</p>
      </div>
    </aside>
  );
}
