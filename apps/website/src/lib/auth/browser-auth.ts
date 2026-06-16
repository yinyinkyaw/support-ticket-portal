'use client';

import type { MeUser } from '@/lib/api';
import { browserApiClient } from '@/lib/api/browser-client';

export async function fetchMeApi(): Promise<MeUser | null> {
  const { data, response } = await browserApiClient.GET('/me');

  if (!response.ok) {
    return null;
  }

  return data?.data ?? null;
}
