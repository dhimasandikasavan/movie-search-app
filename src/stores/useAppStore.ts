import {create} from 'zustand';
import {persist, createJSONStorage} from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type {Movie} from '../types/movie';

const MAX_RECENT_SEARCHES = 5;

export type Language = 'en-US' | 'id-ID';

interface AppState {
  recentSearches: string[];
  addRecentSearch: (keyword: string) => void;
  removeRecentSearch: (keyword: string) => void;
  clearRecentSearches: () => void;
  favorites: Movie[];
  toggleFavorite: (movie: Movie) => void;
  clearFavorites: () => void;
  isDarkMode: boolean;
  toggleDarkMode: () => void;
  language: Language;
  setLanguage: (lang: Language) => void;
}

const useAppStore = create<AppState>()(
  persist(
    set => ({
      recentSearches: [],
      addRecentSearch: (keyword: string) =>
        set(state => {
          const filtered = state.recentSearches.filter(k => k !== keyword);
          return {
            recentSearches: [keyword, ...filtered].slice(0, MAX_RECENT_SEARCHES),
          };
        }),
      removeRecentSearch: (keyword: string) =>
        set(state => ({
          recentSearches: state.recentSearches.filter(k => k !== keyword),
        })),
      clearRecentSearches: () => set({recentSearches: []}),
      favorites: [],
      toggleFavorite: (movie: Movie) =>
        set(state => {
          const exists = state.favorites.some(f => f.id === movie.id);
          return {
            favorites: exists
              ? state.favorites.filter(f => f.id !== movie.id)
              : [movie, ...state.favorites],
          };
        }),
      clearFavorites: () => set({favorites: []}),
      isDarkMode: false,
      toggleDarkMode: () => set(state => ({isDarkMode: !state.isDarkMode})),
      language: 'en-US' as Language,
      setLanguage: (lang: Language) => set({language: lang}),
    }),
    {
      name: 'app-store',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: state => ({
        recentSearches: state.recentSearches,
        favorites: state.favorites,
        isDarkMode: state.isDarkMode,
        language: state.language,
      }),
    },
  ),
);

export default useAppStore;
