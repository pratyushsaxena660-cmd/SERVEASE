import { createClient } from '@supabase/supabase-js';

// Supabase configuration using environment variables
const supabaseUrl = 'https://krflsqwkrkkmgcupqzyh.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImtyZmxzcXdrcmtrbWdjdXBxenloIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njk5NjYyNDAsImV4cCI6MjA4NTU0MjI0MH0.HOsTpAEusZagom-It3Dvf3mInDBfStKH_Jas_b6UT4Q';

// Create a single Supabase client for interacting with your database
export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true,
  },
});

/**
 * Calculate distance between two coordinates using Haversine formula
 * @param lat1 - Latitude of point 1
 * @param lon1 - Longitude of point 1
 * @param lat2 - Latitude of point 2
 * @param lon2 - Longitude of point 2
 * @returns Distance in kilometers
 */
export function calculateDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371; // Earth's radius in kilometers
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function toRad(deg: number): number {
  return deg * (Math.PI / 180);
}

/**
 * Calculate rank score for a provider
 * 
 * RANKING LOGIC:
 * rank_score = (rating * 0.7) + (1 / distance * 0.3)
 * 
 * This formula balances:
 * - Rating (70% weight): Higher rated providers rank better
 * - Proximity (30% weight): Closer providers get a boost
 * 
 * The 1/distance factor ensures nearby providers get higher scores
 * while preventing division by zero by using max(distance, 0.1)
 * 
 * @param rating - Average rating (1-5)
 * @param distance - Distance in kilometers
 * @returns Combined rank score
 */
export function calculateRankScore(rating: number, distance: number): number {
  // Ensure minimum distance of 0.1km to prevent division by zero
  const safeDistance = Math.max(distance, 0.1);
  
  // Normalize the distance factor (capped at 10 for very close providers)
  const distanceFactor = Math.min(1 / safeDistance, 10);
  
  // Combined score formula
  const rankScore = (rating * 0.7) + (distanceFactor * 0.3);
  
  return rankScore;
}
