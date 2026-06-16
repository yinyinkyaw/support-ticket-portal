import { browserApiClient, paths } from '@/lib/api';
import { FetchResponse } from 'openapi-fetch';

export type ListOrganisationResponse = FetchResponse<paths['/organisations']['get'], '', 'application/json'>;

export async function listOrganisations(): Promise<ListOrganisationResponse> {
  return browserApiClient.GET('/organisations');
}
