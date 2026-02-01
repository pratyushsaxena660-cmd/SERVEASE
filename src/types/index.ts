// Database types matching Supabase schema

export type UserRole = 'customer' | 'provider' | 'admin';

export interface User {
  id: string;
  name: string;
  role: UserRole;
  email?: string;
}

export interface ServiceProvider {
  user_id: string;
  business_name: string;
  description: string;
  lat: number;
  long: number;
  address: string;
  phone: string;
  // Computed fields
  distance?: number;
  avg_rating?: number;
  starting_price?: number;
  rank_score?: number;
}

export interface Service {
  id?: string;
  provider_id: string;
  service_name: string;
  price: number;
}

export interface Review {
  id?: string;
  provider_id: string;
  user_id: string;
  rating: number;
  comment: string;
  created_at?: string;
  user_name?: string;
}

export interface Favorite {
  id?: string;
  user_id: string;
  provider_id: string;
}

export interface LoyaltyPoints {
  id?: string;
  user_id: string;
  provider_id: string;
  points: number;
}

export interface Report {
  id?: string;
  reporter_id: string;
  provider_id: string;
  reason: string;
  status: 'pending' | 'reviewed' | 'resolved';
  created_at?: string;
}

// Extended types for UI
export interface ProviderWithDetails extends ServiceProvider {
  services?: Service[];
  reviews?: Review[];
  is_favorite?: boolean;
  loyalty_points?: number;
}

export interface SearchFilters {
  query: string;
  category: string;
  maxDistance: number;
}
