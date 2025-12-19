'use client';

import { useState } from 'react';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query, where, limit } from 'firebase/firestore';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import { usePlaylist } from '@/hooks/use-playlist';
import { useToast } from '@/hooks/use-toast';
import SongCard from './song-card';
import { genres } from '@/lib/music-data';

export type Song = {
  id: string;
  songName: string;
  artistName: string;
  genre: string;
};

export default function MusicSuggestions() {
  const [selectedGenre, setSelectedGenre] = useState<string>('Pop');
  const { addSong } = usePlaylist();
  const { toast } = useToast();
  const firestore = useFirestore();

  const songsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    const songsCollection = collection(firestore, 'songs');
    if (selectedGenre) {
      return query(
        songsCollection,
        where('genre', '==', selectedGenre),
        limit(12)
      );
    }
    // Return null or a default query if no genre is selected
    return query(songsCollection, where('genre', '==', 'Pop'), limit(12));
  }, [firestore, selectedGenre]);

  const { data: songs, isLoading } = useCollection<Song>(songsQuery);

  const handleAddSong = (song: Song) => {
    const songIdentifier = `${song.songName} - ${song.artistName}`;
    addSong(songIdentifier);
    toast({
      title: 'Added to playlist',
      description: `"${songIdentifier}" has been added to your playlist.`,
    });
  };

  return (
    <Card className="w-full max-w-5xl mx-auto border-2 shadow-lg">
      <CardHeader>
        <CardTitle className="font-headline text-2xl">Discover Music</CardTitle>
        <CardDescription>
          Browse songs from our collection. Click a genre to find something new.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="relative mb-6">
          <ScrollArea>
            <div className="flex space-x-2 pb-4">
              {genres.map((genre) => (
                <Button
                  key={genre}
                  variant={selectedGenre === genre ? 'default' : 'outline'}
                  onClick={() => setSelectedGenre(genre)}
                  className="shrink-0"
                >
                  {genre}
                </Button>
              ))}
            </div>
            <ScrollBar orientation="horizontal" />
          </ScrollArea>
        </div>

        <div>
          {isLoading && (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <Card key={i} className="animate-pulse">
                  <CardHeader>
                    <div className="h-5 w-3/4 bg-muted rounded-md" />
                    <div className="h-4 w-1/2 bg-muted rounded-md mt-1" />
                  </CardHeader>
                  <CardContent>
                    <div className="h-10 w-full bg-muted rounded-md" />
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
          {!isLoading && songs && songs.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {songs.map((song) => (
                <SongCard
                  key={song.id}
                  song={song}
                  onAdd={() => handleAddSong(song)}
                />
              ))}
            </div>
          )}
          {!isLoading && (!songs || songs.length === 0) && (
            <div className="text-center text-muted-foreground py-12">
              <p className="font-semibold">No songs found for this genre.</p>
              <p className="text-sm">
                Try selecting a different genre or check back later.
              </p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
