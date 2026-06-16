'use client';

import { CLEAR_ERROR_INTENT, initialCreateTicketState } from '@/app/actions/ticket.types';
import { createTicketAction } from '@/app/actions/ticket';
import { Button } from '@workspace/ui/components/button';
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from '@workspace/ui/components/field';
import { Input } from '@workspace/ui/components/input';
import { ArrowLeft, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { startTransition, useActionState } from 'react';

function clearErrorFormData(): FormData {
  const formData = new FormData();
  formData.set('_intent', CLEAR_ERROR_INTENT);
  return formData;
}

export default function CreateTicketPage() {
  const [state, action, pending] = useActionState(createTicketAction, initialCreateTicketState);

  function handleTitleChange() {
    if (!state.error) {
      return;
    }

    startTransition(() => {
      action(clearErrorFormData());
    });
  }

  return (
    <FieldGroup>
      <Link href='/'>
        <Button variant='ghost' className='text-muted-foreground'>
          <ArrowLeft />
          Back to Tickets
        </Button>
      </Link>
      <form action={action}>
        <FieldGroup>
          <FieldSet>
            <FieldLegend>Create support ticket</FieldLegend>
            <FieldDescription>
              Submit a new ticket for Acme Corp. SLA is calculated from priority at creation.
            </FieldDescription>
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor='title'>Title</FieldLabel>
                <Input
                  id='title'
                  name='title'
                  placeholder='Enter Ticket Title'
                  autoComplete='off'
                  autoFocus={true}
                  onChange={handleTitleChange}
                />
                {state.error && 'message' in state.error && <FieldError errors={[{ message: state.error.message }]} />}
              </Field>
            </FieldGroup>
          </FieldSet>
          <Field orientation='horizontal'>
            <Button type='submit' disabled={pending}>
              {pending && <Loader2 className='animate-spin' />}
              Submit
            </Button>
            <Button variant='outline' type='button'>
              Cancel
            </Button>
          </Field>
        </FieldGroup>
      </form>
    </FieldGroup>
  );
}
