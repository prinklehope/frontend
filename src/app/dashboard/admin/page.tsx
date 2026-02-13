'use client';

import { useEffect, useState } from 'react';
import { analyticsAPI } from '@/lib/api';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line, CartesianGrid, Legend,
} from 'recharts';
import {
  TrendingDown, Users, Activity, Building2, Target,
  Clock, Heart, BarChart3,
} from 'lucide-react';

const COLORS = ['#2563eb', '#8b5cf6', '#06b6d4', '#10b981', '#f59e0b', '#ef4444'];

export default function AdminDashboard() {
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

  if (loading) {
    return <div className="flex items-center justify-center h-64 text-muted animate-pulse-soft">Loading analytics...</div>;
  }

  const kpiCards = [
    {
      label: 'Avg Wait Time',
      value: `${kpis?.averageWaitMinutes || 0}m`,
      target: `Target: ${kpis?.targetWaitMinutes || 15}m`,
      icon: Clock,
      color: 'from-blue-500 to-cyan-500',
      progress: kpis ? Math.min(100, ((kpis.targetWaitMinutes || 15) / Math.max(kpis.averageWaitMinutes || 1, 1)) * 100) : 0,
    },
    {
      label: 'Patient Satisfaction',
      value: `${kpis?.patientSatisfactionPercent || 0}%`,
      target: `Target: ${kpis?.satisfactionTargetPercent || 90}%`,
      icon: Heart,
      color: 'from-emerald-500 to-green-500',
      progress: kpis?.patientSatisfactionPercent || 0,
    },
    {
      label: 'Load Variance',
      value: `${kpis?.loadVariancePercent || 0}%`,
      target: `Target: <${kpis?.loadVarianceTarget || 10}%`,
      icon: Activity,
      color: 'from-violet-500 to-purple-500',
      progress: kpis ? Math.max(0, 100 - (kpis.loadVariancePercent / (kpis.loadVarianceTarget || 10)) * 100) : 0,
    },
    {
      label: 'Patients Today',
      value: kpis?.patientsServedToday || 0,
      target: `${kpis?.currentQueueLength || 0} still in queue`,
      icon: Users,
      color: 'from-amber-500 to-orange-500',
    },
  ];

  const loadData = kpis?.loadDistribution?.map((h: any) => ({
    name: h.name?.length > 12 ? h.name.substring(0, 12) + '...' : h.name,
    load: h.loadPercent,
    type: h.type,
  })) || [];

  const bedData = resources.map((r: any) => ({
    name: r.hospitalName?.length > 12 ? r.hospitalName.substring(0, 12) + '...' : r.hospitalName,
    occupied: r.occupiedBeds,
    total: r.totalBeds,
    occupancy: r.bedOccupancyPercent,
  }));

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold">
          Command Center — <span className="gradient-text">Analytics</span>
        </h1>
        <p className="text-muted mt-1">Network-wide KPIs and resource utilization</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpiCards.map((card) => (
          <div key={card.label} className="glass-card rounded-2xl p-5">
            <div className="flex items-start justify-between mb-3">
              <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${card.color} flex items-center justify-center`}>
                <card.icon className="w-5 h-5 text-white" />
              </div>
              {card.progress !== undefined && (
                <span className={`text-xs font-semibold ${card.progress >= 70 ? 'text-success' : card.progress >= 40 ? 'text-warning' : 'text-danger'}`}>
                  {Math.round(card.progress)}%
                </span>
              )}
            </div>
            <p className="text-2xl font-bold">{card.value}</p>
            <p className="text-xs text-muted mt-0.5">{card.target}</p>
            {card.progress !== undefined && (
              <div className="mt-2 h-1.5 rounded-full bg-foreground/10">
                <div
                  className={`h-full rounded-full bg-gradient-to-r ${card.color} transition-all duration-1000`}
                  style={{ width: `${Math.min(card.progress, 100)}%` }}
                />
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Load Distribution */}
        <div className="glass-card rounded-2xl p-6">
          <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
            <Building2 className="w-5 h-5 text-primary" />
            Hospital Load Distribution
          </h2>
          {loadData.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={loadData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(100,116,139,0.15)" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip
                  contentStyle={{
                    background: 'rgba(255,255,255,0.95)',
                    border: '1px solid #e2e8f0',
                    borderRadius: '12px',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="load" radius={[6, 6, 0, 0]}>
                  {loadData.map((_: any, index: number) => (
                    <Cell key={index} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-center py-12 text-muted">No hospital data available</p>
          )}
        </div>

        {/* Bed Occupancy */}
        <div className="glass-card rounded-2xl p-6">
          <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-secondary" />
            Resource Utilization
          </h2>
          {bedData.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={bedData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(100,116,139,0.15)" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip
                  contentStyle={{
                    background: 'rgba(255,255,255,0.95)',
                    border: '1px solid #e2e8f0',
                    borderRadius: '12px',
                    fontSize: '12px',
                  }}
                />
                <Legend />
                <Bar dataKey="occupied" fill="#8b5cf6" name="Occupied Beds" radius={[4, 4, 0, 0]} />
                <Bar dataKey="total" fill="#e2e8f0" name="Total Beds" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-center py-12 text-muted">No resource data available</p>
          )}
        </div>
      </div>

      {/* Hospital Load Table */}
      <div className="glass-card rounded-2xl p-6">
        <h2 className="text-lg font-bold mb-4">Hospital Network Overview</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-card-border">
                <th className="text-left py-3 px-2 text-xs font-semibold text-muted uppercase">Hospital</th>
                <th className="text-left py-3 px-2 text-xs font-semibold text-muted uppercase">Type</th>
                <th className="text-left py-3 px-2 text-xs font-semibold text-muted uppercase">Load</th>
                <th className="text-left py-3 px-2 text-xs font-semibold text-muted uppercase">Bed Occupancy</th>
                <th className="text-left py-3 px-2 text-xs font-semibold text-muted uppercase">Status</th>
              </tr>
            </thead>
            <tbody>
              {(kpis?.loadDistribution || []).map((h: any, i: number) => (
                <tr key={i} className="border-b border-card-border last:border-0 hover:bg-foreground/3">
                  <td className="py-3 px-2 font-medium">{h.name}</td>
                  <td className="py-3 px-2">
                    <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-primary/10 text-primary">{h.type}</span>
                  </td>
                  <td className="py-3 px-2">
                    <div className="flex items-center gap-2">
                      <div className="w-16 h-1.5 rounded-full bg-foreground/10">
                        <div
                          className={`h-full rounded-full ${h.loadPercent >= 120 ? 'bg-danger' : h.loadPercent >= 80 ? 'bg-warning' : 'bg-success'}`}
                          style={{ width: `${Math.min(h.loadPercent, 100)}%` }}
                        />
                      </div>
                      <span className="text-xs font-medium">{h.loadPercent}%</span>
                    </div>
                  </td>
                  <td className="py-3 px-2 text-muted">{h.bedOccupancy}%</td>
                  <td className="py-3 px-2">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                      h.loadPercent >= 120 ? 'bg-danger/10 text-danger' :
                      h.loadPercent >= 80 ? 'bg-warning/10 text-warning' :
                      'bg-success/10 text-success'
                    }`}>
                      {h.loadPercent >= 120 ? 'OVERCROWDED' : h.loadPercent >= 80 ? 'HIGH' : 'NORMAL'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
