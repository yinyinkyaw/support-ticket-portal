'use client';

import { browserApiClient } from '@/lib/api/browser-client';
import type { components } from '@/lib/api/schema';

import { CLEAR_ERROR_INTENT } from './intent';
import type {
  CreateTicketResponse,
  GetTicketResponse,
  ListTicketsResponse,
  ListTicketsQuery,
  StoreTicketBody,
  UpdateTicketFieldBody,
  UpdateTicketFieldResponse,
  UpdateTicketTitleBody,
  UpdateTicketTitleResponse,
  AddTicketCommentBody,
  AddTicketCommentResponse,
} from './ticket.types';
import { initialCreateTicketState, initialUpdateTicketFieldState, initialUpdateTicketTitleState, initialAddTicketCommentState } from './ticket.types';

export async function listTickets(query?: ListTicketsQuery): Promise<ListTicketsResponse> {
  return browserApiClient.GET('/tickets', {
    params: {
      query,
    },
  } as never);
}

export async function getTicket({ id }: { id: string }): Promise<GetTicketResponse> {
  return browserApiClient.GET('/tickets/{ticket}', {
    params: { path: { ticket: id } },
  });
}

export async function updateTicketField(
  ticketId: string,
  body: UpdateTicketFieldBody
): Promise<UpdateTicketFieldResponse> {
  return browserApiClient.PUT('/tickets/{ticket}', {
    params: { path: { ticket: ticketId } },
    body: body as components['schemas']['UpdateTicketRequest'],
  });
}

export async function updateTicketFieldAction(
  state: UpdateTicketFieldResponse,
  formData: FormData
): Promise<UpdateTicketFieldResponse> {
  if (formData.get('_intent') === CLEAR_ERROR_INTENT) {
    return initialUpdateTicketFieldState;
  }

  const ticketId = formData.get('ticketId') ? String(formData.get('ticketId')).trim() : '';
  const status = formData.get('status') ? String(formData.get('status')).trim() : '';
  const priority = formData.get('priority') ? String(formData.get('priority')).trim() : '';

  if (!ticketId || (!status && !priority)) {
    return state;
  }

  return updateTicketField(ticketId, {
    ...(status && { status }),
    ...(priority && { priority }),
  });
}

export async function updateTicketTitle(
  ticketId: string,
  body: UpdateTicketTitleBody
): Promise<UpdateTicketTitleResponse> {
  return browserApiClient.PUT('/tickets/{ticket}', {
    params: { path: { ticket: ticketId } },
    body: body as components['schemas']['UpdateTicketRequest'],
  });
}

export async function updateTicketTitleAction(
  state: UpdateTicketTitleResponse,
  formData: FormData
): Promise<UpdateTicketTitleResponse> {
  if (formData.get('_intent') === CLEAR_ERROR_INTENT) {
    return initialUpdateTicketTitleState;
  }

  const ticketId = formData.get('ticketId') ? String(formData.get('ticketId')).trim() : '';
  const title = formData.get('title') ? String(formData.get('title')).trim() : '';

  if (!ticketId || !title) {
    return state;
  }

  return updateTicketTitle(ticketId, { title });
}

export async function createTicketAction(
  state: CreateTicketResponse,
  formData: FormData
): Promise<CreateTicketResponse> {
  if (formData.get('_intent') === CLEAR_ERROR_INTENT) {
    return initialCreateTicketState;
  }

  const payload = {
    title: formData.get('title') ? String(formData.get('title')).trim() : '',
  };

  if (!payload.title) {
    return state;
  }

  return browserApiClient.POST('/tickets', {
    body: payload as StoreTicketBody,
  });
}

export async function addTicketComment(
  ticketId: string,
  body: AddTicketCommentBody
): Promise<AddTicketCommentResponse> {
  return browserApiClient.POST('/tickets/{ticket}/comment', {
    params: { path: { ticket: ticketId } },
    body,
  });
}

export async function addTicketCommentAction(
  state: AddTicketCommentResponse,
  formData: FormData
): Promise<AddTicketCommentResponse> {
  if (formData.get('_intent') === CLEAR_ERROR_INTENT) {
    return initialAddTicketCommentState;
  }

  const ticketId = formData.get('ticketId') ? String(formData.get('ticketId')).trim() : '';
  const comment = formData.get('comment') ? String(formData.get('comment')).trim() : '';
  const visibilityValue = formData.get('visibility');

  if (!ticketId) {
    return {
      error: { message: 'Ticket is required.' },
      response: new Response(null, { status: 400 }),
    } as AddTicketCommentResponse;
  }

  if (!comment) {
    return {
      error: {
        message: 'Comment is required.',
        errors: { comment: 'Comment is required.' },
      },
      response: new Response(null, { status: 400 }),
    } as AddTicketCommentResponse;
  }

  const payload: AddTicketCommentBody = { comment };

  if (visibilityValue !== null && visibilityValue !== '') {
    payload.visibility = visibilityValue === 'true' || visibilityValue === '1';
  }

  return addTicketComment(ticketId, payload);
}
