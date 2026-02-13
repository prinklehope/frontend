'use client';

import Link from 'next/link';
import {
  Heart,
  Clock,
  Shield,
  Activity,
  ArrowRight,
  Building2,
  Users,
  FileText,
  Zap,
} from 'lucide-react';

const stats = [
  { value: '50%', label: 'Wait Time Reduction', icon: Clock },
  { value: '<5s', label: 'Real-time Updates', icon: Zap },
  { value: '99.9%', label: 'Notification Delivery', icon: Activity },
  { value: '10K+', label: 'Concurrent Users', icon: Users },
];

const features = [
  {
    icon: Clock,
    title: 'Smart Queue Management',
    desc: 'Dynamic token generation with AI-powered load balancing. Patients see their real-time position on a live flight-board display.',
    gradient: 'from-blue-500 to-cyan-500',
  },
  {
    icon: FileText,
    title: 'Unified Health Records',
    desc: 'Emergency Medical Cards & centralized reports. No more carrying physical files — all records accessible instantly.',
    gradient: 'from-violet-500 to-purple-500',
  },
  {
    icon: Activity,
    title: 'Analytics Command Center',
    desc: 'Track KPIs, patient satisfaction, load distribution, and resource utilization across your entire hospital network.',
    gradient: 'from-emerald-500 to-green-500',
  },
  {
    icon: Building2,
    title: 'Network Load Balancing',
    desc: 'Automatically redirect patients from overcrowded tertiary centers to nearby District Hospitals or PHCs with lower load.',
    gradient: 'from-amber-500 to-orange-500',
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 border-b border-card-border bg-card/80 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center"
              style={{ background: 'var(--gradient-2)' }}
            >
              <Heart className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold tracking-tight">MediLink</span>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="px-4 py-2 text-sm font-medium text-muted hover:text-foreground transition-colors"
            >
              Log In
            </Link>
            <Link
              href="/register"
              className="px-5 py-2.5 text-sm font-semibold text-white rounded-xl transition-all duration-200 hover:shadow-lg hover:shadow-primary/25 hover:-translate-y-0.5"
              style={{ background: 'var(--gradient-2)' }}
            >
              Get Started
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-secondary/5" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-24 relative">
          <div className="text-center max-w-4xl mx-auto animate-fade-in">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6">
              <Shield className="w-4 h-4" />
              Smart Hospital Network for India
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-tight mb-6">
              Healthcare, <span className="gradient-text">Reimagined</span>
              <br />
              for a Billion People
            </h1>
            <p className="text-lg sm:text-xl text-muted max-w-2xl mx-auto mb-10 leading-relaxed">
              Eliminate 30-60 minute wait times. Unify fragmented health records.
              Balance hospital loads across the network — all in real time.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                href="/register"
                className="inline-flex items-center gap-2 px-8 py-3.5 text-base font-semibold text-white rounded-xl transition-all duration-200 hover:shadow-xl hover:shadow-primary/30 hover:-translate-y-0.5"
                style={{ background: 'var(--gradient-2)' }}
              >
                Start Using MediLink
                <ArrowRight className="w-5 h-5" />
              </Link>
              <Link
                href="/queue/demo"
                className="inline-flex items-center gap-2 px-8 py-3.5 text-base font-semibold rounded-xl border-2 border-card-border hover:border-primary/30 hover:bg-primary/5 transition-all"
              >
                View Live Demo
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Bar */}
      <section className="border-y border-card-border bg-card/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {stats.map((stat) => (
              <div key={stat.label} className="text-center">
                <div className="flex items-center justify-center gap-2 mb-1">
                  <stat.icon className="w-5 h-5 text-primary" />
                  <span className="text-2xl sm:text-3xl font-black gradient-text">
                    {stat.value}
                  </span>
                </div>
                <p className="text-sm text-muted">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">
              Three Modules, <span className="gradient-text">One Mission</span>
            </h2>
            <p className="text-muted text-lg max-w-2xl mx-auto">
              Tackling overcrowding, data fragmentation, and resource imbalance
              across India's hospital network.
            </p>
          </div>
          <div className="grid md:grid-cols-2 gap-6">
            {features.map((f, i) => (
              <div
                key={f.title}
                className="glass-card rounded-2xl p-6 hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
                style={{ animationDelay: `${i * 0.1}s` }}
              >
                <div
                  className={`w-12 h-12 rounded-xl bg-gradient-to-br ${f.gradient} flex items-center justify-center mb-4`}
                >
                  <f.icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-lg font-bold mb-2">{f.title}</h3>
                <p className="text-muted text-sm leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-card-border py-8">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <div className="flex items-center justify-center gap-2 mb-3">
            <Heart className="w-4 h-4 text-primary" />
            <span className="font-semibold">MediLink</span>
          </div>
          <p className="text-sm text-muted">
            Smart Hospital Network System — Built for India's Healthcare Future
          </p>
        </div>
      </footer>
    </div>
  );
}
