import { Heart } from 'lucide-react';
import { useFavorites } from '@/hooks/useFavorites';
import { Card, CardContent } from '@/components/ui/Card';
import { ProviderCard } from '@/components/ProviderCard';

export function FavoritesPage() {
  const { favoriteProviders, loading, toggleFavorite, isFavorite } = useFavorites();

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-bold gradient-text">My Favorites</h1>
        <p className="text-sm text-slate-500 mt-1">
          Your saved service providers
        </p>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="rounded-2xl bg-white/95 p-3 shadow-[0_14px_40px_rgba(15,23,42,0.06)] ring-1 ring-white/80">
              <div className="flex gap-3 animate-pulse">
                <div className="h-11 w-11 rounded-2xl bg-slate-200" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-slate-200 rounded w-3/4" />
                  <div className="h-3 bg-slate-200 rounded w-1/2" />
                  <div className="h-3 bg-slate-200 rounded w-1/3" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : favoriteProviders.length > 0 ? (
        <div className="space-y-3">
          {favoriteProviders.map((provider) => (
            <ProviderCard
              key={provider.user_id}
              provider={provider}
              isFavorite={isFavorite(provider.user_id)}
              onToggleFavorite={toggleFavorite}
            />
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="p-8 text-center">
            <div className="h-16 w-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-brand-soft to-accent-orange-soft flex items-center justify-center">
              <Heart className="h-8 w-8 text-brand" />
            </div>
            <h3 className="font-semibold text-slate-900 mb-1">No favorites yet</h3>
            <p className="text-slate-500 text-sm">
              Start exploring and save your favorite service providers!
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
