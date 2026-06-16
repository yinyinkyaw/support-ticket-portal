import type { FetchResponse } from 'openapi-fetch';
import type { operations, paths } from '@/lib/api';
import { browserApiClient } from '@/lib/api/browser-client';
import { fetchCsrfCookie } from '@/lib/api/csrf';
import type { RefineApiResponse } from '@/lib/api/types';

type LoginBody = operations['session.login']['requestBody']['content']['application/json'];

type LoginRequestResponse = RefineApiResponse<
  FetchResponse<paths['/login']['post'], { body: LoginBody }, 'application/json'>
>;

export type LoginApiResponse = RefineApiResponse<
  FetchResponse<paths['/me']['get'], Record<string, never>, 'application/json'>
>;

export const initialLoginState = {} as LoginApiResponse;

export async function loginClientAction(
  _previousState: LoginApiResponse,
  formData: FormData
): Promise<LoginApiResponse> {
  const body: LoginBody = {
    email: String(formData.get('email') ?? '').trim(),
    password: String(formData.get('password') ?? ''),
  };

  if (!body.email || !body.password) {
    return {
      error: { message: 'Email and password are required.' },
      response: new Response(null, { status: 400 }),
    } as LoginApiResponse;
  }

  await fetchCsrfCookie();

  const loginResponse = (await browserApiClient.POST('/login', { body })) as unknown as LoginRequestResponse;

  if (!loginResponse.response.ok) {
    return loginResponse as unknown as LoginApiResponse;
  }

  return (await browserApiClient.GET('/me')) as unknown as LoginApiResponse;
}
