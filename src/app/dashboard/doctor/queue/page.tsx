'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { queueAPI, hospitalsAPI } from '@/lib/api';
import { useQueue } from '@/hooks/useQueue';
import { ListOrdered, ChevronDown, Play, CheckCircle } from 'lucide-react';

export default function DoctorQueuePage() {
  const { user } = useAuth();
  const [hospitals, setHospitals] = useState<any[]>([]);
  const [selectedHospital, setSelectedHospital] = useState('');
  const [advancing, setAdvancing] = useState('');

  const { queueStatus, refetch } = useQueue(selectedHospital || null);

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
    } catch {}
    setAdvancing('');
  };

  const serving = queueStatus?.currentServing || [];
  const waiting = queueStatus?.waitingQueue || [];

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Queue Management</h1>
          <p className="text-muted mt-1">Manage patient flow for your department</p>
        </div>
        <div className="relative w-56">
          <select value={selectedHospital} onChange={(e) => setSelectedHospital(e.target.value)}
            className="w-full px-4 py-2.5 rounded-xl border border-card-border bg-card text-sm appearance-none">
            {hospitals.map((h: any) => (
              <option key={h.id} value={h.id}>{h.name}</option>
            ))}
          </select>
          <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted pointer-events-none" />
        </div>
      </div>

      {/* Currently Serving */}
      {serving.length > 0 && (
        <div className="glass-card rounded-2xl p-6 border-l-4 border-success">
          <h2 className="font-bold mb-3 flex items-center gap-2">
            <CheckCircle className="w-5 h-5 text-success" /> Now Serving
          </h2>
          {serving.map((t: any, i: number) => (
            <div key={i} className="flex items-center justify-between p-4 rounded-xl bg-success/5 mb-2 last:mb-0">
              <div className="flex items-center gap-4">
                <span className="text-3xl font-black text-success">#{t.tokenNumber}</span>
                <div>
                  <p className="font-semibold">{t.patientName || 'Patient'}</p>
                  <p className="text-sm text-muted">{t.department}</p>
                </div>
              </div>
              <button onClick={() => handleAdvance(t.id || '')} disabled={!!advancing}
                className="px-4 py-2 rounded-xl text-white font-semibold text-sm" style={{ background: 'var(--gradient-2)' }}>
                Complete & Call Next
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Waiting List */}
      <div className="glass-card rounded-2xl p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-bold flex items-center gap-2">
            <ListOrdered className="w-5 h-5 text-primary" /> Waiting ({waiting.length})
          </h2>
          <div className="flex items-center gap-1.5 text-xs text-success font-medium">
            <span className="w-2 h-2 rounded-full bg-success animate-pulse" /> LIVE
          </div>
        </div>
        {waiting.length === 0 ? (
          <p className="text-center py-8 text-muted">All patients have been served!</p>
        ) : (
          <div className="space-y-2">
            {waiting.map((t: any, i: number) => (
              <div key={i} className="flight-row flex items-center gap-4 p-3 rounded-xl border border-card-border">
                <span className="text-lg font-bold w-12 text-center">#{t.tokenNumber}</span>
                <div className="flex-1">
                  <p className="text-sm font-medium">{t.patientName || 'Patient'}</p>
                  <p className="text-xs text-muted">{t.department}</p>
                </div>
                <p className="text-sm font-semibold">{t.estimatedWaitMinutes}m</p>
                <span className="badge-waiting px-2.5 py-1 rounded-full text-xs font-semibold">#{t.position}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
