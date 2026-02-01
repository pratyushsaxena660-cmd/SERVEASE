import { useState, useEffect, useCallback } from 'react';
import { supabase, calculateDistance } from '@/lib/supabase';
import { ServiceProvider } from '@/types';
import { useAuth } from '@/contexts/AuthContext';
import { addToast } from '@/components/ui/Toast';

export function useFavorites() {
  const [favorites, setFavorites] = useState<Set<string>>(new Set());
  const [favoriteProviders, setFavoriteProviders] = useState<ServiceProvider[]>([]);
  const [loading, setLoading] = useState(true);
  const { user, userLocation } = useAuth();

  // Fetch user's favorites
  const fetchFavorites = useCallback(async () => {
    if (!user) {
      setFavorites(new Set());
      setFavoriteProviders([]);
      setLoading(false);
      return;
    }

    try {
      const { data, error } = await supabase
        .from('favorites')
        .select('provider_id')
        .eq('user_id', user.id);

      if (error) throw error;

      const favoriteIds = new Set(data?.map(f => f.provider_id) || []);
      setFavorites(favoriteIds);

      // Fetch full provider details for favorites page
      if (favoriteIds.size > 0) {
        const { data: providersData } = await supabase
          .from('service_providers')
          .select('*')
          .in('user_id', Array.from(favoriteIds));

        // Fetch reviews for ratings
        const { data: reviewsData } = await supabase
          .from('reviews')
          .select('provider_id, rating')
          .in('provider_id', Array.from(favoriteIds));

        // Calculate average ratings
        const ratingsMap = new Map<string, { sum: number; count: number }>();
        reviewsData?.forEach(review => {
          const current = ratingsMap.get(review.provider_id) || { sum: 0, count: 0 };
          ratingsMap.set(review.provider_id, {
            sum: current.sum + review.rating,
            count: current.count + 1,
          });
        });

        const processedProviders = providersData?.map(provider => {
          const distance = userLocation
            ? calculateDistance(
                userLocation.lat,
                userLocation.long,
                provider.lat,
                provider.long
              )
            : undefined;

          const ratingData = ratingsMap.get(provider.user_id);
          const avgRating = ratingData
            ? ratingData.sum / ratingData.count
            : undefined;

          return {
            ...provider,
            distance,
            avg_rating: avgRating,
          };
        }) || [];

        setFavoriteProviders(processedProviders);
      } else {
        setFavoriteProviders([]);
      }
    } catch (err) {
      console.error('Error fetching favorites:', err);
    } finally {
      setLoading(false);
    }
  }, [user, userLocation]);

  useEffect(() => {
    fetchFavorites();
  }, [fetchFavorites]);

  const toggleFavorite = async (providerId: string) => {
    if (!user) {
      addToast('error', 'Please log in to save favorites');
      return;
    }

    const isFavorite = favorites.has(providerId);

    try {
      if (isFavorite) {
        // Remove favorite
        const { error } = await supabase
          .from('favorites')
          .delete()
          .eq('user_id', user.id)
          .eq('provider_id', providerId);

        if (error) throw error;

        setFavorites(prev => {
          const next = new Set(prev);
          next.delete(providerId);
          return next;
        });
        setFavoriteProviders(prev => prev.filter(p => p.user_id !== providerId));
        addToast('success', 'Removed from favorites');
      } else {
        // Add favorite
        const { error } = await supabase
          .from('favorites')
          .insert({
            user_id: user.id,
            provider_id: providerId,
          });

        if (error) throw error;

        setFavorites(prev => new Set([...prev, providerId]));
        addToast('success', 'Added to favorites');
        // Refetch to get the full provider details
        fetchFavorites();
      }
    } catch (err) {
      console.error('Error toggling favorite:', err);
      addToast('error', 'Failed to update favorite');
    }
  };

  const isFavorite = (providerId: string) => favorites.has(providerId);

  return {
    favorites,
    favoriteProviders,
    loading,
    toggleFavorite,
    isFavorite,
    refetch: fetchFavorites,
  };
}
