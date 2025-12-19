import AppHeader from '@/components/app/header';
import MusicSuggestions from '@/components/app/music-suggestions';
import AiDjTool from '@/components/app/ai-dj-tool';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Music, SlidersHorizontal } from 'lucide-react';
import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';

export default function Home() {
  const heroImage = PlaceHolderImages.find((p) => p.id === 'hero-background');

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <AppHeader />
      <main className="flex-grow container mx-auto px-4 py-8">
        <div className="relative w-full h-64 md:h-80 rounded-2xl overflow-hidden mb-8 shadow-lg">
          {heroImage && (
            <Image
              src={heroImage.imageUrl}
              alt={heroImage.description}
              fill
              className="object-cover"
              data-ai-hint={heroImage.imageHint}
              priority
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
          <div className="absolute bottom-0 left-0 p-6 md:p-8">
            <h1 className="text-4xl md:text-6xl font-bold text-white font-headline">
              TuneWise
            </h1>
            <p className="text-lg md:text-xl text-white/90 mt-2">
              Your personal AI-powered music guru.
            </p>
          </div>
        </div>

        <Tabs defaultValue="suggestions" className="w-full">
          <TabsList className="grid w-full max-w-md grid-cols-2 mx-auto">
            <TabsTrigger value="suggestions">
              <Music className="mr-2" />
              Suggestions
            </TabsTrigger>
            <TabsTrigger value="dj-tool">
              <SlidersHorizontal className="mr-2" />
              AI DJ Tool
            </TabsTrigger>
          </TabsList>
          <TabsContent value="suggestions" className="mt-6">
            <MusicSuggestions />
          </TabsContent>
          <TabsContent value="dj-tool" className="mt-6">
            <AiDjTool />
          </TabsContent>
        </Tabs>
      </main>
      <footer className="text-center p-4 text-muted-foreground text-sm">
        Powered by GenAI. Built with Next.js and Firebase.
      </footer>
    </div>
  );
}
