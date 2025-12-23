"use client";
import { useEffect, useState } from 'react';
import type { Pod } from '@/types/office';

export default function PodsPage() {
  const [pods, setPods] = useState<Pod[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/pods')
      .then(r => r.json())
      .then(json => {
        if (json.error) setError(json.error);
        else setPods(json);
      })
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <main className="min-h-screen bg-gradient-to-br from-white via-cyan-50 to-teal-50 p-6 md:p-12">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="glass bg-white/70 border-white/40 rounded-3xl p-6 shadow-xl">
          <h1 className="text-2xl font-black text-slate-900 mb-4">Pods</h1>
          {loading && <p className="text-slate-600">Loading...</p>}
          {error && <p className="text-rose-600">{error}</p>}
          {!loading && !error && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {pods.map(p => (
                <div key={p.id} className="glass bg-white/60 border-white/40 p-4 rounded-2xl">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-black text-slate-900">{p.name}</h3>
                    <span className="text-xs font-bold px-2 py-1 rounded-full bg-slate-100">{p.status}</span>
                  </div>
                  <p className="text-sm text-slate-600">{p.model} • {p.capacity}p</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {p.features.map(f => (
                      <span key={f} className="text-xs bg-slate-100 px-2 py-1 rounded">{f}</span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
