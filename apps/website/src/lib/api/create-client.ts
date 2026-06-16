import type { Client } from 'openapi-fetch';

import type { paths } from './schema';

export function createClientProxy(getClient: () => Client<paths>): Client<paths> {
  return new Proxy({} as Client<paths>, {
    get(_target, prop) {
      const client = getClient();
      const value = client[prop as keyof Client<paths>];
      return typeof value === 'function' ? value.bind(client) : value;
    },
  });
}
