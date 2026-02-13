'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { queueAPI, appointmentsAPI, recordsAPI } from '@/lib/api';
import { Clock, FileText, Calendar, ListOrdered, ArrowRight } from 'lucide-react';
import Link from 'next/link';

export default function PatientDashboard() {
  const { user } = useAuth();
  const [token, setToken] = useState<any>(null);
  const [records, setRecords] = useState<any[]>([]);
  const [appointments, setAppointments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    const load = async () => {
      try {
        const [tokenRes, recordsRes, apptRes] = await Promise.allSettled([
          queueAPI.getMyToken(),
          recordsAPI.getPatientRecords(user.id),
          appointmentsAPI.getMy(),
        ]);
        if (tokenRes.status === 'fulfilled') setToken(tokenRes.value.data?.data);
        if (recordsRes.status === 'fulfilled') setRecords(recordsRes.value.data?.data?.records || []);
        if (apptRes.status === 'fulfilled') setAppointments(apptRes.value.data?.data || []);
      } catch {}
      setLoading(false);
    };
    load();
  }, [user]);

  const statCards = [
    {
      label: 'Queue Position',
      value: token ? `#${token.tokenNumber}` : 'Not in queue',
      sub: token ? `~${token.estimatedWaitMinutes} min wait` : 'Join a queue to start',
      icon: ListOrdered,
      color: 'from-blue-500 to-cyan-500',
      href: '/dashboard/patient/queue',
    },
    {
      label: 'Medical Records',
      value: records.length,
      sub: 'Digital health files',
      icon: FileText,
      color: 'from-violet-500 to-purple-500',
      href: '/dashboard/patient/records',
    },
    {
      label: 'Appointments',
      value: appointments.length,
      sub: 'Scheduled visits',
      icon: Calendar,
      color: 'from-emerald-500 to-green-500',
      href: '/dashboard/patient/appointments',
    },
    {
      label: 'Est. Wait Time',
      value: token ? `${token.estimatedWaitMinutes}m` : '—',
      sub: token ? 'Until consultation' : 'No active token',
      icon: Clock,
      color: 'from-amber-500 to-orange-500',
    },
  ];

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Greeting */}
      <div>
        <h1 className="text-2xl font-bold">
          Welcome back, <span className="gradient-text">{user?.name?.split(' ')[0]}</span>
        </h1>
        <p className="text-muted mt-1">Here&apos;s your health overview for today</p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card) => (
          <div
            key={card.label}
            className="glass-card rounded-2xl p-5 hover:shadow-lg transition-all duration-300 hover:-translate-y-0.5 group"
          >
            <div className="flex items-start justify-between mb-3">
              <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${card.color} flex items-center justify-center`}>
                <card.icon className="w-5 h-5 text-white" />
              </div>
              {card.href && (
                <Link href={card.href} className="text-muted group-hover:text-primary transition-colors">
                  <ArrowRight className="w-4 h-4" />
                </Link>
              )}
            </div>
            <p className="text-2xl font-bold">{loading ? '...' : card.value}</p>
            <p className="text-xs text-muted mt-0.5">{card.sub}</p>
          </div>
        ))}
      </div>

      {/* Active Queue Token */}
      {token && (
        <div className="glass-card rounded-2xl p-6 border-l-4 border-primary">
          <div className="flex items-center gap-3 mb-2">
            <div className="badge-serving px-3 py-1 rounded-full text-xs font-semibold">ACTIVE TOKEN</div>
          </div>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <p className="text-4xl font-black gradient-text">Token #{token.tokenNumber}</p>
              <p className="text-muted mt-1">Estimated wait: {token.estimatedWaitMinutes} minutes</p>
            </div>
            <Link
              href="/dashboard/patient/queue"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white"
              style={{ background: 'var(--gradient-2)' }}
            >
              View Live Queue
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      )}

      {/* Recent Records */}
      <div className="glass-card rounded-2xl p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold">Recent Medical Records</h2>
          <Link href="/dashboard/patient/records" className="text-sm text-primary font-medium hover:underline">View all</Link>
        </div>
        {records.length === 0 ? (
          <p className="text-muted text-sm py-4 text-center">No medical records yet</p>
        ) : (
          <div className="space-y-3">
            {records.slice(0, 5).map((r: any, i: number) => (
              <div key={i} className="flex items-center justify-between py-2 border-b border-card-border last:border-0">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                    <FileText className="w-4 h-4 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm font-medium">{r.recordType?.replace('_', ' ') || 'Record'}</p>
                    <p className="text-xs text-muted">{r.diagnosis || 'No diagnosis'}</p>
                  </div>
                </div>
                <span className="text-xs text-muted">
                  {r.createdAt ? new Date(r.createdAt).toLocaleDateString() : ''}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
