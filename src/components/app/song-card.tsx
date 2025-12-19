'use client';

import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Play, Plus } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import type { Song } from './music-suggestions';

interface SongCardProps {
  song: Song | { songName: string, artistName: string };
  onAdd: () => void;
}

export default function SongCard({ song, onAdd }: SongCardProps) {
  const { toast } = useToast();
  
  const handlePlay = () => {
    toast({
      title: 'Feature coming soon!',
      description: 'Song previews are not yet available.',
    });
  };

  const songName = 'songName' in song ? song.songName : song.toString().split(' - ')[0];
  const artistName = 'artistName' in song ? song.artistName : song.toString().split(' - ')[1] || '';

  return (
    <Card className="flex flex-col justify-between transform transition-transform duration-300 hover:scale-105 hover:shadow-xl bg-card">
      <CardHeader>
        <CardTitle className="text-lg truncate">{songName}</CardTitle>
        <CardDescription className="truncate">{artistName}</CardDescription>
      </CardHeader>
      <CardFooter className="flex justify-end pt-4">
        <Button variant="ghost" size="icon" onClick={handlePlay} className="mr-2">
          <Play className="h-5 w-5" />
          <span className="sr-only">Play preview</span>
        </Button>
        <Button variant="outline" size="icon" onClick={onAdd}>
          <Plus className="h-5 w-5" />
          <span className="sr-only">Add to playlist</span>
        </Button>
      </CardFooter>
    </Card>
  );
}
