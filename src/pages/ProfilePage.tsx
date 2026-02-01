import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, LogOut, ChevronRight, Heart, Gift, Star, Settings, Plus, Sparkles } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { AddServiceModal } from '@/components/AddServiceModal';

export function ProfilePage() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [showAddServiceModal, setShowAddServiceModal] = useState(false);

  const handleSignOut = async () => {
    await signOut();
    navigate('/login');
  };

  if (!user) {
    return (
      <div className="space-y-4">
        <div className="text-center py-12">
          <div className="h-20 w-20 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-brand-soft to-accent-orange-soft flex items-center justify-center">
            <User className="h-10 w-10 text-brand" />
          </div>
          <h2 className="text-xl font-bold text-slate-900 mb-2">Not logged in</h2>
          <p className="text-slate-500 text-sm mb-6">Sign in to access your profile</p>
          <Button onClick={() => navigate('/login')}>
            Sign In
          </Button>
        </div>
      </div>
    );
  }

  const menuItems = [
    { icon: Heart, label: 'My Favorites', path: '/favorites', show: user.role === 'customer', color: 'text-red-500 bg-red-50' },
    { icon: Gift, label: 'Loyalty Points', path: '/loyalty', show: user.role === 'customer', color: 'text-amber-600 bg-amber-50' },
    { icon: Star, label: 'My Reviews', path: '/reviews', show: user.role === 'customer', color: 'text-brand bg-brand-soft' },
    { icon: Settings, label: 'Settings', path: '/settings', show: true, color: 'text-slate-600 bg-slate-100' },
  ].filter(item => item.show);

  return (
    <div className="space-y-6">
      {/* Profile Header */}
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center gap-4">
            <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-brand to-accent-orange flex items-center justify-center shadow-md">
              <span className="text-2xl font-bold text-white">
                {user.name?.charAt(0)?.toUpperCase() || 'U'}
              </span>
            </div>
            <div>
              <h1 className="text-lg font-bold text-slate-900">{user.name}</h1>
              <span className={`inline-flex items-center gap-1 mt-1 rounded-full px-2.5 py-0.5 text-xs font-medium ${
                user.role === 'admin' 
                  ? 'bg-amber-50 text-amber-700' 
                  : user.role === 'provider'
                  ? 'bg-brand-soft text-brand-dark'
                  : 'bg-slate-100 text-slate-700'
              }`}>
                {user.role.charAt(0).toUpperCase() + user.role.slice(1)}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Add Services Section - Only for Providers */}
      {user.role === 'provider' && (
        <>
          <div className="rounded-2xl bg-gradient-to-br from-brand-soft via-white to-accent-orange-soft dark:from-brand/20 dark:via-slate-800 dark:to-accent-orange/20 p-6 ring-1 ring-brand/20 dark:ring-brand/30 shadow-[0_14px_40px_rgba(15,23,42,0.06)]">
            <div className="flex items-start gap-4">
              <div className="p-3 bg-gradient-to-br from-brand to-accent-orange rounded-2xl shadow-lg flex-shrink-0">
                <Sparkles className="h-7 w-7 text-white" />
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-1 tracking-tight">
                  ADD SERVICES
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 mb-4 leading-relaxed">
                  Offer your services on ServEase. Share your business details and we'll review and publish them within <span className="font-semibold text-brand dark:text-brand-soft">24 hours</span>.
                </p>
                <Button onClick={() => setShowAddServiceModal(true)} className="shadow-md">
                  <Plus className="h-5 w-5 mr-2" />
                  Add service
                </Button>
              </div>
            </div>
          </div>

          {/* Add Service Modal - Prototype/Mock (no database writes) */}
          <AddServiceModal 
            isOpen={showAddServiceModal} 
            onClose={() => setShowAddServiceModal(false)} 
          />
        </>
      )}

      {/* Menu Items */}
      <Card>
        <CardContent className="p-0 divide-y divide-slate-100">
          {menuItems.map((item) => (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              className="w-full flex items-center gap-4 p-4 hover:bg-slate-50/50 transition-colors"
            >
              <div className={`p-2 rounded-xl ${item.color}`}>
                <item.icon className="h-5 w-5" />
              </div>
              <span className="flex-1 text-left font-medium text-slate-900 text-sm">
                {item.label}
              </span>
              <ChevronRight className="h-5 w-5 text-slate-300" />
            </button>
          ))}
        </CardContent>
      </Card>

      {/* Sign Out */}
      <Button
        variant="outline"
        className="w-full"
        onClick={handleSignOut}
      >
        <LogOut className="h-5 w-5 mr-2" />
        Sign Out
      </Button>
    </div>
  );
}
