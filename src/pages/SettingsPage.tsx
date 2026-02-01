import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Bell, Moon, Globe, Shield, HelpCircle } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/Card';
import { cn } from '@/utils/cn';

interface SettingItemProps {
  icon: React.ElementType;
  label: string;
  description?: string;
  hasToggle?: boolean;
  enabled?: boolean;
  onToggle?: () => void;
  onClick?: () => void;
}

function SettingItem({ icon: Icon, label, description, hasToggle, enabled, onToggle, onClick }: SettingItemProps) {
  return (
    <button
      onClick={onClick || onToggle}
      className="w-full flex items-center gap-4 p-4 hover:bg-slate-50 transition-colors text-left"
    >
      <div className="p-2 bg-slate-100 rounded-xl">
        <Icon className="h-5 w-5 text-slate-600" />
      </div>
      <div className="flex-1">
        <p className="font-medium text-slate-900">{label}</p>
        {description && (
          <p className="text-sm text-slate-500">{description}</p>
        )}
      </div>
      {hasToggle && (
        <div
          className={cn(
            'w-11 h-6 rounded-full transition-colors relative',
            enabled ? 'bg-indigo-600' : 'bg-slate-200'
          )}
        >
          <div
            className={cn(
              'absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-transform',
              enabled ? 'translate-x-6' : 'translate-x-1'
            )}
          />
        </div>
      )}
    </button>
  );
}

export function SettingsPage() {
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState(true);
  const [darkMode, setDarkMode] = useState(false);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <button
          onClick={() => navigate(-1)}
          className="p-2 -ml-2 hover:bg-slate-100 rounded-xl transition-colors"
        >
          <ArrowLeft className="h-6 w-6 text-slate-600" />
        </button>
        <h1 className="text-2xl font-bold text-slate-900">Settings</h1>
      </div>

      {/* Preferences */}
      <Card>
        <CardContent className="p-0 divide-y divide-slate-100">
          <SettingItem
            icon={Bell}
            label="Notifications"
            description="Receive push notifications"
            hasToggle
            enabled={notifications}
            onToggle={() => setNotifications(!notifications)}
          />
          <SettingItem
            icon={Moon}
            label="Dark Mode"
            description="Use dark theme"
            hasToggle
            enabled={darkMode}
            onToggle={() => setDarkMode(!darkMode)}
          />
          <SettingItem
            icon={Globe}
            label="Language"
            description="English"
            onClick={() => {}}
          />
        </CardContent>
      </Card>

      {/* Support */}
      <Card>
        <CardContent className="p-0 divide-y divide-slate-100">
          <SettingItem
            icon={Shield}
            label="Privacy Policy"
            onClick={() => {}}
          />
          <SettingItem
            icon={HelpCircle}
            label="Help & Support"
            onClick={() => {}}
          />
        </CardContent>
      </Card>

      {/* Version */}
      <p className="text-center text-sm text-slate-400">
        ServEase v1.0.0
      </p>
    </div>
  );
}
