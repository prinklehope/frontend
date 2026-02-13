'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { queueAPI, hospitalsAPI } from '@/lib/api';
import { useQueue } from '@/hooks/useQueue';
import { Users, Clock, CheckCircle, Play, ChevronDown } from 'lucide-react';

export default function DoctorDashboard() {
  const { user } = useAuth();
  const [hospitals, setHospitals] = useState<any[]>([]);
  const [selectedHospital, setSelectedHospital] = useState('');
  const [advancing, setAdvancing] = useState('');

  const { queueStatus, loading, refetch } = useQueue(selectedHospital || null);

  useEffect(() => {
    hospitalsAPI.getAll()
      .then((res) => {
        const list = res.data?.data || res.data || [];
        setHospitals(list);
        if (list.length > 0) setSelectedHospital(list[0].id);
      })
      .catch(() => {});
  }, []);

  const handleAdvance = async (tokenId: string) => {
    setAdvancing(tokenId);
    try {
      await queueAPI.advance(tokenId);
      refetch();
    } catch (err) {
      console.error('Failed to advance:', err);
    }
    setAdvancing('');
  };

  const serving = queueStatus?.currentServing || [];
  const waiting = queueStatus?.waitingQueue || [];

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">
            Doctor Console — <span className="gradient-text">Dr. {user?.name?.split(' ').pop()}</span>
          </h1>
          <p className="text-muted mt-1">Manage your patient queue in real time</p>
        </div>
        <div className="relative w-64">
          <select value={selectedHospital} onChange={(e) => setSelectedHospital(e.target.value)}
            className="w-full px-4 py-2.5 rounded-xl border border-card-border bg-card text-sm appearance-none focus:ring-2 focus:ring-primary/20 focus:border-primary">
            {hospitals.map((h: any) => (
              <option key={h.id} value={h.id}>{h.name}</option>
            ))}
          </select>
          <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted pointer-events-none" />
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="glass-card rounded-2xl p-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center">
              <Users className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="text-2xl font-bold">{waiting.length}</p>
              <p className="text-xs text-muted">Patients Waiting</p>
            </div>
          </div>
        </div>
        <div className="glass-card rounded-2xl p-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-green-500 flex items-center justify-center">
              <Play className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="text-2xl font-bold">{serving.length}</p>
              <p className="text-xs text-muted">Currently Serving</p>
            </div>
          </div>
        </div>
        <div className="glass-card rounded-2xl p-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 to-orange-500 flex items-center justify-center">
              <Clock className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="text-2xl font-bold">{waiting.length > 0 ? `${waiting[0]?.estimatedWaitMinutes || 10}m` : '—'}</p>
              <p className="text-xs text-muted">Next Patient Wait</p>
            </div>
          </div>
        </div>
      </div>

      {/* Currently Serving */}
      {serving.length > 0 && (
        <div className="glass-card rounded-2xl p-6 border-l-4 border-success">
          <h2 className="text-lg font-bold mb-3 flex items-center gap-2">
            <CheckCircle className="w-5 h-5 text-success" /> Now Serving
          </h2>
          {serving.map((t: any, i: number) => (
            <div key={i} className="flex items-center justify-between p-4 rounded-xl bg-success/5">
              <div className="flex items-center gap-4">
                <span className="text-3xl font-black text-success">#{t.tokenNumber}</span>
                <div>
                  <p className="font-semibold">{t.patientName || 'Patient'}</p>
                  <p className="text-sm text-muted">{t.department}</p>
                </div>
              </div>
              <button
                onClick={() => handleAdvance(t.id || '')}
                disabled={!!advancing}
                className="px-5 py-2.5 rounded-xl text-white font-semibold text-sm transition-all hover:shadow-lg disabled:opacity-50"
                style={{ background: 'var(--gradient-2)' }}
              >
                {advancing === t.id ? 'Completing...' : 'Complete & Call Next'}
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Waiting Queue */}
      <div className="glass-card rounded-2xl p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold">Waiting Queue</h2>
          <div className="flex items-center gap-1.5 text-xs text-success font-medium">
            <span className="w-2 h-2 rounded-full bg-success animate-pulse" />
            LIVE
          </div>
        </div>
        {waiting.length === 0 ? (
          <p className="text-center py-8 text-muted">No patients in queue</p>
        ) : (
          <div className="space-y-2">
            {waiting.map((t: any, i: number) => (
              <div key={i} className="flight-row flex items-center gap-4 p-3 rounded-xl border border-card-border hover:bg-foreground/3 transition-colors">
                <span className="text-lg font-bold w-12 text-center">#{t.tokenNumber}</span>
                <div className="flex-1">
                  <p className="text-sm font-medium">{t.patientName || 'Patient'}</p>
                  <p className="text-xs text-muted">{t.department}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold">{t.estimatedWaitMinutes}m</p>
                  <p className="text-xs text-muted">est. wait</p>
                </div>
                <span className="badge-waiting px-2.5 py-1 rounded-full text-xs font-semibold">#{t.position}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
