import { useState } from 'react';
import { X, CheckCircle, Briefcase, MapPin, Phone, Clock } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { cn } from '@/utils/cn';

interface AddServiceModalProps {
  isOpen: boolean;
  onClose: () => void;
}

// Categories matching the existing app categories
const categoryOptions = [
  { value: '', label: 'Select a category' },
  { value: 'plumbing', label: 'Plumbing' },
  { value: 'cleaning', label: 'Cleaning' },
  { value: 'beauty', label: 'Beauty' },
  { value: 'delivery', label: 'Delivery' },
  { value: 'street_food', label: 'Street Food' },
  { value: 'tutoring', label: 'Tutoring' },
  { value: 'fitness', label: 'Fitness' },
  { value: 'other', label: 'Other' },
];

export function AddServiceModal({ isOpen, onClose }: AddServiceModalProps) {
  // Form state - purely client-side, no database writes
  // This is a PROTOTYPE - nothing is saved to the database
  const [formData, setFormData] = useState({
    name: '',
    location: '',
    category: '',
    phone: '',
    hours: '',
  });
  const [submitted, setSubmitted] = useState(false);

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // ============================================
    // PROTOTYPE ONLY - NO DATABASE OR API CALLS
    // This just shows the confirmation message
    // In production, this would call an API
    // ============================================
    setSubmitted(true);
  };

  const handleClose = () => {
    // Reset form state when closing
    setFormData({
      name: '',
      location: '',
      category: '',
      phone: '',
      hours: '',
    });
    setSubmitted(false);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50 dark:bg-black/70 backdrop-blur-sm animate-fade-in"
        onClick={handleClose}
      />
      
      {/* Modal */}
      <div className={cn(
        "relative w-full max-w-md rounded-2xl shadow-xl animate-slide-down overflow-hidden",
        "bg-white dark:bg-slate-800",
        "ring-1 ring-white/80 dark:ring-slate-700"
      )}>
        {/* Gradient top border */}
        <div className="h-1.5 bg-gradient-to-r from-brand via-accent-orange to-brand" />
        
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-slate-100 dark:border-slate-700">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-gradient-to-br from-brand to-accent-orange rounded-xl shadow-md">
              <Briefcase className="h-5 w-5 text-white" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Add Your Service</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">Share your business details</p>
            </div>
          </div>
          <button
            onClick={handleClose}
            className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
          >
            <X className="h-5 w-5 text-slate-500 dark:text-slate-400" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5">
          {!submitted ? (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="p-3 bg-brand-soft dark:bg-brand/20 rounded-xl mb-4">
                <p className="text-sm text-brand-dark dark:text-brand-soft">
                  Fill in your business details below. We'll review and publish them within <strong>24 hours</strong>.
                </p>
              </div>

              <Input
                label="Business Name"
                placeholder="e.g., John's Plumbing Services"
                value={formData.name}
                onChange={(e) => handleInputChange('name', e.target.value)}
                icon={<Briefcase className="h-5 w-5" />}
                required
              />

              <Input
                label="Location"
                placeholder="e.g., 123 Main St, New York"
                value={formData.location}
                onChange={(e) => handleInputChange('location', e.target.value)}
                icon={<MapPin className="h-5 w-5" />}
                required
              />

              <Select
                label="Category"
                options={categoryOptions}
                value={formData.category}
                onChange={(e) => handleInputChange('category', e.target.value)}
                required
              />

              <Input
                label="Phone Number"
                placeholder="e.g., +1 234 567 8900"
                value={formData.phone}
                onChange={(e) => handleInputChange('phone', e.target.value)}
                icon={<Phone className="h-5 w-5" />}
                required
              />

              <Input
                label="Business Hours"
                placeholder="e.g., Mon–Sat, 9am–7pm"
                value={formData.hours}
                onChange={(e) => handleInputChange('hours', e.target.value)}
                icon={<Clock className="h-5 w-5" />}
                required
              />

              <Button 
                type="submit" 
                className="w-full mt-6 h-12 text-base"
                disabled={!formData.name || !formData.location || !formData.category || !formData.phone || !formData.hours}
              >
                Submit for Review
              </Button>
            </form>
          ) : (
            /* Success confirmation - shown after "submission" */
            <div className="text-center py-6">
              <div className="inline-flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-emerald-100 to-emerald-50 dark:from-emerald-900/30 dark:to-emerald-800/20 mb-5 shadow-lg">
                <CheckCircle className="h-10 w-10 text-emerald-600 dark:text-emerald-400" />
              </div>
              
              <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">
                Thank You!
              </h3>
              
              <p className="text-sm text-slate-600 dark:text-slate-300 mb-4">
                Your details have been received.
              </p>
              
              <div className="bg-gradient-to-br from-amber-50 to-orange-50 dark:from-amber-900/20 dark:to-orange-900/20 border border-amber-200 dark:border-amber-700/50 rounded-xl p-4 mb-6">
                <p className="text-sm text-amber-800 dark:text-amber-200">
                  In this prototype, provider listings are reviewed manually. Your profile will be updated within <strong>24 hours</strong>.
                </p>
              </div>

              <Button onClick={handleClose} className="w-full h-12 text-base">
                Got it
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
