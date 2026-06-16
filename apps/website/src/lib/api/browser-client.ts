'use client';

import createClient, { type Client } from 'openapi-fetch';

import { createClientProxy } from './create-client';
import { getApiUrl } from './config';
import { apiErrorMiddleware, sanctumCsrfMiddleware } from './middleware';
import type { paths } from './schema';

let browserApi: Client<paths> | undefined;

export function getBrowserApi(): Client<paths> {
  if (!browserApi) {
    browserApi = createClient<paths>({
      baseUrl: `${getApiUrl()}/api`,
      credentials: 'include',
      headers: {
        Accept: 'application/json',
      },
    });

    browserApi.use(sanctumCsrfMiddleware);
    browserApi.use(apiErrorMiddleware);
  }

  return browserApi;
}

export const browserApiClient = createClientProxy(getBrowserApi);
