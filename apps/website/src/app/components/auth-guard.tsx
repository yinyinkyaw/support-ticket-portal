'use client';

import { Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

import { useUserContext } from '@/app/components/user-provider';
import { SiteHeader } from './site-header';

const LOGIN_PATH = '/auth/login';

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const { user, isLoading, setUser } = useUserContext();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && !user) {
      router.replace(LOGIN_PATH);
    }
  }, [isLoading, router, user]);

  if (isLoading) {
    return (
      <div className='flex min-h-screen items-center justify-center gap-2 text-muted-foreground'>
        <Loader2 className='size-4 animate-spin' />
        Loading...
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <main className='flex flex-col gap-8'>
      <SiteHeader user={user} setUser={setUser} />
      {children}
    </main>
  );
}
