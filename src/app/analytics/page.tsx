"use client";
import { useEffect, useMemo, useState } from 'react';

type Pod = { id: string; status: string; model: string };

type Booking = { id: string; pod_id: string; start_time: string; end_time: string };

export default function AnalyticsPage() {
  const [pods, setPods] = useState<Pod[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/calendar')
      .then(r => r.json())
      .then(json => {
        if (json.error) setError(json.error);
        else {
          setPods(json.pods || []);
          setBookings(json.bookings || []);
        }
      })
      .catch(e => setError(e.message));
  }, []);

  const metrics = useMemo(() => {
    const totalPods = pods.length;
    const available = pods.filter(p => p.status === 'available').length;
    const reserved = pods.filter(p => p.status === 'reserved').length;
    const utilization = totalPods ? Math.round((reserved / totalPods) * 100) : 0;
    const byModel: Record<string, number> = {};
    pods.forEach(p => { byModel[p.model] = (byModel[p.model] || 0) + 1; });
    return { totalPods, available, reserved, utilization, byModel };
  }, [pods]);

  return (
    <main className="min-h-screen bg-gradient-to-br from-white via-cyan-50 to-teal-50 p-6 md:p-12">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="glass bg-white/70 border-white/40 rounded-3xl p-6 shadow-xl">
          <h1 className="text-2xl font-black text-slate-900 mb-4">Analytics</h1>
          {error && <p className="text-rose-600">{error}</p>}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="glass bg-white/60 border-white/40 p-4 rounded-2xl">
              <p className="text-xs uppercase font-bold text-slate-500">Total Pods</p>
              <p className="text-3xl font-black text-slate-900">{metrics.totalPods}</p>
            </div>
            <div className="glass bg-white/60 border-white/40 p-4 rounded-2xl">
              <p className="text-xs uppercase font-bold text-slate-500">Available</p>
              <p className="text-3xl font-black text-slate-900">{metrics.available}</p>
            </div>
            <div className="glass bg-white/60 border-white/40 p-4 rounded-2xl">
              <p className="text-xs uppercase font-bold text-slate-500">Reserved</p>
              <p className="text-3xl font-black text-slate-900">{metrics.reserved}</p>
            </div>
            <div className="glass bg-white/60 border-white/40 p-4 rounded-2xl">
              <p className="text-xs uppercase font-bold text-slate-500">Utilization</p>
              <p className="text-3xl font-black text-slate-900">{metrics.utilization}%</p>
            </div>
          </div>
          <div className="mt-6">
            <h2 className="text-lg font-black text-slate-900 mb-2">Pods by Model</h2>
            <div className="flex flex-wrap gap-2">
              {Object.entries(metrics.byModel).map(([model, count]) => (
                <span key={model} className="glass bg-white/60 border-white/40 px-3 py-2 rounded-xl text-sm font-bold">
                  {model}: {count}
                </span>
              ))}
              {Object.keys(metrics.byModel).length === 0 && <p className="text-slate-600">No data yet.</p>}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
