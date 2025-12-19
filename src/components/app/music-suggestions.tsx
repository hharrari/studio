'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { generateMusicSuggestions } from '@/ai/flows/generate-music-suggestions';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Textarea } from '@/components/ui/textarea';
import { Loader2 } from 'lucide-react';
import { usePlaylist } from '@/hooks/use-playlist';
import { useToast } from '@/hooks/use-toast';
import SongCard from './song-card';

const formSchema = z.object({
  preferences: z.string().min(10, 'Please describe your music taste in a bit more detail.'),
});

type FormValues = z.infer<typeof formSchema>;

export default function MusicSuggestions() {
  const [isLoading, setIsLoading] = useState(false);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const { addSong } = usePlaylist();
  const { toast } = useToast();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      preferences: '',
    },
  });

  async function onSubmit(values: FormValues) {
    setIsLoading(true);
    setSuggestions([]);
    try {
      const result = await generateMusicSuggestions(values);
      setSuggestions(result.suggestions);
    } catch (error) {
      console.error(error);
      toast({
        title: 'Error',
        description: 'Failed to get music suggestions. Please try again.',
        variant: 'destructive',
      });
    }
    setIsLoading(false);
  }

  const handleAddSong = (song: string) => {
    addSong(song);
    toast({
      title: 'Added to playlist',
      description: `"${song}" has been added to your playlist.`,
    });
  };

  return (
    <Card className="w-full max-w-3xl mx-auto border-2 shadow-lg">
      <CardHeader>
        <CardTitle className="font-headline text-2xl">Discover New Music</CardTitle>
        <CardDescription>Tell us what you're in the mood for, and we'll find your next favorite tracks.</CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="preferences"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Your Music Preferences</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="e.g., 'I love 80s synth-pop and modern indie rock. Artists like The Cure, Tame Impala, and LCD Soundsystem...'"
                      className="min-h-[100px] resize-y"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" disabled={isLoading} className="w-full sm:w-auto">
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {isLoading ? 'Generating...' : 'Get Suggestions'}
            </Button>
          </form>
        </Form>

        {(isLoading || suggestions.length > 0) && (
          <div className="mt-8">
            <h3 className="text-xl font-semibold mb-4 font-headline">Here's what we found for you:</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {isLoading && Array.from({ length: 6 }).map((_, i) => (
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
              {!isLoading && suggestions.map((song, index) => (
                <SongCard key={index} song={song} onAdd={() => handleAddSong(song)} />
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
