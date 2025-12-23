"use client";
import { useEffect, useMemo, useState } from 'react';

type Pod = { id: string; name: string };

type Booking = {
  id: string;
  pod_id: string;
  start_time: string;
  end_time: string;
};

export default function BookingsPage() {
  const [pods, setPods] = useState<Pod[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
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
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  const podMap = useMemo(() => Object.fromEntries(pods.map((p: Pod) => [p.id, p.name])), [pods]);

  return (
    <main className="min-h-screen bg-gradient-to-br from-white via-cyan-50 to-teal-50 p-6 md:p-12">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="glass bg-white/70 border-white/40 rounded-3xl p-6 shadow-xl">
          <h1 className="text-2xl font-black text-slate-900 mb-4">Bookings</h1>
          {loading && <p className="text-slate-600">Loading...</p>}
          {error && <p className="text-rose-600">{error}</p>}
          {!loading && !error && (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="text-slate-500">
                    <th className="py-2">Pod</th>
                    <th className="py-2">Start</th>
                    <th className="py-2">End</th>
                  </tr>
                </thead>
                <tbody>
                  {bookings.map(b => (
                    <tr key={b.id} className="border-t border-white/40">
                      <td className="py-2 font-semibold text-slate-800">{podMap[b.pod_id] || b.pod_id}</td>
                      <td className="py-2">{new Date(b.start_time).toLocaleString()}</td>
                      <td className="py-2">{new Date(b.end_time).toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {bookings.length === 0 && (
                <p className="text-slate-600">No bookings yet.</p>
              )}
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
