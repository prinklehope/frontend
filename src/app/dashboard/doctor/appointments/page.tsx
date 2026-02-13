'use client';

import { useEffect, useState } from 'react';
import { appointmentsAPI } from '@/lib/api';
import { Calendar, Clock, Building2, User } from 'lucide-react';

export default function DoctorAppointmentsPage() {
  const [appointments, setAppointments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    appointmentsAPI.getMy()
      .then((res) => setAppointments(res.data?.data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const updateStatus = async (id: string, status: string) => {
    try {
      await appointmentsAPI.updateStatus(id, status);
      setAppointments((prev) =>
        prev.map((a) => (a.id === id ? { ...a, status } : a))
      );
    } catch {}
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold">Appointments</h1>
        <p className="text-muted mt-1">Manage patient appointments</p>
      </div>

      <div className="glass-card rounded-2xl p-6">
        {loading ? (
          <div className="text-center py-8 text-muted animate-pulse-soft">Loading...</div>
        ) : appointments.length === 0 ? (
          <div className="text-center py-12">
            <Calendar className="w-12 h-12 text-muted/30 mx-auto mb-3" />
            <p className="text-muted">No appointments</p>
          </div>
        ) : (
          <div className="space-y-3">
            {appointments.map((apt: any) => (
              <div key={apt.id} className="flex items-center gap-4 p-4 rounded-xl border border-card-border hover:shadow-md transition-all">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                  <User className="w-6 h-6 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold">{apt.patient?.name || 'Patient'}</p>
                  <div className="flex items-center gap-3 mt-1 text-xs text-muted">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {apt.scheduledAt ? new Date(apt.scheduledAt).toLocaleString() : '—'}
                    </span>
                  </div>
                </div>
                <div className="flex gap-2">
                  {apt.status === 'SCHEDULED' && (
                    <>
                      <button onClick={() => updateStatus(apt.id, 'IN_PROGRESS')}
                        className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-success/10 text-success hover:bg-success/20">
                        Start
                      </button>
                      <button onClick={() => updateStatus(apt.id, 'CANCELLED')}
                        className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-danger/10 text-danger hover:bg-danger/20">
                        Cancel
                      </button>
                    </>
                  )}
                  {apt.status === 'IN_PROGRESS' && (
                    <button onClick={() => updateStatus(apt.id, 'COMPLETED')}
                      className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-primary/10 text-primary hover:bg-primary/20">
                      Complete
                    </button>
                  )}
                  <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                    apt.status === 'SCHEDULED' ? 'badge-waiting' :
                    apt.status === 'IN_PROGRESS' ? 'badge-serving' :
                    apt.status === 'COMPLETED' ? 'badge-completed' :
                    'bg-red-50 text-red-700'
                  }`}>
                    {apt.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
