'use client';

import { createContext, useContext } from 'react';

type PlaylistContextType = {
  playlist: string[];
  addSong: (song: string) => void;
  removeSong: (song: string) => void;
  clearPlaylist: () => void;
};

export const PlaylistContext = createContext<PlaylistContextType | undefined>(undefined);

export function usePlaylist() {
  const context = useContext(PlaylistContext);
  if (context === undefined) {
    throw new Error('usePlaylist must be used within a PlaylistProvider');
  }
  return context;
}
