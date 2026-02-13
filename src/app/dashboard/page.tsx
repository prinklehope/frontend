'use client';

import { useAuth } from '@/hooks/useAuth';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function DashboardRedirect() {
  const { user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!user) return;
    const roleRoutes: Record<string, string> = {
      admin: '/dashboard/admin',
      doctor: '/dashboard/doctor',
      patient: '/dashboard/patient',
      lab_tech: '/dashboard/lab',
    };
    router.replace(roleRoutes[user.role] || '/dashboard/patient');
  }, [user, router]);

  return (
    <div className="flex items-center justify-center h-64">
      <div className="animate-pulse-soft text-muted">Redirecting to your dashboard...</div>
    </div>
  );
}
