'use client';

import { useAuth } from '@/hooks/useAuth';
import { Bell, Search, Menu } from 'lucide-react';
import { useState } from 'react';

interface HeaderProps {
  onMenuToggle?: () => void;
}

export default function Header({ onMenuToggle }: HeaderProps) {
  const { user } = useAuth();
  const [showNotifications, setShowNotifications] = useState(false);

  return (
    <header className="sticky top-0 z-40 h-16 flex items-center justify-between px-6 border-b border-card-border bg-card/80 backdrop-blur-md">
      {/* Left: Menu + Search */}
      <div className="flex items-center gap-4">
        <button
          onClick={onMenuToggle}
          className="lg:hidden p-2 rounded-lg hover:bg-foreground/5 transition-colors"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div className="hidden sm:flex items-center gap-2 px-4 py-2 rounded-xl bg-foreground/5 w-72">
          <Search className="w-4 h-4 text-muted" />
          <input
            type="text"
            placeholder="Search patients, records..."
            className="bg-transparent text-sm outline-none w-full placeholder:text-muted"
          />
        </div>
      </div>

      {/* Right: Notifications + User */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => setShowNotifications(!showNotifications)}
          className="relative p-2 rounded-xl hover:bg-foreground/5 transition-colors"
        >
          <Bell className="w-5 h-5 text-muted" />
          <span className="absolute top-1 right-1 w-2.5 h-2.5 rounded-full bg-danger border-2 border-card" />
        </button>
        <div className="flex items-center gap-3 cursor-pointer">
          <div className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold text-white"
               style={{ background: 'var(--gradient-2)' }}>
            {user?.name?.charAt(0) || 'U'}
          </div>
          <div className="hidden sm:block">
            <p className="text-sm font-semibold">{user?.name || 'User'}</p>
            <p className="text-xs text-muted capitalize">{user?.role?.replace('_', ' ')}</p>
          </div>
        </div>
      </div>
    </header>
  );
}
