"use client";
import { useEffect, useMemo, useState } from 'react';

type Pod = {
  id: string;
  name: string;
};

type Booking = {
  id: string;
  pod_id: string;
  start_time: string; // ISO
  end_time: string;   // ISO
};

function timeToY(iso: string, startHour: number, pxPerHour: number) {
  const d = new Date(iso);
  const hours = d.getHours() + d.getMinutes() / 60;
  return Math.max(0, (hours - startHour) * pxPerHour);
}

export default function CalendarView() {
  const [data, setData] = useState<{ pods: Pod[]; bookings: Booking[] }>({ pods: [], bookings: [] });
  const [error, setError] = useState<string | null>(null);
  const startHour = 8;
  const endHour = 20;
  const pxPerHour = 48;
  const height = (endHour - startHour) * pxPerHour;

  useEffect(() => {
    fetch('/api/calendar')
      .then(r => r.json())
      .then(json => {
        if (json.error) {
          const detailText = [json.error, json.details, json.hint, json.code].filter(Boolean).join(' • ');
          setError(detailText || json.error);
        } else {
          setData({
            pods: Array.isArray(json.pods) ? json.pods : [],
            bookings: Array.isArray(json.bookings) ? json.bookings : []
          });
        }
      })
      .catch(err => setError(err.message));
  }, []);

  const grouped = useMemo(() => {
    const map: Record<string, Booking[]> = {};
    if (!Array.isArray(data.pods)) return map;
    for (const p of data.pods) map[p.id] = [];
    if (Array.isArray(data.bookings)) {
      for (const b of data.bookings) {
        (map[b.pod_id] ||= []).push(b);
      }
    }
    return map;
  }, [data]);

  return (
    <div className="glass bg-white/60 border-white/40 rounded-3xl p-6 shadow-xl">
      <div className="flex items-end justify-between mb-4">
        <div>
          <h2 className="text-2xl font-black text-slate-900">Pod Calendar</h2>
          <p className="text-slate-600 font-semibold">Today • {startHour}:00 – {endHour}:00</p>
        </div>
      </div>
      {error && (
        <div className="glass bg-rose-50 border-rose-200/50 text-rose-700 p-4 rounded-xl mb-4">
          <p className="font-semibold">Error loading calendar: {error}</p>
          <p className="text-xs mt-1">Tip: Ensure you ran supabase/schema.sql and env keys are correct.</p>
        </div>
      )}
      {!error && data.pods.length === 0 && (
        <div className="glass bg-amber-50 border-amber-200/50 text-amber-700 p-4 rounded-xl">
          <p className="font-semibold">No pods found. Make sure you've run the schema.sql in Supabase.</p>
        </div>
      )}
      {!error && data.pods.length > 0 && (
        <div className="grid grid-cols-12 gap-4">
        <div className="col-span-2">
          <div className="space-y-2">
            {data.pods.map(p => (
              <div key={p.id} className="glass bg-white/50 border-white/40 px-3 py-2 rounded-xl">{p.name}</div>
            ))}
          </div>
        </div>
        <div className="col-span-10">
          <div className="relative border border-white/40 rounded-2xl bg-gradient-to-b from-cyan-50 to-teal-50" style={{ height }}>
            {/* hour lines */}
            {Array.from({ length: endHour - startHour + 1 }, (_, i) => (
              <div key={i} className="absolute left-0 right-0 border-t border-white/40" style={{ top: i * pxPerHour }} />
            ))}
            {data.pods.map((p, colIdx) => (
              <div key={p.id} className="absolute" style={{ left: `${(colIdx / data.pods.length) * 100}%`, width: `${(1 / data.pods.length) * 100}%`, height: '100%' }}>
                {(grouped[p.id] || []).map(b => {
                  const top = timeToY(b.start_time, startHour, pxPerHour);
                  const endY = timeToY(b.end_time, startHour, pxPerHour);
                  const h = Math.max(24, endY - top);
                  return (
                    <div key={b.id} className="absolute left-2 right-2 rounded-xl text-xs font-bold text-white p-2 shadow-md"
                      style={{ top, height: h, background: 'linear-gradient(90deg, rgba(14,165,233,0.85), rgba(20,184,166,0.85))' }}>
                      {new Date(b.start_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      {' – '}
                      {new Date(b.end_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>
      )}
    </div>
  );
}
