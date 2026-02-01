import { useState, useEffect, useCallback } from 'react';
import { supabase, calculateDistance, calculateRankScore } from '@/lib/supabase';
import { ServiceProvider, SearchFilters } from '@/types';
import { useAuth } from '@/contexts/AuthContext';

/**
 * Hook to fetch and manage service providers with ranking logic
 * 
 * RANKING ALGORITHM:
 * Providers are ranked using a combined score that balances:
 * - Rating (70% weight): Higher-rated providers appear first
 * - Proximity (30% weight): Closer providers get a ranking boost
 * 
 * Formula: rank_score = (rating * 0.7) + (1 / distance * 0.3)
 */
export function useProviders(filters?: SearchFilters) {
  const [providers, setProviders] = useState<ServiceProvider[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { userLocation } = useAuth();

  const fetchProviders = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      // Fetch providers with their services
      let query = supabase
        .from('service_providers')
        .select('*');

      const { data: providersData, error: providersError } = await query;

      if (providersError) throw providersError;

      if (!providersData || providersData.length === 0) {
        setProviders([]);
        return;
      }

      // Fetch services for all providers
      const providerIds = providersData.map(p => p.user_id);
      const { data: servicesData } = await supabase
        .from('services')
        .select('*')
        .in('provider_id', providerIds);

      // Fetch reviews for ratings
      const { data: reviewsData } = await supabase
        .from('reviews')
        .select('provider_id, rating')
        .in('provider_id', providerIds);

      // Calculate average ratings per provider
      const ratingsMap = new Map<string, { sum: number; count: number }>();
      reviewsData?.forEach(review => {
        const current = ratingsMap.get(review.provider_id) || { sum: 0, count: 0 };
        ratingsMap.set(review.provider_id, {
          sum: current.sum + review.rating,
          count: current.count + 1,
        });
      });

      // Calculate starting price per provider
      const pricesMap = new Map<string, number>();
      servicesData?.forEach(service => {
        const current = pricesMap.get(service.provider_id);
        if (!current || service.price < current) {
          pricesMap.set(service.provider_id, service.price);
        }
      });

      // Process providers with distance and ranking
      const processedProviders: ServiceProvider[] = providersData.map(provider => {
        // Calculate distance from user's location
        const distance = userLocation
          ? calculateDistance(
              userLocation.lat,
              userLocation.long,
              provider.lat,
              provider.long
            )
          : 0;

        // Get average rating
        const ratingData = ratingsMap.get(provider.user_id);
        const avgRating = ratingData
          ? ratingData.sum / ratingData.count
          : 0;

        // Calculate rank score using the formula:
        // rank_score = (rating * 0.7) + (1 / distance * 0.3)
        const rankScore = calculateRankScore(avgRating, distance);

        return {
          ...provider,
          distance,
          avg_rating: avgRating || undefined,
          starting_price: pricesMap.get(provider.user_id),
          rank_score: rankScore,
        };
      });

      // Apply filters
      let filteredProviders = processedProviders;

      if (filters?.query) {
        const searchQuery = filters.query.toLowerCase();
        filteredProviders = filteredProviders.filter(p =>
          p.business_name.toLowerCase().includes(searchQuery) ||
          p.description?.toLowerCase().includes(searchQuery)
        );
      }

      if (filters?.maxDistance && filters.maxDistance > 0) {
        filteredProviders = filteredProviders.filter(p =>
          (p.distance || 0) <= filters.maxDistance
        );
      }

      // Sort by rank score (highest first)
      // This implements the ranking requirement: higher score = higher rank
      filteredProviders.sort((a, b) => (b.rank_score || 0) - (a.rank_score || 0));

      setProviders(filteredProviders);
    } catch (err) {
      console.error('Error fetching providers:', err);
      setError('Failed to load service providers');
    } finally {
      setLoading(false);
    }
  }, [userLocation, filters?.query, filters?.maxDistance]);

  useEffect(() => {
    fetchProviders();
  }, [fetchProviders]);

  return { providers, loading, error, refetch: fetchProviders };
}

/**
 * Hook to fetch a single provider with full details
 */
export function useProvider(providerId: string | undefined) {
  const [provider, setProvider] = useState<ServiceProvider | null>(null);
  const [services, setServices] = useState<{ service_name: string; price: number }[]>([]);
  const [reviews, setReviews] = useState<{ rating: number; comment: string; user_name?: string; created_at?: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { userLocation } = useAuth();

  useEffect(() => {
    if (!providerId) return;

    const fetchProvider = async () => {
      try {
        setLoading(true);
        setError(null);

        // Fetch provider
        const { data: providerData, error: providerError } = await supabase
          .from('service_providers')
          .select('*')
          .eq('user_id', providerId)
          .single();

        if (providerError) throw providerError;

        // Calculate distance
        const distance = userLocation
          ? calculateDistance(
              userLocation.lat,
              userLocation.long,
              providerData.lat,
              providerData.long
            )
          : undefined;

        // Fetch services
        const { data: servicesData } = await supabase
          .from('services')
          .select('*')
          .eq('provider_id', providerId);

        // Fetch reviews with user names
        const { data: reviewsData } = await supabase
          .from('reviews')
          .select('*')
          .eq('provider_id', providerId)
          .order('created_at', { ascending: false });

        // Get user names for reviews
        const reviewsWithNames = await Promise.all(
          (reviewsData || []).map(async (review) => {
            const { data: userData } = await supabase
              .from('users')
              .select('name')
              .eq('id', review.user_id)
              .single();
            return {
              ...review,
              user_name: userData?.name || 'Anonymous',
            };
          })
        );

        // Calculate average rating
        const avgRating = reviewsWithNames.length > 0
          ? reviewsWithNames.reduce((sum, r) => sum + r.rating, 0) / reviewsWithNames.length
          : undefined;

        setProvider({
          ...providerData,
          distance,
          avg_rating: avgRating,
        });
        setServices(servicesData || []);
        setReviews(reviewsWithNames);
      } catch (err) {
        console.error('Error fetching provider:', err);
        setError('Failed to load provider details');
      } finally {
        setLoading(false);
      }
    };

    fetchProvider();
  }, [providerId, userLocation]);

  return { provider, services, reviews, loading, error };
}
