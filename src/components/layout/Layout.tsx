import { useLocation, useNavigate, Outlet } from 'react-router-dom';
import { Home, Search, Heart, User, Shield, Sun, Moon } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useTheme } from '@/contexts/ThemeContext';
import { cn } from '@/utils/cn';

export function Layout() {
  const { user } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();

  const isAuthPage = location.pathname === '/login' || location.pathname === '/signup';

  // Navigation items based on user role
  const navItems = [
    { path: '/', icon: Home, label: 'Home' },
    { path: '/search', icon: Search, label: 'Search' },
    ...(user?.role === 'customer' ? [{ path: '/favorites', icon: Heart, label: 'Favorites' }] : []),
    ...(user?.role === 'admin' ? [{ path: '/admin', icon: Shield, label: 'Admin' }] : []),
    { path: user?.role === 'provider' ? '/dashboard' : '/profile', icon: User, label: user?.role === 'provider' ? 'Dashboard' : 'Profile' },
  ];

  if (isAuthPage) {
    return <Outlet />;
  }

  return (
    <div className="min-h-screen pb-20 md:pb-0">
      {/* Warm Studio Frame Container */}
      <div className="max-w-5xl mx-auto my-0 sm:my-5 md:my-8 px-0 sm:px-3 md:px-4">
        <div className="warm-frame min-h-screen sm:min-h-0 sm:rounded-[1.75rem] p-3 sm:p-5 lg:p-6">
          
          {/* Premium Top Navigation Bar */}
          <header className="mb-4 sm:mb-6 rounded-2xl bg-white/85 px-3 sm:px-4 py-2 shadow-sm ring-1 ring-white/70 backdrop-blur-md flex items-center justify-between">
            {/* Left: Brand */}
            <button onClick={() => navigate('/')} className="flex items-center gap-2.5">
              <div className="h-9 w-9 sm:h-10 sm:w-10 bg-gradient-to-br from-brand to-accent-orange rounded-2xl flex items-center justify-center shadow-md">
                <span className="text-white font-bold text-lg">S</span>
              </div>
              <div className="hidden sm:block">
                <p className="text-sm font-semibold text-slate-900 leading-tight">ServEase</p>
                <p className="text-[11px] text-slate-500 leading-tight">Find trusted local pros</p>
              </div>
            </button>
            
            {/* Right: Theme Toggle + Navigation Pills */}
            <nav className="flex items-center gap-1">
              {/* Dark/Light Mode Toggle */}
              <button
                onClick={toggleTheme}
                className="p-2 rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors mr-1"
                title={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
              >
                {theme === 'light' ? (
                  <Moon className="h-5 w-5" />
                ) : (
                  <Sun className="h-5 w-5 text-amber-400" />
                )}
              </button>
              {navItems.map((item) => {
                const isActive = location.pathname === item.path;
                return (
                  <button
                    key={item.path}
                    onClick={() => navigate(item.path)}
                    className={cn(
                      'hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full font-medium text-sm transition-all',
                      isActive
                        ? 'bg-slate-900 text-slate-50 shadow-[0_14px_40px_rgba(15,23,42,0.06)]'
                        : 'text-slate-600 hover:bg-slate-100'
                    )}
                  >
                    <item.icon className="h-4 w-4" />
                    {item.label}
                  </button>
                );
              })}
              {/* Mobile menu icon */}
              <div className="sm:hidden flex items-center gap-1">
                {navItems.slice(0, 3).map((item) => {
                  const isActive = location.pathname === item.path;
                  return (
                    <button
                      key={item.path}
                      onClick={() => navigate(item.path)}
                      className={cn(
                        'p-2 rounded-xl transition-all',
                        isActive
                          ? 'bg-slate-900 text-white'
                          : 'text-slate-500 hover:bg-slate-100'
                      )}
                    >
                      <item.icon className="h-5 w-5" />
                    </button>
                  );
                })}
              </div>
            </nav>
          </header>

          {/* Main Content */}
          <main>
            <Outlet />
          </main>
        </div>
      </div>

      {/* Mobile Bottom Navigation - Premium Style */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-md border-t border-white/50 z-40 safe-area-pb shadow-[0_-4px_20px_rgba(15,23,42,0.08)]">
        <div className="flex items-center justify-around h-16">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <button
                key={item.path}
                onClick={() => navigate(item.path)}
                className={cn(
                  'flex flex-col items-center gap-1 py-2 px-4 min-w-[64px] transition-all',
                  isActive ? 'text-brand' : 'text-slate-400'
                )}
              >
                <div className={cn(
                  'p-1.5 rounded-xl transition-all',
                  isActive && 'bg-brand-soft'
                )}>
                  <item.icon className={cn('h-5 w-5', isActive && 'text-brand')} />
                </div>
                <span className={cn('text-[10px] font-medium', isActive && 'text-brand')}>{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
