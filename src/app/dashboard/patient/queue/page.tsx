'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { hospitalsAPI, queueAPI } from '@/lib/api';
import { useQueue } from '@/hooks/useQueue';
import { Building2, Clock, Users, ArrowRight, MapPin, ChevronDown } from 'lucide-react';

export default function PatientQueuePage() {
  const { user } = useAuth();
  const [hospitals, setHospitals] = useState<any[]>([]);
  const [selectedHospital, setSelectedHospital] = useState<string>('');
  const [departments, setDepartments] = useState<any[]>([]);
  const [selectedDept, setSelectedDept] = useState('');
  const [joinResult, setJoinResult] = useState<any>(null);
  const [joining, setJoining] = useState(false);
  const [error, setError] = useState('');

  const { queueStatus, loading: queueLoading } = useQueue(selectedHospital || null);

  useEffect(() => {
    hospitalsAPI.getAll().then((res) => setHospitals(res.data?.data || res.data || [])).catch(() => {});
  }, []);

  useEffect(() => {
    if (selectedHospital) {
      hospitalsAPI.getDepartments(selectedHospital)
        .then((res) => setDepartments(res.data?.data || res.data || []))
        .catch(() => {});
    }
  }, [selectedHospital]);

  const handleJoin = async () => {
    if (!selectedHospital || !selectedDept) return;
    setJoining(true);
    setError('');
    try {
      const res = await queueAPI.join({ hospitalId: selectedHospital, departmentId: selectedDept });
      setJoinResult(res.data?.data || res.data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to join queue');
    }
    setJoining(false);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold">Queue Management</h1>
        <p className="text-muted mt-1">Join a queue and track your position in real time</p>
      </div>

      {/* Join Queue Form */}
      <div className="glass-card rounded-2xl p-6">
        <h2 className="text-lg font-semibold mb-4">Join a Queue</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1.5">Hospital</label>
            <div className="relative">
              <select value={selectedHospital} onChange={(e) => setSelectedHospital(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-card-border bg-card text-sm appearance-none focus:ring-2 focus:ring-primary/20 focus:border-primary">
                <option value="">Select hospital...</option>
                {hospitals.map((h: any) => (
                  <option key={h.id} value={h.id}>{h.name} ({h.type})</option>
                ))}
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted pointer-events-none" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5">Department</label>
            <div className="relative">
              <select value={selectedDept} onChange={(e) => setSelectedDept(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-card-border bg-card text-sm appearance-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                disabled={!selectedHospital}>
                <option value="">Select department...</option>
                {departments.map((d: any) => (
                  <option key={d.id} value={d.id}>{d.name}</option>
                ))}
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted pointer-events-none" />
            </div>
          </div>
          <div className="flex items-end">
            <button onClick={handleJoin} disabled={joining || !selectedHospital || !selectedDept}
              className="w-full py-3 rounded-xl text-white font-semibold text-sm transition-all hover:shadow-lg hover:shadow-primary/25 disabled:opacity-50 flex items-center justify-center gap-2"
              style={{ background: 'var(--gradient-2)' }}>
              {joining ? 'Joining...' : 'Join Queue'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
        {error && <p className="mt-3 text-sm text-danger">{error}</p>}
        {joinResult?.redirect && (
          <div className="mt-4 p-4 rounded-xl bg-warning/10 border border-warning/20">
            <p className="font-semibold text-warning">⚠ Hospital Over Capacity</p>
            <p className="text-sm text-muted mt-1">{joinResult.redirect.reason}</p>
            <p className="text-sm mt-2 font-medium">Suggested alternatives:</p>
            {joinResult.redirect.suggested?.map((s: any) => (
              <div key={s.id} className="flex items-center gap-2 mt-1 text-sm">
                <MapPin className="w-3.5 h-3.5 text-muted" />
                <span>{s.name} ({s.type}) — {s.loadPercent}% load</span>
              </div>
            ))}
          </div>
        )}
        {joinResult?.token && (
          <div className="mt-4 p-4 rounded-xl bg-success/10 border border-success/20">
            <p className="font-semibold text-success">✓ Joined Successfully!</p>
            <p className="text-3xl font-black gradient-text mt-2">Token #{joinResult.token.tokenNumber}</p>
            <p className="text-sm text-muted mt-1">
              Position: #{joinResult.position} · Estimated wait: {joinResult.estimatedWaitMinutes} min
            </p>
          </div>
        )}
      </div>

      {/* Live Flight Board */}
      {selectedHospital && (
        <div className="glass-card rounded-2xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold">Live Queue Board</h2>
            <div className="flex items-center gap-1.5 text-xs text-success font-medium">
              <span className="w-2 h-2 rounded-full bg-success animate-pulse" />
              LIVE
            </div>
          </div>

          {/* Currently Serving */}
          {queueStatus?.currentServing && queueStatus.currentServing.length > 0 && (
            <div className="mb-4">
              <p className="text-xs font-semibold text-muted uppercase tracking-wider mb-2">Now Serving</p>
              <div className="grid gap-2">
                {queueStatus.currentServing.map((t: any, i: number) => (
                  <div key={i} className="flex items-center gap-4 p-3 rounded-xl bg-success/10 border border-success/20">
                    <span className="text-2xl font-black text-success">#{t.tokenNumber}</span>
                    <div>
                      <p className="font-medium text-sm">{t.patientName || 'Patient'}</p>
                      <p className="text-xs text-muted">{t.department}</p>
                    </div>
                    <span className="ml-auto badge-serving px-2.5 py-1 rounded-full text-xs font-medium">IN CONSULTATION</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Waiting Queue */}
          <p className="text-xs font-semibold text-muted uppercase tracking-wider mb-2">
            Waiting ({queueStatus?.totalWaiting || 0})
          </p>
          {queueStatus?.waitingQueue && queueStatus.waitingQueue.length > 0 ? (
            <div className="space-y-2">
              {queueStatus.waitingQueue.map((t: any, i: number) => (
                <div key={i} className="flight-row flex items-center gap-4 p-3 rounded-xl border border-card-border hover:bg-foreground/3 transition-colors">
                  <span className="text-lg font-bold w-12">#{t.tokenNumber}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{t.patientName || 'Patient'}</p>
                    <p className="text-xs text-muted">{t.department}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold">{t.estimatedWaitMinutes}m</p>
                    <p className="text-xs text-muted">est. wait</p>
                  </div>
                  <span className="badge-waiting px-2.5 py-1 rounded-full text-xs font-medium">#{t.position}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted text-center py-6">No patients waiting</p>
          )}
        </div>
      )}
    </div>
  );
}
