import type { components, paths } from '@/lib/api/schema';
import type { FetchResponse } from 'openapi-fetch';
import type { Ticket } from '@/lib/api/types';

export type { Ticket };

export type StoreTicketBody = paths['/tickets']['post']['requestBody']['content']['application/json'];

export type ListTicketsQuery = {
  cursor?: string | null;
  search?: string | null;
  organisation_id?: string | null;
  status?: Ticket['status'] | null;
  priority?: Ticket['priority'] | null;
};

export type CreateTicketResponse = FetchResponse<
  paths['/tickets']['post'],
  { body: StoreTicketBody },
  'application/json'
>;

export type ListTicketsResponse = FetchResponse<
  paths['/tickets']['get'],
  { params?: { query?: ListTicketsQuery } },
  'application/json'
>;

export type GetTicketResponse = FetchResponse<
  paths['/tickets/{ticket}']['get'],
  { params: { path: { ticket: string } } },
  'application/json'
>;

export type UpdateTicketFieldBody = Pick<components['schemas']['UpdateTicketRequest'], 'status' | 'priority'>;

export type UpdateTicketTitleBody = Pick<components['schemas']['UpdateTicketRequest'], 'title'>;

export type AddTicketCommentBody = components['schemas']['StoreTicketCommentRequest'];

export type UpdateTicketFieldResponse = FetchResponse<
  paths['/tickets/{ticket}']['put'],
  { body: UpdateTicketFieldBody },
  'application/json'
>;

export type UpdateTicketTitleResponse = FetchResponse<
  paths['/tickets/{ticket}']['put'],
  { body: UpdateTicketTitleBody },
  'application/json'
>;

export type AddTicketCommentResponse = FetchResponse<
  paths['/tickets/{ticket}/comment']['post'],
  { params: { path: { ticket: string } }; body: AddTicketCommentBody },
  'application/json'
>;

export const initialCreateTicketState = {} as CreateTicketResponse;

export const initialUpdateTicketFieldState = {} as UpdateTicketFieldResponse;

export const initialUpdateTicketTitleState = {} as UpdateTicketTitleResponse;

export const initialAddTicketCommentState = {} as AddTicketCommentResponse;

export { CLEAR_ERROR_INTENT } from './intent';
