'use client';

import { LoginForm } from '@/app/components/login-form';
import { useUserContext } from '@/app/components/user-provider';
import { Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function Page() {
  const { user, isLoading } = useUserContext();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && user) {
      router.replace('/');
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

  return (
    <div className='flex min-h-svh w-full items-center justify-center p-6 md:p-10'>
      <div className='w-full max-w-sm'>
        <LoginForm />
      </div>
    </div>
  );
}
