import { MeUser } from '@/lib/api';
import { OrganizationProfile } from './profile';

export function SiteHeader({ user, setUser }: { user: MeUser; setUser: (user: MeUser | null) => void }) {
  return (
    <header className='flex h-16 shrink-0 items-center gap-2 border-b px-4'>
      <div className='container mx-auto flex items-center justify-between'>
        <h1>{user?.organisation ? user?.organisation.name : 'Admin Panel'}</h1>
        <OrganizationProfile user={user} setUser={setUser} />
      </div>
    </header>
  );
}
