'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { recordsAPI } from '@/lib/api';
import { FileText, AlertTriangle, Droplets, Pill, Heart } from 'lucide-react';

export default function PatientRecordsPage() {
  const { user } = useAuth();
  const [records, setRecords] = useState<any[]>([]);
  const [emc, setEmc] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    const load = async () => {
      try {
        const [recordsRes, emcRes] = await Promise.allSettled([
          recordsAPI.getPatientRecords(user.id),
          recordsAPI.getEMC(user.id),
        ]);
        if (recordsRes.status === 'fulfilled') setRecords(recordsRes.value.data?.data?.records || []);
        if (emcRes.status === 'fulfilled') setEmc(emcRes.value.data?.data);
      } catch {}
      setLoading(false);
    };
    load();
  }, [user]);

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold">My Health Records</h1>
        <p className="text-muted mt-1">All your medical records in one place — no more physical files</p>
      </div>

      {/* Emergency Medical Card */}
      <div className="glass-card rounded-2xl p-6 border-l-4 border-danger">
        <div className="flex items-center gap-2 mb-3">
          <AlertTriangle className="w-5 h-5 text-danger" />
          <h2 className="text-lg font-bold">Emergency Medical Card</h2>
        </div>
        {emc ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="flex items-center gap-3">
              <Droplets className="w-5 h-5 text-danger" />
              <div>
                <p className="text-xs text-muted">Blood Type</p>
                <p className="font-bold text-lg">{emc.bloodType || '—'}</p>
              </div>
            </div>
            <div>
              <p className="text-xs text-muted flex items-center gap-1"><AlertTriangle className="w-3 h-3" /> Allergies</p>
              <div className="flex flex-wrap gap-1 mt-1">
                {emc.allergies?.length ? emc.allergies.map((a: string, i: number) => (
                  <span key={i} className="px-2 py-0.5 rounded-full bg-danger/10 text-danger text-xs font-medium">{a}</span>
                )) : <span className="text-sm text-muted">None recorded</span>}
              </div>
            </div>
            <div>
              <p className="text-xs text-muted flex items-center gap-1"><Heart className="w-3 h-3" /> Chronic Conditions</p>
              <div className="flex flex-wrap gap-1 mt-1">
                {emc.chronicConditions?.length ? emc.chronicConditions.map((c: string, i: number) => (
                  <span key={i} className="px-2 py-0.5 rounded-full bg-warning/10 text-warning text-xs font-medium">{c}</span>
                )) : <span className="text-sm text-muted">None</span>}
              </div>
            </div>
            <div>
              <p className="text-xs text-muted flex items-center gap-1"><Pill className="w-3 h-3" /> Medications</p>
              <div className="flex flex-wrap gap-1 mt-1">
                {emc.currentMedications?.length ? emc.currentMedications.map((m: string, i: number) => (
                  <span key={i} className="px-2 py-0.5 rounded-full bg-primary/10 text-primary text-xs font-medium">{m}</span>
                )) : <span className="text-sm text-muted">None</span>}
              </div>
            </div>
          </div>
        ) : (
          <p className="text-sm text-muted">No Emergency Medical Card on file. Ask your doctor to set one up.</p>
        )}
      </div>

      {/* Records List */}
      <div className="glass-card rounded-2xl p-6">
        <h2 className="text-lg font-bold mb-4">Medical History</h2>
        {loading ? (
          <div className="text-center py-8 text-muted animate-pulse-soft">Loading records...</div>
        ) : records.length === 0 ? (
          <div className="text-center py-8">
            <FileText className="w-12 h-12 text-muted/30 mx-auto mb-3" />
            <p className="text-muted">No medical records yet</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-card-border">
                  <th className="text-left py-3 px-2 text-xs font-semibold text-muted uppercase">Type</th>
                  <th className="text-left py-3 px-2 text-xs font-semibold text-muted uppercase">Diagnosis</th>
                  <th className="text-left py-3 px-2 text-xs font-semibold text-muted uppercase">Hospital</th>
                  <th className="text-left py-3 px-2 text-xs font-semibold text-muted uppercase">Date</th>
                </tr>
              </thead>
              <tbody>
                {records.map((r: any, i: number) => (
                  <tr key={i} className="border-b border-card-border last:border-0 hover:bg-foreground/3 transition-colors">
                    <td className="py-3 px-2">
                      <span className="px-2.5 py-1 rounded-full bg-primary/10 text-primary text-xs font-medium">
                        {r.recordType?.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="py-3 px-2 font-medium">{r.diagnosis || '—'}</td>
                    <td className="py-3 px-2 text-muted">{r.hospital?.name || '—'}</td>
                    <td className="py-3 px-2 text-muted">{r.createdAt ? new Date(r.createdAt).toLocaleDateString() : '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
