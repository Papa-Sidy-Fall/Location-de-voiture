import { useState, useEffect } from 'react';

interface FavoriteProperty {
  id: number;
  addedAt: number;
}

export function useFavorites() {
  const [favorites, setFavorites] = useState<number[]>([]);

  useEffect(() => {
    const stored = localStorage.getItem('favorites');
    if (stored) {
      try {
        const parsed: FavoriteProperty[] = JSON.parse(stored);
        setFavorites(parsed.map(f => f.id));
      } catch (e) {
        console.error('Error loading favorites:', e);
      }
    }
  }, []);

  const toggleFavorite = (id: number) => {
    setFavorites(prev => {
      const newFavorites = prev.includes(id)
        ? prev.filter(fav => fav !== id)
        : [...prev, id];
      
      const favoritesWithTimestamp: FavoriteProperty[] = newFavorites.map(favId => ({
        id: favId,
        addedAt: Date.now()
      }));
      
      localStorage.setItem('favorites', JSON.stringify(favoritesWithTimestamp));
      return newFavorites;
    });
  };

  const isFavorite = (id: number) => favorites.includes(id);

  return { favorites, toggleFavorite, isFavorite };
}
