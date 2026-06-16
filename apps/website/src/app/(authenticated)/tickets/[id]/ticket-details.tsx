'use client';

import type { GetTicketResponse, Ticket, AddTicketCommentResponse } from '@/app/actions/ticket.types';
import {
  CLEAR_ERROR_INTENT,
  initialAddTicketCommentState,
  initialUpdateTicketTitleState,
} from '@/app/actions/ticket.types';
import { addTicketCommentAction, updateTicketTitleAction } from '@/app/actions/ticket';
import { PriorityStatusBadge } from '@/app/components/priority-status-badge';
import { SLAStatusBadge } from '@/app/components/sla-status-badge';
import { StatusBadge } from '@/app/components/status-badge';
import { formatTicketDateTime, getSlaDeadline } from '@/lib/format-date';
import { Avatar, AvatarFallback } from '@workspace/ui/components/avatar';
import { Button } from '@workspace/ui/components/button';
import { Field, FieldError, FieldGroup, FieldLabel } from '@workspace/ui/components/field';
import { Input } from '@workspace/ui/components/input';
import { cn } from '@workspace/ui/lib/utils';
import { Loader2 } from 'lucide-react';
import { startTransition, use, useActionState, useEffect, useMemo, useRef, useState } from 'react';
import { TicketControls } from './ticket-controls';
import { ListAgentsData, ListAgentResponse } from '@/app/actions/agent';
import { canManageTicketFields } from '@/lib/permission/can-manage-ticket-fields';
import { MeUser } from '@/lib/api';
import { getInitials } from '@/lib/utils';
import { Checkbox } from '@workspace/ui/components/checkbox';

function clearErrorFormData(): FormData {
  const formData = new FormData();
  formData.set('_intent', CLEAR_ERROR_INTENT);
  return formData;
}

const CLIENT_AVATAR_CLASS = 'bg-sky-100 text-sky-700 dark:bg-sky-950/50 dark:text-sky-300';
const AGENT_AVATAR_CLASS = 'bg-violet-100 text-violet-700 dark:bg-violet-950/50 dark:text-violet-300';

type TicketComment = NonNullable<Ticket['comments']>[number];

function getMessageAvatarClass(role: TicketComment['user']['role']): string {
  return role === 'agent' ? AGENT_AVATAR_CLASS : CLIENT_AVATAR_CLASS;
}

function PublicBadge() {
  return (
    <span className='rounded-full border border-border bg-background px-2 py-0.5 text-xs font-semibold tracking-wide text-muted-foreground uppercase'>
      Public
    </span>
  );
}

function InternalNoteBadge() {
  return (
    <span className='rounded-full border border-amber-300 bg-amber-50 px-2 py-0.5 text-xs font-semibold tracking-wide text-amber-950 uppercase dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-200'>
      Internal note
    </span>
  );
}

function TicketMessageItem({ message, isCurrentUser }: { message: TicketComment; isCurrentUser: boolean }) {
  return (
    <article className='flex gap-3'>
      <Avatar size='sm' className='mt-0.5 after:border-0'>
        <AvatarFallback className={cn('text-xs font-medium', getMessageAvatarClass(message.user.role))}>
          {getInitials(message.user.name)}
        </AvatarFallback>
      </Avatar>
      <div className='min-w-0 flex-1 space-y-2'>
        <div className='flex flex-wrap items-center gap-x-2 gap-y-1'>
          <span className='text-sm font-semibold'>{message.user.name}</span>
          {!message.visibility ? <InternalNoteBadge /> : <PublicBadge />}
          <span className='text-xs text-muted-foreground'>{isCurrentUser ? 'You' : 'Support'}</span>
        </div>
        <div className='rounded-lg border border-border bg-background px-3 py-2.5 text-sm leading-relaxed'>
          {message.text}
        </div>
      </div>
    </article>
  );
}

function TicketTitleEditor({ ticketId, initialTitle }: { ticketId: string; initialTitle: string }) {
  const [isEditing, setIsEditing] = useState(false);
  const [state, action, pending] = useActionState(updateTicketTitleAction, initialUpdateTicketTitleState);

  const title = state.data?.data?.title ?? initialTitle;
  const showEditForm = isEditing && !state.response?.ok;

  function handleEdit() {
    startTransition(() => {
      action(clearErrorFormData());
    });
    setIsEditing(true);
  }

  function handleCancel() {
    startTransition(() => {
      action(clearErrorFormData());
    });
    setIsEditing(false);
  }

  function handleTitleChange() {
    if (!state.error) {
      return;
    }

    startTransition(() => {
      action(clearErrorFormData());
    });
  }

  if (showEditForm) {
    return (
      <form action={action}>
        <input type='hidden' name='ticketId' value={ticketId} />
        <FieldGroup>
          <Field>
            <FieldLabel htmlFor='title'>Title</FieldLabel>
            <Input
              id='title'
              name='title'
              defaultValue={title}
              autoComplete='off'
              autoFocus
              disabled={pending}
              onChange={handleTitleChange}
            />
            {state.error && 'message' in state.error && <FieldError errors={[{ message: state.error.message }]} />}
          </Field>
          <Field orientation='horizontal'>
            <Button type='submit' disabled={pending}>
              {pending && <Loader2 className='animate-spin' />}
              Save
            </Button>
            <Button variant='outline' type='button' onClick={handleCancel} disabled={pending}>
              Cancel
            </Button>
          </Field>
        </FieldGroup>
      </form>
    );
  }

  return (
    <div className='flex flex-wrap items-center gap-2'>
      <h1 className='text-2xl font-semibold tracking-tight'>{title}</h1>
      <Button type='button' variant='outline' size='sm' onClick={handleEdit}>
        Edit
      </Button>
    </div>
  );
}

function TicketConversation({ messages, viewAsClient }: { messages: Ticket['comments']; viewAsClient: boolean }) {
  return (
    <section className='space-y-4'>
      <div className='flex items-baseline justify-between gap-4'>
        <h2 className='text-base font-semibold'>Conversation</h2>
        {viewAsClient && <span className='text-xs text-muted-foreground'>Client-visible only</span>}
      </div>
      {viewAsClient && (
        <div className='rounded-lg border border-dashed border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-200'>
          Internal agent notes are hidden from this view — you only see messages meant for your organisation.
        </div>
      )}
      <div className='space-y-5'>
        {messages &&
          messages.map((message) => (
            <TicketMessageItem key={message.id} message={message} isCurrentUser={message.user.role === 'client'} />
          ))}
      </div>
    </section>
  );
}

function AddCommentForm({
  ticketId,
  canCreateInternalNote,
  onTicketUpdated,
}: {
  ticketId: string;
  canCreateInternalNote: boolean;
  onTicketUpdated: (ticket: Ticket) => void;
}) {
  async function handleAddComment(
    prevState: AddTicketCommentResponse,
    formData: FormData
  ): Promise<AddTicketCommentResponse> {
    const result = await addTicketCommentAction(prevState, formData);

    if (result.response?.ok && result.data?.data) {
      onTicketUpdated(result.data.data);
    }

    return result;
  }

  const [state, action, pending] = useActionState(handleAddComment, initialAddTicketCommentState);
  const formRef = useRef<HTMLFormElement>(null);
  const fieldErrors =
    state.error && 'errors' in state.error ? (state.error.errors as unknown as Record<string, string>) : undefined;
  const commentError = fieldErrors?.comment;
  const rootError = state.error && 'message' in state.error ? state.error.message : undefined;

  useEffect(() => {
    if (state.response?.ok) {
      formRef.current?.reset();
    }
  }, [state.response?.ok]);

  function handleCommentChange() {
    if (!state.error) {
      return;
    }

    startTransition(() => {
      action(clearErrorFormData());
    });
  }
  return (
    <form ref={formRef} action={action}>
      <input type='hidden' name='ticketId' value={ticketId} />
      <FieldGroup>
        <Field>
          <FieldLabel htmlFor='comment' className='text-base font-semibold'>
            Add a comment
          </FieldLabel>
          <textarea
            placeholder='Reply to the support team...'
            rows={4}
            name='comment'
            id='comment'
            disabled={pending}
            onChange={handleCommentChange}
            className='w-full min-h-24 resize-y rounded-lg border border-input bg-transparent px-3 py-2 text-base transition-colors outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 md:text-sm dark:bg-input/30'
          />
          {commentError && <FieldError errors={[{ message: commentError }]} />}
        </Field>
        {canCreateInternalNote && (
          <FieldGroup>
            <Field orientation='horizontal'>
              <Checkbox id='comment-visibility' name='visibility' />
              <FieldLabel htmlFor='comment-visibility' className='font-normal'>
                Comment as Internal Note
              </FieldLabel>
            </Field>
          </FieldGroup>
        )}
        {rootError && <FieldError errors={[{ message: rootError }]} />}
        <div className='flex justify-end'>
          <Button type='submit' disabled={pending}>
            {pending ? <Loader2 className='animate-spin' /> : null}
            Post comment
          </Button>
        </div>
      </FieldGroup>
    </form>
  );
}

export function TicketDetails({
  ticketPromise,
  agentPromise,
  user,
}: {
  ticketPromise: Promise<GetTicketResponse>;
  agentPromise: Promise<ListAgentResponse>;
  user: MeUser;
}) {
  const ticketResponse = use(ticketPromise);
  const agentResponse = use(agentPromise);
  const resolvedTicket = ticketResponse.data?.data;
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const displayTicket = ticket ?? resolvedTicket;
  const agents: ListAgentsData | undefined = agentResponse.data?.data;
  const canManageTicket = canManageTicketFields(user);

  const slaDeadline = useMemo(() => (displayTicket ? getSlaDeadline(displayTicket) : null), [displayTicket]);

  if (ticketResponse.error || !displayTicket) {
    return <p className='text-sm text-muted-foreground'>Unable to load ticket details.</p>;
  }

  return (
    <FieldGroup>
      <header className='space-y-3'>
        <div className='flex flex-wrap items-center gap-2'>
          <span className='font-mono text-sm text-muted-foreground'>{displayTicket.id}</span>
          <SLAStatusBadge slaStatus={displayTicket.sla_status} />
          <PriorityStatusBadge priority={displayTicket.priority} />
          <StatusBadge status={displayTicket.status} />
        </div>
        <TicketTitleEditor ticketId={displayTicket.id} initialTitle={displayTicket.title} />
        <p className='text-sm text-muted-foreground'>
          {canManageTicket ? (displayTicket.organisation?.name ?? '') : ''} · SLA deadline:{' '}
          {slaDeadline ? formatTicketDateTime(slaDeadline) : '—'} · Created{' '}
          {formatTicketDateTime(displayTicket.created_at)}
        </p>
      </header>

      <div className='grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_17.5rem] xl:grid-cols-[minmax(0,1fr)_19rem]'>
        <div className='min-w-0 space-y-6'>
          <TicketConversation messages={displayTicket.comments} viewAsClient={user.role === 'client'} />
          <AddCommentForm
            ticketId={displayTicket.id}
            canCreateInternalNote={canManageTicket}
            onTicketUpdated={setTicket}
          />
        </div>
        {canManageTicket && <TicketControls ticket={displayTicket} agents={agents} />}
      </div>
    </FieldGroup>
  );
}
