import type { Middleware } from 'openapi-fetch';

import { ensureCsrfToken, isMutatingMethod } from './csrf';

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function formatFieldErrors(value: unknown): Record<string, string> | undefined {
  if (!isObject(value)) {
    return undefined;
  }

  const errors = Object.entries(value).reduce<Record<string, string>>((result, [field, messages]) => {
    if (Array.isArray(messages)) {
      const firstMessage = messages.find((message): message is string => typeof message === 'string');

      if (firstMessage) {
        result[field] = firstMessage;
      }
    } else if (typeof messages === 'string') {
      result[field] = messages;
    }

    return result;
  }, {});

  return Object.keys(errors).length > 0 ? errors : undefined;
}

async function formatApiErrorResponse(response: Response): Promise<Response> {
  let body: unknown;

  try {
    body = await response.clone().json();
  } catch {
    body = null;
  }

  if (!isObject(body) || !('errors' in body)) {
    return response;
  }

  const errors = formatFieldErrors(body.errors);

  if (!errors) {
    return response;
  }

  const headers = new Headers(response.headers);
  headers.set('Content-Type', 'application/json');

  return new Response(JSON.stringify({ ...body, errors }), {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

export const sanctumCsrfMiddleware: Middleware = {
  async onRequest({ request }) {
    if (!isMutatingMethod(request.method)) {
      return request;
    }

    const cookieHeader = request.headers.get('cookie');
    const xsrf = await ensureCsrfToken(cookieHeader);

    const headers = new Headers(request.headers);
    headers.set('X-XSRF-TOKEN', xsrf);

    return new Request(request, { headers });
  },
};

export const apiErrorMiddleware: Middleware = {
  async onResponse({ response }) {
    if (response.ok) {
      return response;
    }

    return formatApiErrorResponse(response);
  },

  onError({ error }) {
    return new Error('Oops', { cause: error });
  },
};
