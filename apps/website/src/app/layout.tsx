import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';
import { cn } from '@workspace/ui/lib/utils';
import { TooltipProvider } from '@workspace/ui/components/tooltip';

import { UserProvider } from '@/app/components/user-provider';
import { Toaster } from '@workspace/ui/components/sonner';
import { NuqsAdapter } from 'nuqs/adapters/next/app';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'Support Ticket Portal',
  description: 'Customer-facing support ticket portal website.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang='en'
      className={cn('h-full font-sans antialiased', geistSans.variable, geistMono.variable)}
      suppressHydrationWarning
    >
      <body
        className={cn(
          'flex min-h-full flex-col',
          '[&>*:not(header):not(main)]:container [&>*:not(header):not(main)]:mx-auto [&>*:not(header):not(main)]:py-12',
          '[&>main:not(:has(>header))]:container [&>main:not(:has(>header))]:mx-auto',
          '[&_main>:not(header)]:container [&_main>:not(header)]:mx-auto'
        )}
        suppressHydrationWarning
      >
        <TooltipProvider>
          <UserProvider>
            <NuqsAdapter>{children}</NuqsAdapter>
          </UserProvider>
        </TooltipProvider>
        <Toaster richColors />
      </body>
    </html>
  );
}
