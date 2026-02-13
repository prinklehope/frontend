'use client';

import { Users } from 'lucide-react';

export default function AdminUsersPage() {
  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold">User Management</h1>
        <p className="text-muted mt-1">Manage doctors, patients, and staff</p>
      </div>
      <div className="glass-card rounded-2xl p-6 text-center py-12">
        <Users className="w-12 h-12 text-muted/30 mx-auto mb-3" />
        <p className="text-muted">User management interface — accessible via API</p>
      </div>
    </div>
  );
}
