'use client';

import { PlaylistProvider } from '@/hooks/use-playlist-provider';
import { Toaster } from "@/components/ui/toaster"
import { FirebaseClientProvider } from '@/firebase';

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <FirebaseClientProvider>
      <PlaylistProvider>
        {children}
        <Toaster />
      </PlaylistProvider>
    </FirebaseClientProvider>
  );
}
