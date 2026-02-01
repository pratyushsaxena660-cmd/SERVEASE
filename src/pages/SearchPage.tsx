import { useState, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useProviders } from '@/hooks/useProviders';
import { useFavorites } from '@/hooks/useFavorites';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { ProviderCard } from '@/components/ProviderCard';
import { BottomSheet } from '@/components/ui/Modal';
import { cn } from '@/utils/cn';

const distanceOptions = [
  { value: 0, label: 'Any distance' },
  { value: 1, label: 'Within 1 km' },
  { value: 5, label: 'Within 5 km' },
  { value: 10, label: 'Within 10 km' },
  { value: 25, label: 'Within 25 km' },
];

export function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [searchQuery, setSearchQuery] = useState(searchParams.get('q') || '');
  const [showFilters, setShowFilters] = useState(false);
  const [maxDistance, setMaxDistance] = useState(0);
  const { user } = useAuth();
  const { isFavorite, toggleFavorite } = useFavorites();

  // Create filters object
  const filters = useMemo(() => ({
    query: searchQuery,
    category: searchParams.get('category') || '',
    maxDistance,
  }), [searchQuery, searchParams, maxDistance]);

  const { providers, loading } = useProviders(filters);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchParams(prev => {
      if (searchQuery) {
        prev.set('q', searchQuery);
      } else {
        prev.delete('q');
      }
      return prev;
    });
  };

  const clearFilters = () => {
    setSearchQuery('');
    setMaxDistance(0);
    setSearchParams({});
  };

  const hasActiveFilters = searchQuery || maxDistance > 0 || searchParams.get('category');

  return (
    <div className="space-y-4">
      {/* Search Header */}
      <div className="sticky top-0 z-30 -mx-3 px-3 py-3 bg-transparent">
        <div className="rounded-2xl bg-white/95 p-2.5 shadow-[0_14px_40px_rgba(15,23,42,0.06)] ring-1 ring-white/60">
          <form onSubmit={handleSearch} className="flex gap-2">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
              <input
                type="text"
                placeholder="Search services or providers..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50/80 pl-10 pr-4 text-sm text-slate-800 placeholder:text-slate-400 focus:border-brand focus:ring-[1.5px] focus:ring-brand/60 focus:outline-none transition-all"
              />
            </div>
            <button
              type="button"
              onClick={() => setShowFilters(true)}
              className={cn(
                'h-11 w-11 flex items-center justify-center rounded-xl border transition-all',
                hasActiveFilters
                  ? 'bg-gradient-to-r from-brand to-accent-orange border-transparent text-white shadow-md'
                  : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
              )}
            >
              <SlidersHorizontal className="h-5 w-5" />
            </button>
          </form>

          {/* Active Filters */}
          {hasActiveFilters && (
            <div className="flex items-center gap-2 mt-2.5 overflow-x-auto pb-1">
              {searchParams.get('category') && (
                <span className="inline-flex items-center gap-1 px-3 py-1 bg-brand-soft text-brand-dark rounded-full text-xs font-medium whitespace-nowrap">
                  {searchParams.get('category')}
                  <button
                    onClick={() => setSearchParams(prev => { prev.delete('category'); return prev; })}
                    className="hover:bg-brand/20 rounded-full p-0.5"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              )}
              {maxDistance > 0 && (
                <span className="inline-flex items-center gap-1 px-3 py-1 bg-accent-orange-soft text-amber-800 rounded-full text-xs font-medium whitespace-nowrap">
                  Within {maxDistance} km
                  <button
                    onClick={() => setMaxDistance(0)}
                    className="hover:bg-amber-100 rounded-full p-0.5"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              )}
              <button
                onClick={clearFilters}
                className="text-xs text-slate-500 hover:text-slate-700 whitespace-nowrap"
              >
                Clear all
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Results Count */}
      <div className="flex items-center justify-between">
        <p className="text-xs text-slate-500">
          {loading ? 'Searching...' : `${providers.length} provider${providers.length !== 1 ? 's' : ''} found`}
        </p>
      </div>

      {/* Results */}
      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3, 4].map((i) => (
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
      ) : providers.length > 0 ? (
        <div className="space-y-3">
          {providers.map((provider) => (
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
            <div className="h-16 w-16 mx-auto mb-4 rounded-2xl bg-brand-soft flex items-center justify-center">
              <Search className="h-8 w-8 text-brand" />
            </div>
            <h3 className="font-semibold text-slate-900 mb-1">No results found</h3>
            <p className="text-slate-500 text-sm">
              Try adjusting your search or filters to find what you're looking for.
            </p>
            {hasActiveFilters && (
              <Button
                variant="outline"
                className="mt-4"
                onClick={clearFilters}
              >
                Clear all filters
              </Button>
            )}
          </CardContent>
        </Card>
      )}

      {/* Filters Bottom Sheet */}
      <BottomSheet
        isOpen={showFilters}
        onClose={() => setShowFilters(false)}
        title="Filters"
      >
        <div className="space-y-6">
          {/* Distance Filter */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-3">
              Maximum Distance
            </label>
            <div className="grid grid-cols-2 gap-2">
              {distanceOptions.map((option) => (
                <button
                  key={option.value}
                  onClick={() => setMaxDistance(option.value)}
                  className={cn(
                    'px-4 py-3 rounded-xl text-sm font-medium transition-colors',
                    maxDistance === option.value
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  )}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>

          {/* Apply Button */}
          <Button
            className="w-full"
            onClick={() => setShowFilters(false)}
          >
            Apply Filters
          </Button>
        </div>
      </BottomSheet>
    </div>
  );
}
