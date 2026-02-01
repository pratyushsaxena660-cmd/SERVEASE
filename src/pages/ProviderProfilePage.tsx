import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { MapPin, Phone, Star, Heart, Flag, Gift, ArrowLeft, MessageCircle } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useProvider } from '@/hooks/useProviders';
import { useFavorites } from '@/hooks/useFavorites';
import { supabase } from '@/lib/supabase';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { StarRating } from '@/components/ui/StarRating';
import { Textarea } from '@/components/ui/Textarea';
import { BottomSheet } from '@/components/ui/Modal';
import { addToast } from '@/components/ui/Toast';
import { cn } from '@/utils/cn';

export function ProviderProfilePage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { provider, services, reviews, loading, error } = useProvider(id);
  const { isFavorite, toggleFavorite } = useFavorites();
  
  // Local state
  const [loyaltyPoints, setLoyaltyPoints] = useState(0);
  const [showReviewSheet, setShowReviewSheet] = useState(false);
  const [showReportSheet, setShowReportSheet] = useState(false);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [reportReason, setReportReason] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Fetch loyalty points for this provider
  useEffect(() => {
    if (user && id) {
      supabase
        .from('loyalty_points')
        .select('points')
        .eq('user_id', user.id)
        .eq('provider_id', id)
        .single()
        .then(({ data }) => {
          setLoyaltyPoints(data?.points || 0);
        });
    }
  }, [user, id]);

  const handleSubmitReview = async () => {
    if (!user || !id) return;

    setSubmitting(true);
    try {
      const { error } = await supabase.from('reviews').insert({
        provider_id: id,
        user_id: user.id,
        rating: reviewRating,
        comment: reviewComment,
      });

      if (error) throw error;

      // Award loyalty points for leaving a review
      await incrementLoyaltyPoints(10);

      addToast('success', 'Review submitted! +10 loyalty points');
      setShowReviewSheet(false);
      setReviewComment('');
      setReviewRating(5);
      // Refresh page to show new review
      window.location.reload();
    } catch (err) {
      console.error('Error submitting review:', err);
      addToast('error', 'Failed to submit review');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmitReport = async () => {
    if (!user || !id || !reportReason.trim()) return;

    setSubmitting(true);
    try {
      const { error } = await supabase.from('reports').insert({
        reporter_id: user.id,
        provider_id: id,
        reason: reportReason,
        status: 'pending',
      });

      if (error) throw error;

      addToast('success', 'Report submitted. We will review it shortly.');
      setShowReportSheet(false);
      setReportReason('');
    } catch (err) {
      console.error('Error submitting report:', err);
      addToast('error', 'Failed to submit report');
    } finally {
      setSubmitting(false);
    }
  };

  // Increment loyalty points (mock logic - in production this would be triggered by purchases)
  const incrementLoyaltyPoints = async (points: number) => {
    if (!user || !id) return;

    const { data: existing } = await supabase
      .from('loyalty_points')
      .select('*')
      .eq('user_id', user.id)
      .eq('provider_id', id)
      .single();

    if (existing) {
      await supabase
        .from('loyalty_points')
        .update({ points: existing.points + points })
        .eq('user_id', user.id)
        .eq('provider_id', id);
      setLoyaltyPoints(existing.points + points);
    } else {
      await supabase.from('loyalty_points').insert({
        user_id: user.id,
        provider_id: id,
        points,
      });
      setLoyaltyPoints(points);
    }
  };

  if (loading) {
    return (
      <div className="animate-pulse space-y-4">
        <div className="h-48 bg-white/50 rounded-2xl" />
        <div className="h-8 bg-white/50 rounded w-2/3" />
        <div className="h-4 bg-white/50 rounded w-1/2" />
        <div className="h-32 bg-white/50 rounded-2xl" />
      </div>
    );
  }

  if (error || !provider) {
    return (
      <Card>
        <CardContent className="p-8 text-center">
          <p className="text-slate-500">Provider not found</p>
          <Button variant="outline" className="mt-4" onClick={() => navigate(-1)}>
            Go Back
          </Button>
        </CardContent>
      </Card>
    );
  }

  const formatDistance = (km: number | undefined) => {
    if (!km) return 'N/A';
    if (km < 1) return `${Math.round(km * 1000)}m away`;
    return `${km.toFixed(1)}km away`;
  };

  return (
    <div className="space-y-4 pb-24">
      {/* Back Button */}
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-slate-600 hover:text-slate-900 -ml-1"
      >
        <ArrowLeft className="h-5 w-5" />
        <span className="text-sm font-medium">Back</span>
      </button>

      {/* Hero Section */}
      <div className="relative">
        <div className="h-48 rounded-2xl bg-gradient-to-br from-brand to-accent-orange flex items-center justify-center shadow-[0_22px_80px_rgba(15,23,42,0.22)]">
          <span className="text-6xl font-bold text-white/90">
            {provider.business_name?.charAt(0) || 'P'}
          </span>
        </div>
        
        {/* Favorite Button */}
        {user?.role === 'customer' && (
          <button
            onClick={() => id && toggleFavorite(id)}
            className={cn(
              'absolute top-4 right-4 p-3 rounded-2xl bg-white/95 backdrop-blur shadow-[0_14px_40px_rgba(15,23,42,0.06)] transition-all hover:scale-105',
              isFavorite(id || '') ? 'text-red-500' : 'text-slate-400'
            )}
          >
            <Heart className={cn('h-6 w-6', isFavorite(id || '') && 'fill-current')} />
          </button>
        )}
      </div>

      {/* Business Info Card */}
      <Card>
        <CardContent className="p-4">
          <h1 className="text-xl font-bold text-slate-900">{provider.business_name}</h1>
          
          <div className="flex flex-wrap items-center gap-3 mt-2">
            <div className="flex items-center gap-1">
              <Star className="h-5 w-5 text-amber-400 fill-amber-400" />
              <span className="font-semibold text-slate-900">
                {provider.avg_rating?.toFixed(1) || 'New'}
              </span>
              <span className="text-sm text-slate-500">
                ({reviews.length} review{reviews.length !== 1 ? 's' : ''})
              </span>
            </div>
            
            <span className="text-slate-300">•</span>
            
            <div className="flex items-center gap-1 text-slate-500 text-sm">
              <MapPin className="h-4 w-4" />
              <span>{formatDistance(provider.distance)}</span>
            </div>
          </div>

          <p className="text-slate-600 text-sm mt-3">
            {provider.description || 'No description available'}
          </p>

          <div className="flex items-center gap-2 mt-3 text-slate-500 text-sm bg-slate-50 rounded-xl p-2.5">
            <MapPin className="h-4 w-4 flex-shrink-0 text-brand" />
            <span>{provider.address || 'Address not provided'}</span>
          </div>
        </CardContent>
      </Card>

      {/* Loyalty Points */}
      {user?.role === 'customer' && (
        <div className="rounded-2xl bg-gradient-to-r from-amber-50 to-accent-orange-soft p-4 ring-1 ring-amber-200/50 shadow-[0_14px_40px_rgba(15,23,42,0.06)]">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-white rounded-xl shadow-sm">
              <Gift className="h-6 w-6 text-accent-orange" />
            </div>
            <div>
              <p className="text-xs font-medium text-amber-800 uppercase tracking-wide">Your Loyalty Points</p>
              <p className="text-2xl font-bold text-amber-900">{loyaltyPoints}</p>
            </div>
          </div>
        </div>
      )}

      {/* Services & Pricing */}
      <div>
        <h2 className="text-sm font-semibold text-slate-700 uppercase tracking-wide mb-3">Services & Pricing</h2>
        {services.length > 0 ? (
          <Card>
            <CardContent className="p-0 divide-y divide-slate-100">
              {services.map((service, index) => (
                <div key={index} className="flex items-center justify-between p-4">
                  <span className="font-medium text-slate-900">{service.service_name}</span>
                  <Badge variant="success">${service.price}</Badge>
                </div>
              ))}
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardContent className="p-4 text-center text-slate-500 text-sm">
              No services listed yet
            </CardContent>
          </Card>
        )}
      </div>

      {/* Reviews */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-semibold text-slate-700 uppercase tracking-wide">Reviews</h2>
          {user?.role === 'customer' && (
            <button
              onClick={() => setShowReviewSheet(true)}
              className="text-xs font-medium text-brand hover:text-brand-dark transition-colors"
            >
              Write a review →
            </button>
          )}
        </div>

        {reviews.length > 0 ? (
          <div className="space-y-3">
            {reviews.map((review, index) => (
              <Card key={index}>
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <p className="font-medium text-slate-900 text-sm">{review.user_name}</p>
                      <StarRating rating={review.rating} size="sm" />
                    </div>
                    {review.created_at && (
                      <span className="text-[10px] text-slate-400 bg-slate-50 px-2 py-1 rounded-full">
                        {new Date(review.created_at).toLocaleDateString()}
                      </span>
                    )}
                  </div>
                  <p className="text-slate-600 text-sm">{review.comment}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="p-4 text-center text-slate-500 text-sm">
              No reviews yet. Be the first to review!
            </CardContent>
          </Card>
        )}
      </div>

      {/* Sticky CTA */}
      <div className="fixed bottom-20 md:bottom-4 left-0 right-0 p-4 bg-white/95 backdrop-blur-md border-t border-white/50 shadow-[0_-4px_20px_rgba(15,23,42,0.08)] md:relative md:p-0 md:bg-transparent md:border-0 md:shadow-none">
        <div className="max-w-5xl mx-auto flex gap-3">
          <Button
            className="flex-1"
            onClick={() => {
              if (provider.phone) {
                window.location.href = `tel:${provider.phone}`;
              } else {
                addToast('info', 'Phone number not available');
              }
            }}
          >
            <Phone className="h-5 w-5 mr-2" />
            Call Now
          </Button>
          
          {user?.role === 'customer' && (
            <Button
              variant="outline"
              onClick={() => setShowReportSheet(true)}
            >
              <Flag className="h-5 w-5" />
            </Button>
          )}
        </div>
      </div>

      {/* Review Sheet */}
      <BottomSheet
        isOpen={showReviewSheet}
        onClose={() => setShowReviewSheet(false)}
        title="Write a Review"
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Your Rating
            </label>
            <StarRating
              rating={reviewRating}
              size="lg"
              interactive
              onChange={setReviewRating}
            />
          </div>

          <Textarea
            label="Your Review"
            placeholder="Tell others about your experience..."
            value={reviewComment}
            onChange={(e) => setReviewComment(e.target.value)}
          />

          <Button
            className="w-full"
            loading={submitting}
            onClick={handleSubmitReview}
            disabled={!reviewComment.trim()}
          >
            <MessageCircle className="h-5 w-5 mr-2" />
            Submit Review
          </Button>
        </div>
      </BottomSheet>

      {/* Report Sheet */}
      <BottomSheet
        isOpen={showReportSheet}
        onClose={() => setShowReportSheet(false)}
        title="Report Provider"
      >
        <div className="space-y-4">
          <p className="text-sm text-slate-500">
            Please tell us why you're reporting this provider. We'll review your report and take appropriate action.
          </p>

          <Textarea
            label="Reason for Report"
            placeholder="Describe the issue..."
            value={reportReason}
            onChange={(e) => setReportReason(e.target.value)}
          />

          <Button
            className="w-full"
            variant="destructive"
            loading={submitting}
            onClick={handleSubmitReport}
            disabled={!reportReason.trim()}
          >
            <Flag className="h-5 w-5 mr-2" />
            Submit Report
          </Button>
        </div>
      </BottomSheet>
    </div>
  );
}
