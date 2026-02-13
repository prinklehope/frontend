'use client';

import { useEffect, useState } from 'react';
import { Users, Search } from 'lucide-react';

export default function DoctorPatientsPage() {
  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold">Patients</h1>
        <p className="text-muted mt-1">Search and view patient records</p>
      </div>

      <div className="glass-card rounded-2xl p-6">
        <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-foreground/5 mb-6">
          <Search className="w-4 h-4 text-muted" />
          <input type="text" placeholder="Search patients by name, ID, or phone..."
            className="bg-transparent text-sm outline-none w-full placeholder:text-muted" />
        </div>
        <div className="text-center py-12">
          <Users className="w-12 h-12 text-muted/30 mx-auto mb-3" />
          <p className="text-muted">Search for a patient to view their records</p>
        </div>
      </div>
    </div>
  );
}
