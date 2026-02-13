'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import {
  LayoutDashboard,
  Users,
  Building2,
  ListOrdered,
  FileText,
  BarChart3,
  Calendar,
  LogOut,
  Heart,
  Shield,
} from 'lucide-react';

const navItems = {
  admin: [
    { href: '/dashboard/admin', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/dashboard/admin/hospitals', label: 'Hospitals', icon: Building2 },
    { href: '/dashboard/admin/users', label: 'Users', icon: Users },
    { href: '/dashboard/admin/analytics', label: 'Analytics', icon: BarChart3 },
  ],
  doctor: [
    { href: '/dashboard/doctor', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/dashboard/doctor/queue', label: 'Queue', icon: ListOrdered },
    { href: '/dashboard/doctor/patients', label: 'Patients', icon: Users },
    { href: '/dashboard/doctor/appointments', label: 'Appointments', icon: Calendar },
  ],
  patient: [
    { href: '/dashboard/patient', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/dashboard/patient/queue', label: 'My Queue', icon: ListOrdered },
    { href: '/dashboard/patient/records', label: 'My Records', icon: FileText },
    { href: '/dashboard/patient/appointments', label: 'Appointments', icon: Calendar },
  ],
  lab_tech: [
    { href: '/dashboard/lab', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/dashboard/lab/reports', label: 'Lab Reports', icon: FileText },
  ],
};

export default function Sidebar() {
  const pathname = usePathname();
  const { user, logout } = useAuth();

  const role = user?.role || 'patient';
  const items = navItems[role as keyof typeof navItems] || navItems.patient;

  return (
    <aside className="hidden lg:flex flex-col w-64 min-h-screen bg-sidebar-bg text-sidebar-text">
      {/* Brand */}
      <div className="flex items-center gap-3 px-6 py-5 border-b border-white/10">
        <div className="w-10 h-10 rounded-xl flex items-center justify-center"
             style={{ background: 'var(--gradient-2)' }}>
          <Heart className="w-5 h-5 text-white" />
        </div>
        <div>
          <h1 className="text-lg font-bold text-white tracking-tight">MediLink</h1>
          <p className="text-xs text-sidebar-text/60">Smart Hospital Network</p>
        </div>
      </div>

      {/* Role badge */}
      <div className="px-6 py-3">
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/5">
          <Shield className="w-3.5 h-3.5 text-accent" />
          <span className="text-xs font-medium uppercase tracking-wider text-accent">
            {role.replace('_', ' ')}
          </span>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-2 space-y-1">
        {items.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                isActive
                  ? 'bg-primary text-white shadow-lg shadow-primary/25'
                  : 'text-sidebar-text/70 hover:bg-white/5 hover:text-white'
              }`}
            >
              <item.icon className="w-4.5 h-4.5" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* User & Logout */}
      <div className="p-4 border-t border-white/10">
        <div className="flex items-center gap-3 mb-3 px-2">
          <div className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold text-white"
               style={{ background: 'var(--gradient-1)' }}>
            {user?.name?.charAt(0) || 'U'}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-white truncate">{user?.name || 'User'}</p>
            <p className="text-xs text-sidebar-text/50 truncate">{user?.email}</p>
          </div>
        </div>
        <button
          onClick={logout}
          className="flex items-center gap-2 w-full px-4 py-2 rounded-lg text-sm text-sidebar-text/60 hover:bg-red-500/10 hover:text-red-400 transition-colors"
        >
          <LogOut className="w-4 h-4" />
          Sign Out
        </button>
      </div>
    </aside>
  );
}
