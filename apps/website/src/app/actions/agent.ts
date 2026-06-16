import { browserApiClient, paths } from '@/lib/api';
import type { components } from '@/lib/api/schema';
import { FetchResponse } from 'openapi-fetch';

export type Agent = components['schemas']['UserResource'];

export type ListAgentResponse = FetchResponse<paths['/agents']['get'], '', 'application/json'>;

export type ListAgentsData = NonNullable<ListAgentResponse['data']>['data'];

export async function listAgents(): Promise<ListAgentResponse> {
  return browserApiClient.GET('/agents');
}
