'use client';

import { useEffect, useState } from 'react';
import { hospitalsAPI } from '@/lib/api';
import { Building2, MapPin, Users, Bed, Plus, X } from 'lucide-react';

const EMPTY_FORM = {
  name: '',
  type: 'DISTRICT' as 'TERTIARY' | 'DISTRICT' | 'PHC',
  city: '',
  state: '',
  latitude: '',
  longitude: '',
  maxCapacity: '',
  totalBeds: '',
};

export default function AdminHospitalsPage() {
  const [hospitals, setHospitals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const fetchHospitals = () => {
    setLoading(true);
    hospitalsAPI.getAll()
      .then((res) => setHospitals(res.data?.data || res.data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchHospitals(); }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      await hospitalsAPI.create({
        name: form.name,
        type: form.type,
        city: form.city,
        state: form.state,
        latitude: parseFloat(form.latitude),
        longitude: parseFloat(form.longitude),
        maxCapacity: parseInt(form.maxCapacity, 10),
        totalBeds: parseInt(form.totalBeds, 10),
      });
      setShowModal(false);
      setForm(EMPTY_FORM);
      fetchHospitals();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to create hospital. Make sure you are logged in as Admin.');
    }
    setSubmitting(false);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Hospital Network</h1>
          <p className="text-muted mt-1">Manage all facilities in the network</p>
        </div>
        <button onClick={() => setShowModal(true)}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-white font-semibold text-sm shadow-lg hover:shadow-xl transition-all hover:-translate-y-0.5"
          style={{ background: 'var(--gradient-1)' }}>
          <Plus className="w-4 h-4" /> Add Hospital
        </button>
      </div>

      {/* Hospital Grid */}
      {loading ? (
        <div className="text-center py-8 text-muted animate-pulse-soft">Loading...</div>
      ) : hospitals.length === 0 ? (
        <div className="glass-card rounded-2xl p-6 text-center py-12">
          <Building2 className="w-12 h-12 text-muted/30 mx-auto mb-3" />
          <p className="text-muted">No hospitals registered yet</p>
          <button onClick={() => setShowModal(true)}
            className="mt-4 px-5 py-2 rounded-xl text-white font-semibold text-sm"
            style={{ background: 'var(--gradient-1)' }}>
            <Plus className="w-4 h-4 inline mr-1" /> Add your first hospital
          </button>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {hospitals.map((h: any) => (
            <div key={h.id} className="glass-card rounded-2xl p-5 hover:shadow-lg transition-all hover:-translate-y-0.5">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center">
                  <Building2 className="w-5 h-5 text-white" />
                </div>
                <div>
                  <p className="font-semibold">{h.name}</p>
                  <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-primary/10 text-primary">{h.type}</span>
                </div>
              </div>
              <div className="space-y-2 text-sm">
                {h.city && (
                  <div className="flex items-center gap-2 text-muted">
                    <MapPin className="w-3.5 h-3.5" />
                    <span>{h.city}, {h.state}</span>
                  </div>
                )}
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1 text-muted"><Users className="w-3.5 h-3.5" />Load</span>
                  <div className="flex items-center gap-2">
                    <div className="w-20 h-1.5 rounded-full bg-foreground/10">
                      <div className={`h-full rounded-full ${(h.currentLoad / (h.maxCapacity || 1)) * 100 >= 120 ? 'bg-danger' : (h.currentLoad / (h.maxCapacity || 1)) * 100 >= 80 ? 'bg-warning' : 'bg-success'}`}
                        style={{ width: `${Math.min((h.currentLoad / (h.maxCapacity || 1)) * 100, 100)}%` }} />
                    </div>
                    <span className="text-xs font-medium">{Math.round((h.currentLoad / (h.maxCapacity || 1)) * 100)}%</span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1 text-muted"><Bed className="w-3.5 h-3.5" />Beds</span>
                  <span className="text-xs">{h.occupiedBeds || 0}/{h.totalBeds || 0}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Hospital Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={() => setShowModal(false)}>
          {/* Backdrop */}
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" />

          {/* Modal */}
          <div className="relative glass-card rounded-2xl p-6 w-full max-w-lg shadow-2xl animate-fade-in" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-xl font-bold">Add New Hospital</h2>
              <button onClick={() => setShowModal(false)} className="p-1.5 rounded-lg hover:bg-foreground/5 transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>

            {error && (
              <div className="mb-4 p-3 rounded-xl bg-danger/10 text-danger text-sm font-medium">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Name */}
              <div>
                <label className="block text-xs font-semibold text-muted uppercase tracking-wider mb-1.5">Hospital Name *</label>
                <input name="name" value={form.name} onChange={handleChange} required placeholder="e.g. City General Hospital"
                  className="w-full px-4 py-2.5 rounded-xl border border-card-border bg-background text-sm outline-none focus:ring-2 focus:ring-primary/30 transition-all" />
              </div>

              {/* Type + City */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-muted uppercase tracking-wider mb-1.5">Type *</label>
                  <select name="type" value={form.type} onChange={handleChange} required
                    className="w-full px-4 py-2.5 rounded-xl border border-card-border bg-background text-sm outline-none focus:ring-2 focus:ring-primary/30">
                    <option value="TERTIARY">Tertiary</option>
                    <option value="DISTRICT">District</option>
                    <option value="PHC">PHC</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-muted uppercase tracking-wider mb-1.5">City *</label>
                  <input name="city" value={form.city} onChange={handleChange} required placeholder="e.g. Mumbai"
                    className="w-full px-4 py-2.5 rounded-xl border border-card-border bg-background text-sm outline-none focus:ring-2 focus:ring-primary/30" />
                </div>
              </div>

              {/* State + Capacity */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-muted uppercase tracking-wider mb-1.5">State *</label>
                  <input name="state" value={form.state} onChange={handleChange} required placeholder="e.g. Maharashtra"
                    className="w-full px-4 py-2.5 rounded-xl border border-card-border bg-background text-sm outline-none focus:ring-2 focus:ring-primary/30" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-muted uppercase tracking-wider mb-1.5">Max Capacity *</label>
                  <input name="maxCapacity" type="number" min="1" value={form.maxCapacity} onChange={handleChange} required placeholder="e.g. 500"
                    className="w-full px-4 py-2.5 rounded-xl border border-card-border bg-background text-sm outline-none focus:ring-2 focus:ring-primary/30" />
                </div>
              </div>

              {/* Lat + Lng */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-muted uppercase tracking-wider mb-1.5">Latitude *</label>
                  <input name="latitude" type="number" step="any" value={form.latitude} onChange={handleChange} required placeholder="e.g. 19.076"
                    className="w-full px-4 py-2.5 rounded-xl border border-card-border bg-background text-sm outline-none focus:ring-2 focus:ring-primary/30" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-muted uppercase tracking-wider mb-1.5">Longitude *</label>
                  <input name="longitude" type="number" step="any" value={form.longitude} onChange={handleChange} required placeholder="e.g. 72.877"
                    className="w-full px-4 py-2.5 rounded-xl border border-card-border bg-background text-sm outline-none focus:ring-2 focus:ring-primary/30" />
                </div>
              </div>

              {/* Total Beds */}
              <div>
                <label className="block text-xs font-semibold text-muted uppercase tracking-wider mb-1.5">Total Beds *</label>
                <input name="totalBeds" type="number" min="0" value={form.totalBeds} onChange={handleChange} required placeholder="e.g. 200"
                  className="w-full px-4 py-2.5 rounded-xl border border-card-border bg-background text-sm outline-none focus:ring-2 focus:ring-primary/30" />
              </div>

              {/* Actions */}
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowModal(false)}
                  className="flex-1 px-4 py-2.5 rounded-xl border border-card-border text-sm font-semibold hover:bg-foreground/5 transition-colors">
                  Cancel
                </button>
                <button type="submit" disabled={submitting}
                  className="flex-1 px-4 py-2.5 rounded-xl text-white text-sm font-semibold shadow-lg hover:shadow-xl transition-all disabled:opacity-50"
                  style={{ background: 'var(--gradient-1)' }}>
                  {submitting ? 'Creating...' : 'Create Hospital'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
