import { useNavigate } from 'react-router-dom';
import { MapPin, Heart } from 'lucide-react';
import { ServiceProvider } from '@/types';
import { cn } from '@/utils/cn';

interface ProviderCardProps {
  provider: ServiceProvider;
  isFavorite?: boolean;
  onToggleFavorite?: (providerId: string) => void;
}

export function ProviderCard({ provider, isFavorite, onToggleFavorite }: ProviderCardProps) {
  const navigate = useNavigate();

  const formatDistance = (km: number | undefined) => {
    if (!km) return 'N/A';
    if (km < 1) return `${Math.round(km * 1000)}m`;
    return `${km.toFixed(1)}km`;
  };

  // Check if provider is new (no ratings yet)
  const isNew = !provider.avg_rating || provider.avg_rating === 0;

  return (
    <div 
      onClick={() => navigate(`/provider/${provider.user_id}`)}
      className="flex gap-3 rounded-2xl bg-white p-3 shadow-[0_14px_40px_rgba(15,23,42,0.06)] ring-1 ring-white/80 transition-all hover:-translate-y-0.5 hover:ring-brand/30 cursor-pointer active:scale-[0.99]"
    >
      {/* Left Avatar */}
      <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-brand/90 to-accent-orange/90 text-sm font-semibold text-white shadow-md flex-shrink-0">
        {provider.business_name?.charAt(0) || 'P'}
      </div>

      {/* Right Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-semibold text-slate-900 truncate">
              {provider.business_name}
            </h3>
            {isNew && (
              <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700">
                New
              </span>
            )}
          </div>
          {onToggleFavorite && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onToggleFavorite(provider.user_id);
              }}
              className="p-1 -mr-1 hover:bg-brand-soft rounded-full transition-colors"
            >
              <Heart
                className={cn(
                  'h-4 w-4 transition-colors',
                  isFavorite
                    ? 'text-red-500 fill-red-500'
                    : 'text-slate-300 hover:text-red-400'
                )}
              />
            </button>
          )}
        </div>

        <p className="text-[11px] text-slate-500 line-clamp-1 mt-0.5">
          {provider.description || 'No description available'}
        </p>

        {/* Meta Row */}
        <div className="flex flex-wrap items-center gap-2 mt-2 text-[11px] text-slate-500">
          {/* Rating */}
          <div className="flex items-center gap-1">
            <span>⭐</span>
            <span className="font-medium text-slate-700">
              {provider.avg_rating?.toFixed(1) || '-'}
            </span>
          </div>

          <span className="text-slate-300">•</span>

          {/* Distance */}
          <div className="flex items-center gap-1">
            <MapPin className="h-3 w-3" />
            <span>{formatDistance(provider.distance)}</span>
          </div>

          {/* Starting Price */}
          {provider.starting_price && (
            <>
              <span className="text-slate-300">•</span>
              <span className="font-medium text-emerald-600">
                From ${provider.starting_price}
              </span>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
