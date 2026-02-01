import { useState, useEffect } from 'react';
import { Store, Plus, Trash2, Save, Sparkles } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import { ServiceProvider, Service, Review } from '@/types';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { StarRating } from '@/components/ui/StarRating';
import { addToast } from '@/components/ui/Toast';
import { AddServiceModal } from '@/components/AddServiceModal';

export function ProviderDashboard() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showAddServiceModal, setShowAddServiceModal] = useState(false);
  
  // Provider data
  const [profile, setProfile] = useState<Partial<ServiceProvider>>({
    business_name: '',
    description: '',
    address: '',
    phone: '',
  });
  const [services, setServices] = useState<Service[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  
  // New service form
  const [newService, setNewService] = useState({ service_name: '', price: '' });

  useEffect(() => {
    if (user) {
      fetchProviderData();
    }
  }, [user]);

  const fetchProviderData = async () => {
    if (!user) return;
    
    try {
      setLoading(true);
      
      // Fetch provider profile
      const { data: providerData, error: providerError } = await supabase
        .from('service_providers')
        .select('*')
        .eq('user_id', user.id)
        .single();

      if (providerError && providerError.code !== 'PGRST116') {
        throw providerError;
      }

      if (providerData) {
        setProfile(providerData);
      }

      // Fetch services
      const { data: servicesData } = await supabase
        .from('services')
        .select('*')
        .eq('provider_id', user.id);

      setServices(servicesData || []);

      // Fetch reviews with user names
      const { data: reviewsData } = await supabase
        .from('reviews')
        .select('*')
        .eq('provider_id', user.id)
        .order('created_at', { ascending: false });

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

      setReviews(reviewsWithNames);
    } catch (error) {
      console.error('Error fetching provider data:', error);
      addToast('error', 'Failed to load your profile');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveProfile = async () => {
    if (!user) return;
    
    setSaving(true);
    try {
      const { error } = await supabase
        .from('service_providers')
        .upsert({
          user_id: user.id,
          business_name: profile.business_name,
          description: profile.description,
          address: profile.address,
          phone: profile.phone,
          lat: profile.lat || 0,
          long: profile.long || 0,
        });

      if (error) throw error;
      addToast('success', 'Profile saved successfully!');
    } catch (error) {
      console.error('Error saving profile:', error);
      addToast('error', 'Failed to save profile');
    } finally {
      setSaving(false);
    }
  };

  const handleAddService = async () => {
    if (!user || !newService.service_name || !newService.price) return;

    try {
      const { data, error } = await supabase
        .from('services')
        .insert({
          provider_id: user.id,
          service_name: newService.service_name,
          price: parseFloat(newService.price),
        })
        .select()
        .single();

      if (error) throw error;

      setServices([...services, data]);
      setNewService({ service_name: '', price: '' });
      addToast('success', 'Service added!');
    } catch (error) {
      console.error('Error adding service:', error);
      addToast('error', 'Failed to add service');
    }
  };

  const handleDeleteService = async (serviceId: string) => {
    try {
      const { error } = await supabase
        .from('services')
        .delete()
        .eq('id', serviceId);

      if (error) throw error;

      setServices(services.filter(s => s.id !== serviceId));
      addToast('success', 'Service deleted');
    } catch (error) {
      console.error('Error deleting service:', error);
      addToast('error', 'Failed to delete service');
    }
  };

  if (loading) {
    return (
      <div className="space-y-4 animate-pulse">
        <div className="h-8 bg-slate-200 rounded w-1/3" />
        <div className="h-64 bg-slate-200 rounded-2xl" />
        <div className="h-48 bg-slate-200 rounded-2xl" />
      </div>
    );
  }

  const avgRating = reviews.length > 0
    ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
    : 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <div className="p-3 bg-gradient-to-br from-brand to-accent-orange rounded-2xl shadow-md">
          <Store className="h-6 w-6 text-white" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-slate-900">Provider Dashboard</h1>
          <p className="text-sm text-slate-500">Manage your business profile</p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card>
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold gradient-text">{services.length}</p>
            <p className="text-xs text-slate-500 mt-1">Services</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <div className="flex items-center justify-center gap-1">
              <span className="text-lg">⭐</span>
              <span className="text-2xl font-bold text-slate-900">
                {avgRating > 0 ? avgRating.toFixed(1) : '-'}
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1">Rating</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold text-slate-900">{reviews.length}</p>
            <p className="text-xs text-slate-500 mt-1">Reviews</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-sm font-medium text-emerald-700">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              Active
            </span>
            <p className="text-xs text-slate-500 mt-2">Status</p>
          </CardContent>
        </Card>
      </div>

      {/* Add Service CTA Card - Prototype "Add your service" flow */}
      <div className="rounded-2xl bg-gradient-to-br from-brand-soft via-white to-accent-orange-soft dark:from-brand/20 dark:via-slate-800 dark:to-accent-orange/20 p-6 ring-1 ring-brand/20 dark:ring-brand/30 shadow-[0_14px_40px_rgba(15,23,42,0.06)]">
        <div className="flex items-start gap-4">
          <div className="p-3 bg-gradient-to-br from-brand to-accent-orange rounded-2xl shadow-lg flex-shrink-0">
            <Sparkles className="h-7 w-7 text-white" />
          </div>
          <div className="flex-1">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-1 tracking-tight">
              Offer your services on ServEase
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-300 mb-4 leading-relaxed">
              Share your business details. We'll review and publish them within <span className="font-semibold text-brand dark:text-brand-soft">24 hours</span>.
            </p>
            <Button onClick={() => setShowAddServiceModal(true)} className="shadow-md">
              <Plus className="h-5 w-5 mr-2" />
              Add service
            </Button>
          </div>
        </div>
      </div>

      {/* Add Service Modal (prototype - NO database writes, UI-only) */}
      <AddServiceModal 
        isOpen={showAddServiceModal} 
        onClose={() => setShowAddServiceModal(false)} 
      />

      {/* Business Profile */}
      <Card>
        <CardHeader>
          <h2 className="text-lg font-semibold text-slate-900">Business Profile</h2>
        </CardHeader>
        <CardContent className="space-y-4">
          <Input
            label="Business Name"
            placeholder="Your business name"
            value={profile.business_name || ''}
            onChange={(e) => setProfile({ ...profile, business_name: e.target.value })}
          />
          
          <Textarea
            label="Description"
            placeholder="Tell customers about your services..."
            value={profile.description || ''}
            onChange={(e) => setProfile({ ...profile, description: e.target.value })}
          />
          
          <Input
            label="Address"
            placeholder="Your business address"
            value={profile.address || ''}
            onChange={(e) => setProfile({ ...profile, address: e.target.value })}
          />
          
          <Input
            label="Phone Number"
            placeholder="+1 234 567 8900"
            value={profile.phone || ''}
            onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
          />

          <Button onClick={handleSaveProfile} loading={saving}>
            <Save className="h-5 w-5 mr-2" />
            Save Profile
          </Button>
        </CardContent>
      </Card>

      {/* Services */}
      <Card>
        <CardHeader>
          <h2 className="text-lg font-semibold text-slate-900">Services & Pricing</h2>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Add Service Form */}
          <div className="flex gap-2">
            <Input
              placeholder="Service name"
              value={newService.service_name}
              onChange={(e) => setNewService({ ...newService, service_name: e.target.value })}
              className="flex-1"
            />
            <Input
              type="number"
              placeholder="Price"
              value={newService.price}
              onChange={(e) => setNewService({ ...newService, price: e.target.value })}
              className="w-24"
            />
            <Button onClick={handleAddService}>
              <Plus className="h-5 w-5" />
            </Button>
          </div>

          {/* Services List */}
          {services.length > 0 ? (
            <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden">
              {services.map((service) => (
                <div key={service.id} className="flex items-center justify-between p-4 bg-white">
                  <div>
                    <p className="font-medium text-slate-900">{service.service_name}</p>
                    <p className="text-sm text-green-600">${service.price}</p>
                  </div>
                  <button
                    onClick={() => service.id && handleDeleteService(service.id)}
                    className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                  >
                    <Trash2 className="h-5 w-5" />
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-slate-500 text-center py-4">
              No services added yet. Add your first service above!
            </p>
          )}
        </CardContent>
      </Card>

      {/* Reviews */}
      <Card>
        <CardHeader>
          <h2 className="text-lg font-semibold text-slate-900">Customer Reviews</h2>
        </CardHeader>
        <CardContent>
          {reviews.length > 0 ? (
            <div className="space-y-4">
              {reviews.map((review, index) => (
                <div key={index} className="p-4 bg-slate-50 rounded-xl">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <p className="font-medium text-slate-900">{review.user_name}</p>
                      <StarRating rating={review.rating} size="sm" />
                    </div>
                    {review.created_at && (
                      <span className="text-xs text-slate-400">
                        {new Date(review.created_at).toLocaleDateString()}
                      </span>
                    )}
                  </div>
                  <p className="text-slate-600 text-sm">{review.comment}</p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-slate-500 text-center py-4">
              No reviews yet. They'll appear here when customers leave feedback!
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
