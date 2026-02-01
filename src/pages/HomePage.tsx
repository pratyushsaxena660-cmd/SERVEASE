import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, MapPin, Wrench, Utensils, Scissors, Truck, Paintbrush, Laptop } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useProviders } from '@/hooks/useProviders';
import { useFavorites } from '@/hooks/useFavorites';
import { Card, CardContent } from '@/components/ui/Card';
import { ProviderCard } from '@/components/ProviderCard';

const categories = [
  { id: 'plumbing', name: 'Plumbing', icon: Wrench, count: 12 },
  { id: 'food', name: 'Food', icon: Utensils, count: 24 },
  { id: 'beauty', name: 'Beauty', icon: Scissors, count: 8 },
  { id: 'delivery', name: 'Delivery', icon: Truck, count: 15 },
  { id: 'painting', name: 'Painting', icon: Paintbrush, count: 6 },
  { id: 'tech', name: 'Tech', icon: Laptop, count: 19 },
];

export function HomePage() {
  const [searchQuery, setSearchQuery] = useState('');
  const { user, userLocation } = useAuth();
  const navigate = useNavigate();
  const { providers, loading } = useProviders();
  const { isFavorite, toggleFavorite } = useFavorites();

  // Get top rated providers (first 5)
  const topProviders = providers.slice(0, 5);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    navigate(`/search?q=${encodeURIComponent(searchQuery)}`);
  };

  return (
    <div className="space-y-6">
      {/* Hero Section */}
      <div className="pt-2">
        {/* Warm Badge */}
        <div className="inline-flex items-center gap-1.5 rounded-full bg-accent-orange-soft px-3 py-1 mb-3">
          <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
          <span className="text-[11px] font-medium text-amber-700">
            Verified local service providers near you
          </span>
        </div>
        
        {/* Gradient Title */}
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight gradient-text">
          {user ? `Hello, ${user.name?.split(' ')[0] || 'there'}!` : 'Find Local Services'}
        </h1>
        <p className="max-w-xl text-sm text-slate-600 mt-2">
          Discover trusted service providers near you. Book instantly, pay securely.
        </p>
        
        {/* Location Indicator */}
        <div className="flex items-center gap-1.5 text-xs text-slate-500 mt-3">
          <MapPin className="h-3.5 w-3.5" />
          <span>
            {userLocation
              ? `Near you (${userLocation.lat.toFixed(2)}, ${userLocation.long.toFixed(2)})`
              : 'Location unavailable'}
          </span>
        </div>
      </div>

      {/* Search Card */}
      <form onSubmit={handleSearch}>
        <div className="rounded-2xl bg-white/95 p-2.5 sm:p-3 shadow-[0_14px_40px_rgba(15,23,42,0.06)] ring-1 ring-white/60 sm:flex sm:items-center sm:gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
            <input
              type="text"
              placeholder="Search for services..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50/80 pl-10 pr-4 text-sm text-slate-800 placeholder:text-slate-400 focus:border-brand focus:ring-[1.5px] focus:ring-brand/60 focus:outline-none transition-all"
            />
          </div>
          <button
            type="submit"
            className="mt-2 sm:mt-0 h-11 w-full sm:w-auto rounded-xl bg-gradient-to-r from-brand to-accent-orange px-5 text-sm font-semibold text-white shadow-[0_14px_40px_rgba(15,23,42,0.06)] hover:opacity-90 transition-opacity"
          >
            Search
          </button>
        </div>
      </form>

      {/* Categories Section */}
      <div className="mt-6 sm:mt-7 space-y-3">
        <h2 className="text-sm font-semibold text-slate-700 uppercase tracking-wide">Categories</h2>
        <div className="rounded-2xl bg-white/90 p-2.5 shadow-[0_14px_40px_rgba(15,23,42,0.06)] ring-1 ring-white/70">
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
            {categories.map((category) => (
              <button
                key={category.id}
                onClick={() => navigate(`/search?category=${category.id}`)}
                className="flex flex-col items-start gap-1.5 rounded-2xl bg-accent-orange-soft px-3 py-2.5 text-left transition-all hover:-translate-y-0.5 hover:shadow-[0_14px_40px_rgba(15,23,42,0.06)] active:scale-[0.98]"
              >
                <div className="inline-flex h-7 w-7 items-center justify-center rounded-xl bg-white shadow-sm">
                  <category.icon className="h-4 w-4 text-amber-700" />
                </div>
                <span className="text-xs font-medium text-amber-900">{category.name}</span>
                <span className="text-[10px] text-amber-700/80">{category.count} providers</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Top Providers */}
      <div className="mt-6">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-semibold text-slate-700 uppercase tracking-wide">Top Rated Near You</h2>
          <button
            onClick={() => navigate('/search')}
            className="text-xs font-medium text-brand hover:text-brand-dark transition-colors"
          >
            See all →
          </button>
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
        ) : topProviders.length > 0 ? (
          <div className="space-y-3">
            {topProviders.map((provider) => (
              <ProviderCard
                key={provider.user_id}
                provider={provider}
                isFavorite={isFavorite(provider.user_id)}
                onToggleFavorite={user?.role === 'customer' ? toggleFavorite : undefined}
              />
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="p-8 text-center">
              <p className="text-slate-500">No service providers found in your area yet.</p>
              {user?.role === 'provider' && (
                <button
                  onClick={() => navigate('/dashboard')}
                  className="mt-3 text-brand font-medium hover:text-brand-dark transition-colors"
                >
                  Set up your business profile
                </button>
              )}
            </CardContent>
          </Card>
        )}
      </div>

      {/* CTA for non-logged in users */}
      {!user && (
        <div className="rounded-2xl bg-gradient-to-r from-brand to-accent-orange p-6 text-center shadow-[0_22px_80px_rgba(15,23,42,0.22)]">
          <h3 className="text-xl font-bold text-white mb-2">
            Ready to get started?
          </h3>
          <p className="text-white/90 text-sm mb-4">
            Create an account to save favorites, earn loyalty points, and more!
          </p>
          <button
            onClick={() => navigate('/signup')}
            className="px-6 py-2.5 bg-white text-brand font-semibold rounded-xl hover:bg-white/90 transition-colors shadow-lg"
          >
            Sign Up Free
          </button>
        </div>
      )}
    </div>
  );
}
