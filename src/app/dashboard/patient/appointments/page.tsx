'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { appointmentsAPI } from '@/lib/api';
import { Calendar, Clock, Building2, CheckCircle, XCircle } from 'lucide-react';

const statusStyles: Record<string, string> = {
  SCHEDULED: 'badge-waiting',
  IN_PROGRESS: 'badge-serving',
  COMPLETED: 'badge-completed',
  CANCELLED: 'bg-red-50 text-red-700 border border-red-200',
};

export default function PatientAppointmentsPage() {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    appointmentsAPI.getMy()
      .then((res) => setAppointments(res.data?.data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold">My Appointments</h1>
        <p className="text-muted mt-1">View and manage your scheduled visits</p>
      </div>

      <div className="glass-card rounded-2xl p-6">
        {loading ? (
          <div className="text-center py-8 text-muted animate-pulse-soft">Loading...</div>
        ) : appointments.length === 0 ? (
          <div className="text-center py-12">
            <Calendar className="w-12 h-12 text-muted/30 mx-auto mb-3" />
            <p className="text-muted font-medium">No appointments scheduled</p>
            <p className="text-sm text-muted/70 mt-1">Book an appointment through your hospital</p>
          </div>
        ) : (
          <div className="space-y-3">
            {appointments.map((apt: any, i: number) => (
              <div key={i} className="flex items-center gap-4 p-4 rounded-xl border border-card-border hover:shadow-md transition-all">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                  <Calendar className="w-6 h-6 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold">{apt.doctor?.name || 'Doctor'}</p>
                  <div className="flex items-center gap-3 mt-1 text-xs text-muted">
                    <span className="flex items-center gap-1">
                      <Building2 className="w-3 h-3" />
                      {apt.hospital?.name || 'Hospital'}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {apt.scheduledAt ? new Date(apt.scheduledAt).toLocaleString() : '—'}
                    </span>
                  </div>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-semibold ${statusStyles[apt.status] || ''}`}>
                  {apt.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
