'use client';

import { useState, useEffect } from 'react';
import { mockPods as initialPods } from '@/data/mockPods';
import FloorMap from '@/components/Floormap';
import { Pod } from '@/types/office';
import FilterBar from '@/components/FilterBar';
import PodDetail from '@/components/PodsDetail';
import { supabase } from '@/lib/supabaseClient';
import { Filter, LayoutDashboard, Activity } from 'lucide-react';

export default function Home() {
  const [selectedPod, setSelectedPod] = useState<Pod | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCapacity, setFilterCapacity] = useState<number | null>(null);

  // 1. Initialize pods with the mock data state
  const [pods, setPods] = useState(initialPods);
  const [isSimulating, setIsSimulating] = useState(false);
  // Load from Supabase once, then subscribe for realtime changes
  useEffect(() => {
    async function load() {
      try {
        const { data, error } = await supabase.from('pods').select('*').order('name');
        if (!error && data) setPods(data as Pod[]);
      } catch {}
    }
    load();
    const channel = supabase
      .channel('pods-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'pods' }, (payload: any) => {
        setPods(prev => {
          const next = [...prev];
          if (payload.eventType === 'INSERT') {
            next.push(payload.new as Pod);
          } else if (payload.eventType === 'UPDATE') {
            return next.map(p => (p.id === payload.new.id ? (payload.new as Pod) : p));
          } else if (payload.eventType === 'DELETE') {
            return next.filter(p => p.id !== payload.old.id);
          }
          return next;
        });
      })
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  function handleBooked(podId: string) {
    setPods(curr => curr.map(p => (p.id === podId ? { ...p, status: 'reserved' } : p)));
    if (selectedPod?.id === podId) setSelectedPod({ ...selectedPod, status: 'reserved' });
  }

  // 2. Simulation Logic
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isSimulating) {
      interval = setInterval(() => {
        setPods(currentPods => {
          const randomIndex = Math.floor(Math.random() * currentPods.length);
          return currentPods.map((pod, idx) => {
            if (idx === randomIndex) {
              const newStatus = pod.status === 'available' ? 'reserved' : 'available';
              // Update selected pod info if the one being simulated is currently open
              if (selectedPod?.id === pod.id) {
                setSelectedPod({ ...pod, status: newStatus });
              }
              return { ...pod, status: newStatus };
            }
            return pod;
          });
        });
      }, 3000);
    }
    return () => clearInterval(interval);
  }, [isSimulating, selectedPod]);

  // 3. Use 'pods' state instead of 'mockPods' for filtering
  const filteredPods = pods.filter((pod) => {
    const matchesSearch =
      pod.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      pod.model.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCapacity = filterCapacity ? pod.capacity === filterCapacity : true;
    return matchesSearch && matchesCapacity;
  });

  const availableCount = pods.filter(p => p.status === 'available').length;

  return (
    <main className="min-h-screen bg-gradient-to-br from-white via-cyan-50 to-teal-50 p-6 md:p-12 dot-grid relative overflow-hidden">
      {/* Decorative gradient blobs */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-br from-cyan-200/20 to-teal-200/20 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-gradient-to-br from-rose-200/20 to-coral-200/20 rounded-full blur-3xl pointer-events-none"></div>

      <div className="relative z-10">
        <header className="max-w-7xl mx-auto mb-12 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-3">
            <div className="flex items-center gap-2 mb-2 text-cyan-600 font-black tracking-tight uppercase text-xs">
              <LayoutDashboard size={16} className="text-cyan-500" />
              Smart Office Solutions
            </div>
            <h1 className="text-5xl md:text-6xl font-black text-slate-900 tracking-tighter">Framery Flow</h1>
            <p className="text-slate-500 font-semibold text-sm">Tampere HQ • Floor 3</p>
          </div>

          <div className="flex flex-col items-start md:items-end gap-3">
            {/* Simulation Toggle - Nordic Style */}
            <button
              onClick={() => setIsSimulating(!isSimulating)}
              className={`glass flex items-center gap-2 px-5 py-3 rounded-2xl text-xs font-bold transition-all border-white/40 ${
                isSimulating
                  ? 'bg-gradient-to-r from-rose-400/60 to-coral-500/60 text-white shadow-lg hover:shadow-xl'
                  : 'bg-white/60 text-slate-700 hover:bg-white/80'
              }`}
            >
              <Activity size={14} className={isSimulating ? 'animate-pulse' : ''} />
              {isSimulating ? 'STOP SIMULATION' : 'START SENSOR SIM'}
            </button>

            {/* Available Count Card - Glassmorphism */}
            <div className="glass bg-white/60 border-white/40 px-6 py-4 rounded-2xl shadow-lg w-full md:w-auto">
              <p className="text-xs text-slate-500 font-bold uppercase tracking-widest">Available Now</p>
              <p className="text-3xl font-black text-slate-900 mt-1 flex items-center gap-2">
                {availableCount}
                <span className="text-sm font-bold text-cyan-600 bg-cyan-100/50 px-3 py-1 rounded-full">Pods Free</span>
              </p>
            </div>
          </div>
        </header>

        <div className="max-w-7xl mx-auto">
          <FilterBar
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            filterCapacity={filterCapacity}
            setFilterCapacity={setFilterCapacity}
          />

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-4">
              <div className="glass bg-white/50 border-white/40 rounded-3xl p-6 shadow-lg overflow-hidden hover:shadow-xl transition-all">
                 {/* Use filteredPods (derived from state) */}
                 <FloorMap pods={filteredPods} onSelectPod={setSelectedPod} />
              </div>
              <p className="text-xs text-slate-600 flex items-center gap-2 px-2 font-semibold">
                <span className={`w-2 h-2 rounded-full ${isSimulating ? 'bg-rose-500 animate-pulse' : 'bg-cyan-500'}`} />
                {isSimulating ? 'Sensor simulation active...' : 'Live system active • Updates automatically'}
              </p>
            </div>

            <div className="glass bg-white/60 border-white/40 rounded-3xl p-8 shadow-xl min-h-[600px] sticky top-12 lg:top-24 transition-all hover:shadow-2xl">
              {selectedPod ? (
                <PodDetail pod={selectedPod} onClose={() => setSelectedPod(null)} onBooked={handleBooked} />
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-center space-y-6">
                  <div className="w-24 h-24 bg-gradient-to-br from-cyan-100 to-teal-100 rounded-full flex items-center justify-center text-cyan-400">
                    <Filter size={48} />
                  </div>
                  <div>
                    <h3 className="text-xl font-black text-slate-900">No Pod Selected</h3>
                    <p className="text-slate-600 font-medium max-w-[240px] mx-auto mt-2">
                      Drag & drop to organize. Click any pod to view details.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}