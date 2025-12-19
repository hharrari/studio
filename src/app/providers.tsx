'use client';

import { PlaylistProvider } from '@/hooks/use-playlist-provider';
import { Toaster } from "@/components/ui/toaster"

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <PlaylistProvider>
      {children}
      <Toaster />
    </PlaylistProvider>
  );
}
