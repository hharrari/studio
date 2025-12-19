'use client';

import { useState, useEffect, useCallback } from 'react';
import { PlaylistContext } from './use-playlist';

export function PlaylistProvider({ children }: { children: React.ReactNode }) {
  const [playlist, setPlaylist] = useState<string[]>([]);
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    try {
      const storedPlaylist = localStorage.getItem('tunewise-playlist');
      if (storedPlaylist) {
        setPlaylist(JSON.parse(storedPlaylist));
      }
    } catch (error) {
      console.error("Failed to load playlist from localStorage", error);
    }
    setIsHydrated(true);
  }, []);

  useEffect(() => {
    if (isHydrated) {
      try {
        localStorage.setItem('tunewise-playlist', JSON.stringify(playlist));
      } catch (error) {
        console.error("Failed to save playlist to localStorage", error);
      }
    }
  }, [playlist, isHydrated]);

  const addSong = useCallback((song: string) => {
    setPlaylist((prev) => (prev.includes(song) ? prev : [...prev, song]));
  }, []);

  const removeSong = useCallback((song: string) => {
    setPlaylist((prev) => prev.filter((s) => s !== song));
  }, []);

  const clearPlaylist = useCallback(() => {
    setPlaylist([]);
  }, []);

  const value = { playlist, addSong, removeSong, clearPlaylist };

  return (
    <PlaylistContext.Provider value={value}>
      {children}
    </PlaylistContext.Provider>
  );
}
