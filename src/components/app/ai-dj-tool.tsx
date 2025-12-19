'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { genres, tempos, keys, scales } from '@/lib/music-data';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Loader2 } from 'lucide-react';
import { usePlaylist } from '@/hooks/use-playlist';
import { useToast } from '@/hooks/use-toast';
import SongCard from './song-card';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query, where, limit } from 'firebase/firestore';
import type { Song } from './music-suggestions';


const formSchema = z.object({
  genre: z.string().min(1, 'Please select a genre.'),
  tempo: z.string().min(1, 'Please select a tempo.'),
  key: z.string().min(1, 'Please select a key.'),
  scale: z.string().min(1, 'Please select a scale.'),
  userPreferences: z.string().optional(),
});

type FormValues = z.infer<typeof formSchema>;

export default function AiDjTool() {
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<Song[] | null>(null);
  const { addSong } = usePlaylist();
  const { toast } = useToast();
  const firestore = useFirestore();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      userPreferences: '',
    },
  });

  async function onSubmit(values: FormValues) {
    setIsLoading(true);
    setResult(null);
    try {
      const songsQuery = query(
        collection(firestore, 'songs'),
        where('genre', '==', values.genre),
        limit(6)
      );
      const unsubscribe = onSnapshot(songsQuery, (snapshot) => {
        const songs = snapshot.docs.map(doc => ({...doc.data(), id: doc.id } as Song));
        setResult(songs);
        setIsLoading(false);
        unsubscribe();
      }, (error) => {
        console.error(error);
        toast({
          title: 'Error',
          description: 'Failed to generate DJ mix. Please try again.',
          variant: 'destructive',
        });
        setIsLoading(false);
      });

    } catch (error) {
      console.error(error);
      toast({
        title: 'Error',
        description: 'Failed to generate DJ mix. Please try again.',
        variant: 'destructive',
      });
      setIsLoading(false);
    }
  }
  
  const handleAddSong = (song: Song) => {
    const songIdentifier = `${song.songName} - ${song.artistName}`;
    addSong(songIdentifier);
    toast({
      title: 'Added to playlist',
      description: `"${songIdentifier}" has been added to your playlist.`,
    });
  };

  return (
    <Card className="w-full max-w-3xl mx-auto border-2 shadow-lg">
      <CardHeader>
        <CardTitle className="font-headline text-2xl">DJ Mix Generator</CardTitle>
        <CardDescription>Craft the perfect mix. Select the genre, tempo, and key to get started.</CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField control={form.control} name="genre" render={({ field }) => (
                <FormItem>
                  <FormLabel>Genre</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl><SelectTrigger><SelectValue placeholder="Select a genre" /></SelectTrigger></FormControl>
                    <SelectContent>{genres.map(g => <SelectItem key={g} value={g}>{g}</SelectItem>)}</SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )} />

              <FormField control={form.control} name="tempo" render={({ field }) => (
                <FormItem>
                  <FormLabel>Tempo</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl><SelectTrigger><SelectValue placeholder="Select a tempo" /></SelectTrigger></FormControl>
                    <SelectContent>{tempos.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )} />

              <FormField control={form.control} name="key" render={({ field }) => (
                <FormItem>
                  <FormLabel>Key</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl><SelectTrigger><SelectValue placeholder="Select a key" /></SelectTrigger></FormControl>
                    <SelectContent>{keys.map(k => <SelectItem key={k} value={k}>{k}</SelectItem>)}</SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )} />
              
              <FormField control={form.control} name="scale" render={({ field }) => (
                <FormItem>
                  <FormLabel>Scale</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl><SelectTrigger><SelectValue placeholder="Select a scale" /></SelectTrigger></FormControl>
                    <SelectContent>{scales.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )} />
            </div>

            <FormField control={form.control} name="userPreferences" render={({ field }) => (
                <FormItem>
                  <FormLabel>Additional Preferences (Optional)</FormLabel>
                  <FormControl><Input placeholder="e.g., 'energetic tracks', 'focus on 90s'" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
            
            <Button type="submit" disabled={isLoading} className="w-full sm:w-auto">
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {isLoading ? 'Generating Mix...' : 'Generate Mix'}
            </Button>
          </form>
        </Form>

        {(isLoading || result) && (
          <div className="mt-8">
            <h3 className="text-xl font-semibold mb-4 font-headline">{isLoading ? 'Generating your mix...' : 'Your Generated Mix'}</h3>
            {isLoading && (
              <div className="space-y-6">
                <div className="space-y-2">
                  <div className="h-6 w-3/4 bg-muted rounded-md animate-pulse" />
                  <div className="h-4 w-full bg-muted rounded-md animate-pulse" />
                  <div className="h-4 w-5/6 bg-muted rounded-md animate-pulse" />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-6">
                  {Array.from({ length: 3 }).map((_, i) => (
                    <Card key={i} className="animate-pulse">
                        <CardHeader><div className="h-5 w-3/4 bg-muted rounded-md" /><div className="h-4 w-1/2 bg-muted rounded-md mt-1" /></CardHeader>
                        <CardFooter><div className="h-10 w-full bg-muted rounded-md" /></CardFooter>
                    </Card>
                  ))}
                </div>
              </div>
            )}
            {!isLoading && result && (
              <Card className="bg-secondary/50">
                <CardHeader>
                  <CardTitle>Suggested Tracks:</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {result.map((song, index) => (
                      <SongCard key={index} song={song} onAdd={() => handleAddSong(song)} />
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
