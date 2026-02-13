'use client';

import { useEffect, useState } from 'react';
import { analyticsAPI } from '@/lib/api';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, CartesianGrid, Legend,
} from 'recharts';
import { BarChart3, TrendingUp, Clock, Heart } from 'lucide-react';

const COLORS = ['#2563eb', '#8b5cf6', '#06b6d4', '#10b981', '#f59e0b', '#ef4444'];

export default function AdminAnalyticsPage() {
  const [kpis, setKpis] = useState<any>(null);
  const [resources, setResources] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [kpiRes, resRes] = await Promise.allSettled([
          analyticsAPI.getKPIs(),
          analyticsAPI.getResources(),
        ]);
        if (kpiRes.status === 'fulfilled') setKpis(kpiRes.value.data?.data || kpiRes.value.data);
        if (resRes.status === 'fulfilled') setResources(resRes.value.data?.data || resRes.value.data || []);
      } catch {}
      setLoading(false);
    };
    load();
  }, []);

  const loadData = kpis?.loadDistribution?.map((h: any) => ({
    name: h.name?.length > 15 ? h.name.substring(0, 15) + '...' : h.name,
    load: h.loadPercent,
  })) || [];

  const typeData = kpis?.loadDistribution?.reduce((acc: any[], h: any) => {
    const existing = acc.find((a) => a.name === h.type);
    if (existing) { existing.value += 1; }
    else { acc.push({ name: h.type, value: 1 }); }
    return acc;
  }, []) || [];

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold">
          Advanced <span className="gradient-text">Analytics</span>
        </h1>
        <p className="text-muted mt-1">Detailed performance insights across the network</p>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Load Distribution Bar Chart */}
        <div className="glass-card rounded-2xl p-6">
          <h2 className="font-bold mb-4 flex items-center gap-2"><BarChart3 className="w-5 h-5 text-primary" /> Load by Hospital</h2>
          {loading ? <div className="h-64 flex items-center justify-center text-muted animate-pulse-soft">Loading...</div> : loadData.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={loadData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(100,116,139,0.15)" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip contentStyle={{ background: 'rgba(255,255,255,0.95)', border: '1px solid #e2e8f0', borderRadius: '12px', fontSize: '12px' }} />
                <Bar dataKey="load" radius={[6, 6, 0, 0]}>
                  {loadData.map((_: any, index: number) => (
                    <Cell key={index} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : <p className="text-center py-12 text-muted">No data</p>}
        </div>

        {/* Facility Type Pie Chart */}
        <div className="glass-card rounded-2xl p-6">
          <h2 className="font-bold mb-4 flex items-center gap-2"><TrendingUp className="w-5 h-5 text-secondary" /> Facility Types</h2>
          {loading ? <div className="h-64 flex items-center justify-center text-muted animate-pulse-soft">Loading...</div> : typeData.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie data={typeData} cx="50%" cy="50%" outerRadius={100} dataKey="value" label={(props: any) => `${props.name || ''} ${((props.percent || 0) * 100).toFixed(0)}%`}>
                  {typeData.map((_: any, index: number) => (
                    <Cell key={index} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          ) : <p className="text-center py-12 text-muted">No data</p>}
        </div>
      </div>

      {/* Resource Table */}
      <div className="glass-card rounded-2xl p-6">
        <h2 className="font-bold mb-4">Detailed Resource Breakdown</h2>
        {resources.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-card-border">
                  <th className="text-left py-3 px-2 text-xs font-semibold text-muted uppercase">Hospital</th>
                  <th className="text-left py-3 px-2 text-xs font-semibold text-muted uppercase">Doctors</th>
                  <th className="text-left py-3 px-2 text-xs font-semibold text-muted uppercase">Beds</th>
                  <th className="text-left py-3 px-2 text-xs font-semibold text-muted uppercase">Occupancy</th>
                </tr>
              </thead>
              <tbody>
                {resources.map((r: any, i: number) => (
                  <tr key={i} className="border-b border-card-border last:border-0 hover:bg-foreground/3">
                    <td className="py-3 px-2 font-medium">{r.hospitalName}</td>
                    <td className="py-3 px-2">{r.doctorCount || '—'}</td>
                    <td className="py-3 px-2">{r.occupiedBeds}/{r.totalBeds}</td>
                    <td className="py-3 px-2">
                      <div className="flex items-center gap-2">
                        <div className="w-16 h-1.5 rounded-full bg-foreground/10">
                          <div className={`h-full rounded-full ${r.bedOccupancyPercent >= 90 ? 'bg-danger' : r.bedOccupancyPercent >= 70 ? 'bg-warning' : 'bg-success'}`}
                            style={{ width: `${r.bedOccupancyPercent}%` }} />
                        </div>
                        <span className="text-xs">{r.bedOccupancyPercent}%</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <p className="text-center py-8 text-muted">No resource data</p>}
      </div>
    </div>
  );
}
