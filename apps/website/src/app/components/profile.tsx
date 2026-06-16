'use client';

import { Button, buttonVariants } from '@workspace/ui/components/button';
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuItem,
} from '@workspace/ui/components/dropdown-menu';
import { ChevronsUpDown, Loader2, LogOut } from 'lucide-react';
import { Avatar, AvatarFallback } from '@workspace/ui/components/avatar';
import { cn } from '@workspace/ui/lib/utils';
import { browserApiClient } from '@/lib/api/browser-client';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { MeUser } from '@/lib/api';

function getInitials(name: string): string {
  return (
    name
      .split(' ')
      .map((part) => part[0])
      .join('')
      .slice(0, 2)
      .toUpperCase() || 'U'
  );
}

export function OrganizationProfile({ user, setUser }: { user: MeUser; setUser: (user: MeUser | null) => void }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function handleLogout() {
    setPending(true);
    setUser(null);
    router.replace('/auth/login');

    try {
      await browserApiClient.POST('/logout');
    } finally {
      router.refresh();
    }
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className={cn(
          buttonVariants({ size: 'lg', variant: 'ghost' }),
          'h-12 min-w-0 gap-2 px-2.5 [&_svg]:pointer-events-none'
        )}
      >
        <Avatar className='h-8 w-8 shrink-0 rounded-lg'>
          <AvatarFallback className='rounded-lg'>{getInitials(user.name)}</AvatarFallback>
        </Avatar>
        <span className='grid min-w-0 flex-1 text-left text-sm leading-tight'>
          <span className='truncate font-medium'>{user.name}</span>
          <span className='truncate text-xs'>{user.email}</span>
        </span>
        <ChevronsUpDown className='ml-auto size-4 shrink-0' />
      </DropdownMenuTrigger>
      <DropdownMenuContent className='min-w-56 rounded-lg' side='bottom' align='start'>
        <DropdownMenuGroup>
          <DropdownMenuLabel className='p-0 font-normal'>
            <div className='flex items-center gap-2 px-1 py-1.5 text-left text-sm'>
              <Avatar className='h-8 w-8 rounded-lg'>
                <AvatarFallback className='rounded-lg'>{getInitials(user.name)}</AvatarFallback>
              </Avatar>
              <div className='grid flex-1 text-left text-sm leading-tight'>
                <span className='truncate font-medium'>{user.name}</span>
                <span className='truncate text-xs'>{user.email}</span>
              </div>
            </div>
          </DropdownMenuLabel>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem className='w-full cursor-pointer'>
          <Button variant='ghost' disabled={pending} onClick={handleLogout}>
            {pending ? <Loader2 className='animate-spin' /> : <LogOut />}
            Logout
          </Button>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
