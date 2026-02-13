'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { authAPI } from '@/lib/api';
import { useAuth } from '@/hooks/useAuth';
import { Heart, Mail, Lock, User, Phone, Loader2, Shield } from 'lucide-react';

const roles = [
  { value: 'patient', label: 'Patient', icon: User },
  { value: 'doctor', label: 'Doctor', icon: Shield },
  { value: 'lab_tech', label: 'Lab Tech', icon: Shield },
  { value: 'admin', label: 'Admin', icon: Shield },
];

export default function RegisterPage() {
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', role: 'patient' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { login } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await authAPI.register(form);
      const { user, accessToken } = res.data.data || res.data;
      login(user, accessToken);
      const roleRoutes: Record<string, string> = {
        admin: '/dashboard/admin',
        doctor: '/dashboard/doctor',
        patient: '/dashboard/patient',
        lab_tech: '/dashboard/lab',
      };
      router.push(roleRoutes[user.role] || '/dashboard/patient');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const update = (field: string, value: string) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  return (
    <div className="min-h-screen flex">
      {/* Left Hero */}
      <div className="hidden lg:flex lg:w-1/2 relative items-center justify-center"
           style={{ background: 'var(--gradient-1)' }}>
        <div className="absolute inset-0 bg-black/10" />
        <div className="relative text-center text-white p-12 max-w-md">
          <div className="w-16 h-16 rounded-2xl bg-white/20 backdrop-blur flex items-center justify-center mx-auto mb-6">
            <Heart className="w-8 h-8" />
          </div>
          <h2 className="text-3xl font-bold mb-4">Join MediLink</h2>
          <p className="text-white/80 leading-relaxed">
            Create your account to access smart queue management,
            unified health records, and real-time hospital analytics.
          </p>
        </div>
      </div>

      {/* Right Form */}
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-md animate-fade-in">
          <div className="flex items-center gap-2 mb-8 lg:hidden">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center"
                 style={{ background: 'var(--gradient-2)' }}>
              <Heart className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold">MediLink</span>
          </div>

          <h1 className="text-2xl font-bold mb-2">Create Account</h1>
          <p className="text-muted mb-6">Sign up to access the hospital network</p>

          {error && (
            <div className="mb-4 px-4 py-3 rounded-xl bg-danger/10 text-danger text-sm border border-danger/20">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Role Selector */}
            <div>
              <label className="block text-sm font-medium mb-1.5">I am a</label>
              <div className="grid grid-cols-4 gap-2">
                {roles.map((r) => (
                  <button
                    key={r.value}
                    type="button"
                    onClick={() => update('role', r.value)}
                    className={`py-2 rounded-xl text-xs font-medium transition-all border ${
                      form.role === r.value
                        ? 'bg-primary text-white border-primary shadow-md shadow-primary/25'
                        : 'border-card-border hover:border-primary/30 text-muted'
                    }`}
                  >
                    {r.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1.5">Full Name</label>
              <div className="relative">
                <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
                <input type="text" value={form.name} onChange={(e) => update('name', e.target.value)}
                  placeholder="Dr. Priya Sharma" required
                  className="w-full pl-11 pr-4 py-3 rounded-xl border border-card-border bg-card text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all" />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1.5">Email</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
                <input type="email" value={form.email} onChange={(e) => update('email', e.target.value)}
                  placeholder="priya@hospital.org" required
                  className="w-full pl-11 pr-4 py-3 rounded-xl border border-card-border bg-card text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all" />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1.5">Phone</label>
              <div className="relative">
                <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
                <input type="tel" value={form.phone} onChange={(e) => update('phone', e.target.value)}
                  placeholder="+919876543210" required
                  className="w-full pl-11 pr-4 py-3 rounded-xl border border-card-border bg-card text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all" />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1.5">Password</label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
                <input type="password" value={form.password} onChange={(e) => update('password', e.target.value)}
                  placeholder="Min. 6 characters" required minLength={6}
                  className="w-full pl-11 pr-4 py-3 rounded-xl border border-card-border bg-card text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all" />
              </div>
            </div>

            <button type="submit" disabled={loading}
              className="w-full py-3 rounded-xl text-white font-semibold text-sm transition-all duration-200 hover:shadow-lg hover:shadow-primary/25 hover:-translate-y-0.5 disabled:opacity-50 flex items-center justify-center gap-2"
              style={{ background: 'var(--gradient-2)' }}>
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
              {loading ? 'Creating account...' : 'Create Account'}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-muted">
            Already have an account?{' '}
            <Link href="/login" className="text-primary font-semibold hover:underline">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
