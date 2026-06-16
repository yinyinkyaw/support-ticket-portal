'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import type { MeUser } from '@/lib/api';
import { fetchMeApi } from '@/lib/auth/browser-auth';

type UserContextValue = {
  user: MeUser | null;
  isLoading: boolean;
  setUser: (user: MeUser | null) => void;
};

const UserContext = createContext<UserContextValue | null>(null);

export function UserProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<MeUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  console.log('call this file');

  useEffect(() => {
    let cancelled = false;

    void (async () => {
      console.log('fetch me api::');
      const nextUser = await fetchMeApi();

      if (!cancelled) {
        setUser(nextUser);
        setIsLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  return <UserContext.Provider value={{ user, isLoading, setUser }}>{children}</UserContext.Provider>;
}

export function useUserContext(): UserContextValue {
  const context = useContext(UserContext);

  if (!context) {
    throw new Error('useUserContext must be used within UserProvider');
  }

  return context;
}

export function useUser(): MeUser {
  const { user } = useUserContext();

  if (!user) {
    throw new Error('useUser requires an authenticated user');
  }

  return user;
}
