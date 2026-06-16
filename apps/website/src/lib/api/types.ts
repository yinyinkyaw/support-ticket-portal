import type { components, operations } from './schema';

export type ApiErrorResponse = {
  message?: string;
  errors?: Record<string, string>;
  [key: string]: unknown;
};

export type RefineApiResponse<TResponse> = TResponse extends { error: unknown }
  ? Omit<TResponse, 'error'> & { error: ApiErrorResponse }
  : TResponse;

export type MeUser = operations['getApiMe']['responses'][200]['content']['application/json']['data'];

export type Ticket = components['schemas']['TicketResource'];
