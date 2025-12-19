'use client';

import { ListMusic, Music2, LogOut, LogIn, UserPlus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import Playlist from './playlist';
import { usePlaylist } from '@/hooks/use-playlist';
import { Badge } from '@/components/ui/badge';
import { useAuth, useUser } from '@/firebase';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function AppHeader() {
  const { playlist } = usePlaylist();
  const { user, isUserLoading } = useUser();
  const auth = useAuth();
  const router = useRouter();

  const handleSignOut = async () => {
    await auth.signOut();
    router.push('/login');
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-14 items-center">
        <div className="mr-4 flex items-center">
          <Music2 className="h-6 w-6 mr-2 text-primary" />
          <span className="font-bold text-lg font-headline">TuneWise</span>
        </div>
        <div className="flex flex-1 items-center justify-end space-x-2">
          {!isUserLoading &&
            (user ? (
              <>
                <Sheet>
                  <SheetTrigger asChild>
                    <Button variant="outline">
                      <ListMusic className="mr-2 h-4 w-4" />
                      My Playlist
                      {playlist.length > 0 && (
                        <Badge variant="secondary" className="ml-2">
                          {playlist.length}
                        </Badge>
                      )}
                    </Button>
                  </SheetTrigger>
                  <SheetContent>
                    <SheetHeader>
                      <SheetTitle>Your Playlist</SheetTitle>
                    </SheetHeader>
                    <Playlist />
                  </SheetContent>
                </Sheet>
                <Button variant="ghost" onClick={handleSignOut}>
                  <LogOut className="mr-2 h-4 w-4" />
                  Sign Out
                </Button>
              </>
            ) : (
              <>
                <Button asChild variant="ghost">
                  <Link href="/login">
                    <LogIn className="mr-2 h-4 w-4" />
                    Login
                  </Link>
                </Button>
                <Button asChild>
                  <Link href="/register">
                    <UserPlus className="mr-2 h-4 w-4" />
                    Register
                  </Link>
                </Button>
              </>
            ))}
        </div>
      </div>
    </header>
  );
}
