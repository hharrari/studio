'use client';

import { usePlaylist } from '@/hooks/use-playlist';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Trash, Music, ListX, Save } from 'lucide-react';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';
import { useUser, useFirestore } from '@/firebase';
import { addDoc, collection } from 'firebase/firestore';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

export default function Playlist() {
  const { playlist, removeSong, clearPlaylist } = usePlaylist();
  const { toast } = useToast();
  const { user } = useUser();
  const firestore = useFirestore();

  const handleClear = () => {
    clearPlaylist();
    toast({
      title: 'Playlist cleared',
    });
  };

  const handleSave = async () => {
    if (!user || !firestore) {
      toast({
        title: 'Error',
        description: 'You must be logged in to save a playlist.',
        variant: 'destructive',
      });
      return;
    }

    const playlistData = {
      userId: user.uid,
      name: `My Playlist ${new Date().toLocaleDateString()}`,
      songs: playlist,
    };

    try {
      const playlistCollection = collection(firestore, 'users', user.uid, 'playlists');
      await addDoc(playlistCollection, playlistData)
        .catch((serverError) => {
            const permissionError = new FirestorePermissionError({
                path: playlistCollection.path,
                operation: 'create',
                requestResourceData: playlistData,
            });
            errorEmitter.emit('permission-error', permissionError);
        });

      toast({
        title: 'Playlist saved!',
        description: 'Your playlist has been saved to your account.',
      });
    } catch (error) {
      console.error('Error saving playlist: ', error);
      toast({
        title: 'Uh oh! Something went wrong.',
        description: 'Could not save playlist. Please try again.',
        variant: 'destructive',
      });
    }
  };

  if (playlist.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center text-muted-foreground mt-20">
        <Music className="h-12 w-12 mb-4" />
        <p className="font-semibold">Your playlist is empty</p>
        <p className="text-sm">Add songs from the suggestions to get started.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full mt-4">
      <ScrollArea className="flex-grow pr-4 -mr-4">
        <div className="space-y-2">
          {playlist.map((song) => {
            const [title, artist] = song.includes(' - ') ? song.split(' - ') : [song, ''];
            return (
              <div key={song} className="flex items-center justify-between p-2 rounded-md hover:bg-accent group">
                <div>
                  <p className="font-medium text-sm truncate">{title}</p>
                  {artist && <p className="text-xs text-muted-foreground truncate">{artist}</p>}
                </div>
                <Button variant="ghost" size="icon" className="h-8 w-8 opacity-0 group-hover:opacity-100" onClick={() => removeSong(song)}>
                  <Trash className="h-4 w-4" />
                  <span className="sr-only">Remove {song} from playlist</span>
                </Button>
              </div>
            );
          })}
        </div>
      </ScrollArea>
      <Separator className="my-4" />
      <div className="flex flex-col space-y-2">
         <Button onClick={handleSave}>
          <Save className="mr-2 h-4 w-4" />
          Save Playlist
        </Button>
        <Button variant="outline" onClick={handleClear}>
          <ListX className="mr-2 h-4 w-4" />
          Clear Playlist
        </Button>
      </div>
    </div>
  );
}
