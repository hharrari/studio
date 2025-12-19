'use client';

import { useState } from 'react';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query, where, limit } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Loader2 } from 'lucide-react';
import { usePlaylist } from '@/hooks/use-playlist';
import { useToast } from '@/hooks/use-toast';
import SongCard from './song-card';
import { genres } from '@/lib/music-data';

export type Song = {
  id: string;
  songName: string;
  artistName: string;
  genre: string;
}

export default function MusicSuggestions() {
  const [selectedGenre, setSelectedGenre] = useState<string>('');
  const { addSong } = usePlaylist();
  const { toast } = useToast();
  const firestore = useFirestore();

  const songsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    const songsCollection = collection(firestore, 'songs');
    if (selectedGenre && selectedGenre !== 'all') {
      return query(songsCollection, where('genre', '==', selectedGenre), limit(12));
    }
    return query(songsCollection, limit(12));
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

  const handleGenreChange = (value: string) => {
    setSelectedGenre(value === 'all' ? '' : value);
  };

  return (
    <Card className="w-full max-w-5xl mx-auto border-2 shadow-lg">
      <CardHeader>
        <CardTitle className="font-headline text-2xl">Discover Music</CardTitle>
        <CardDescription>Browse songs from our collection. Filter by genre to find something new.</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <Select onValueChange={handleGenreChange} value={selectedGenre || 'all'}>
            <SelectTrigger className="w-full sm:w-[200px]">
              <SelectValue placeholder="Filter by genre" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Genres</SelectItem>
              {genres.map(g => <SelectItem key={g} value={g}>{g}</SelectItem>)}
            </SelectContent>
          </Select>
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
                <SongCard key={song.id} song={{...song, id: song.id.toString()}} onAdd={() => handleAddSong(song)} />
              ))}
            </div>
          )}
          {!isLoading && (!songs || songs.length === 0) && (
            <div className="text-center text-muted-foreground py-12">
              <p className="font-semibold">No songs found.</p>
              <p className="text-sm">Try selecting a different genre or check back later.</p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
