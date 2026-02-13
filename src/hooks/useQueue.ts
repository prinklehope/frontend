'use client';

import { useState, useEffect, useCallback } from 'react';
import { subscribeToHospital, unsubscribeFromHospital, onQueueUpdate } from '@/lib/socket';
import { queueAPI } from '@/lib/api';

interface QueueToken {
  tokenNumber: number;
  patientName: string;
  department: string;
  position?: number;
  estimatedWaitMinutes?: number;
}

interface QueueStatus {
  hospitalId: string;
  currentServing: QueueToken[];
  waitingQueue: QueueToken[];
  totalWaiting: number;
  timestamp: string;
}

export function useQueue(hospitalId: string | null) {
  const [queueStatus, setQueueStatus] = useState<QueueStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchStatus = useCallback(async () => {
    if (!hospitalId) return;
    try {
      setLoading(true);
      const res = await queueAPI.getStatus(hospitalId);
      setQueueStatus(res.data.data || res.data);
      setError(null);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch queue status');
    } finally {
      setLoading(false);
    }
  }, [hospitalId]);

  useEffect(() => {
    if (!hospitalId) return;

    fetchStatus();
    subscribeToHospital(hospitalId);

    const unsubscribe = onQueueUpdate((data) => {
      if (data.hospitalId === hospitalId) {
        setQueueStatus(data);
      }
    });

    return () => {
      unsubscribeFromHospital(hospitalId);
      unsubscribe();
    };
  }, [hospitalId, fetchStatus]);

  return { queueStatus, loading, error, refetch: fetchStatus };
}
