'use client';
import React from 'react';
import { Pod } from '@/types/office';
import {
  Users,
  Wind,
  Zap,
  Monitor,
  ShieldCheck,
  Clock,
  X,
  CheckCircle2,
  AlertCircle,
  Sparkles
} from 'lucide-react';

interface Props {
  pod: Pod;
  onClose: () => void;
  onBooked?: (podId: string) => void;
}

export default function PodDetail({ pod, onClose, onBooked }: Props) {
  const getIcon = (feature: string) => {
    if (feature.includes('Ventilation')) return <Wind size={18} />;
    if (feature.includes('Power') || feature.includes('Zap')) return <Zap size={18} />;
    if (feature.includes('Screen') || feature.includes('Monitor')) return <Monitor size={18} />;
    if (feature.includes('Whiteboard')) return <ShieldCheck size={18} />;
    if (feature.includes('Soundproof')) return <Volume2Icon size={18} />;
    if (feature.includes('Desk')) return <DeskIcon size={18} />;
    return <Sparkles size={18} />;
  };

  const statusConfig = {
    available: {
      bg: 'from-cyan-50 to-teal-50',
      border: 'border-cyan-200/50',
      badge: 'bg-cyan-100/80 text-cyan-700',
      text: 'Available Now',
      icon: <CheckCircle2 size={20} className="text-cyan-600" />,
      gradient: 'from-cyan-400 to-teal-500',
    },
    reserved: {
      bg: 'from-rose-50 to-pink-50',
      border: 'border-rose-200/50',
      badge: 'bg-rose-100/80 text-rose-700',
      text: 'Reserved',
      icon: <AlertCircle size={20} className="text-rose-600" />,
      gradient: 'from-rose-400 to-pink-500',
    },
    cleaning: {
      bg: 'from-amber-50 to-yellow-50',
      border: 'border-amber-200/50',
      badge: 'bg-amber-100/80 text-amber-700',
      text: 'Being Cleaned',
      icon: <AlertCircle size={20} className="text-amber-600" />,
      gradient: 'from-amber-400 to-amber-500',
    },
    out_of_order: {
      bg: 'from-slate-50 to-gray-50',
      border: 'border-slate-200/50',
      badge: 'bg-slate-100/80 text-slate-700',
      text: 'Out of Order',
      icon: <AlertCircle size={20} className="text-slate-600" />,
      gradient: 'from-slate-400 to-slate-600',
    },
  };

  const config = statusConfig[pod.status];

  const [startTime, setStartTime] = React.useState<string>('');
  const [endTime, setEndTime] = React.useState<string>('');
  const [saving, setSaving] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [success, setSuccess] = React.useState<string | null>(null);
  const [signedIn, setSignedIn] = React.useState<boolean>(false);

  React.useEffect(() => {
    let mounted = true;
    import('@/lib/supabaseClient').then(({ supabase }) => {
      supabase.auth.getSession().then(({ data }) => {
        if (!mounted) return;
        setSignedIn(!!data.session);
      });
    });
    return () => {
      mounted = false;
    };
  }, []);

  async function reserve() {
    setSaving(true);
    setError(null);
    setSuccess(null);
    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ podId: pod.id, startTime, endTime }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to reserve');
      setSuccess('Reservation confirmed');
      onBooked?.(pod.id);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="flex flex-col h-full animate-scale-in">
      {/* Header */}
      <div className="mb-8 pb-8 border-b border-white/20">
        <div className="flex justify-between items-start mb-4">
          <div>
            <span className="glass inline-block px-3 py-1 rounded-full bg-gradient-to-r from-cyan-100/80 to-teal-100/80 text-cyan-700 text-xs font-bold uppercase tracking-widest border-white/40">
              {pod.model}
            </span>
          </div>
          <button
            onClick={onClose}
            className="glass p-2 hover:bg-slate-200/40 rounded-xl transition-all text-slate-400 hover:text-slate-600 border-white/40"
          >
            <X size={20} />
          </button>
        </div>
        <h2 className="text-4xl font-black text-slate-900 leading-tight mb-3 tracking-tight">{pod.name}</h2>
        <div className="flex items-center gap-2 text-slate-600">
          <Users size={18} className="text-cyan-500" />
          <span className="text-sm font-semibold">Up to {pod.capacity} {pod.capacity === 1 ? 'person' : 'people'}</span>
        </div>
      </div>

      {/* Status Card with Glassmorphism */}
      <div className={`glass bg-gradient-to-br ${config.bg} p-5 rounded-2xl mb-8 border ${config.border} border-white/40 flex items-center justify-between transform transition-all`}>
        <div>
          <p className="text-xs uppercase font-bold text-slate-600 mb-2 tracking-widest">Current Status</p>
          <div className="flex items-center gap-3">
            {config.icon}
            <p className="text-xl font-black text-slate-900">{config.text}</p>
          </div>
        </div>
        {pod.status === 'reserved' && (
          <div className="glass bg-white/60 border-white/40 flex items-center gap-2 text-rose-600 px-3 py-2 rounded-xl">
            <Clock size={16} className="animate-pulse" />
            <span className="text-sm font-bold">Since 14:05</span>
          </div>
        )}
      </div>

      {/* Amenities Section */}
      <div className="mb-10 flex-1">
        <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest mb-4 flex items-center gap-2">
          <ShieldCheck size={16} className="text-cyan-500" />
          Pod Amenities
        </h3>
        <div className="grid grid-cols-1 gap-3">
          {pod.features.map((feature) => (
            <div
              key={feature}
              className="glass bg-white/50 border-white/40 flex items-center gap-4 p-4 rounded-2xl border hover:bg-white/70 hover:border-white/60 transition-all hover:shadow-md"
            >
              <div className={`text-cyan-500 bg-gradient-to-br ${config.gradient} p-2 rounded-lg text-white`}>{getIcon(feature)}</div>
              <span className="text-sm font-semibold text-slate-700">{feature}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Booking Form */}
      <div className="space-y-3 mb-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="glass bg-white/50 border-white/40 p-3 rounded-xl">
            <label className="text-xs font-bold text-slate-600 uppercase">Start</label>
            <input type="datetime-local" value={startTime} onChange={e => setStartTime(e.target.value)} className="mt-1 w-full bg-transparent outline-none" />
          </div>
          <div className="glass bg-white/50 border-white/40 p-3 rounded-xl">
            <label className="text-xs font-bold text-slate-600 uppercase">End</label>
            <input type="datetime-local" value={endTime} onChange={e => setEndTime(e.target.value)} className="mt-1 w-full bg-transparent outline-none" />
          </div>
        </div>
        {!signedIn && (
          <div className="glass bg-amber-50 border-amber-200/50 text-amber-700 px-3 py-2 rounded-xl">
            <span className="font-semibold text-sm">Please sign in to reserve.</span> <a href="/login" className="underline">Sign in</a>
          </div>
        )}
        {error && <p className="text-rose-600 text-sm font-semibold">{error}</p>}
        {success && <p className="text-cyan-600 text-sm font-semibold">{success}</p>}
      </div>
      {/* Action Button */}
      <button
        disabled={!signedIn || pod.status !== 'available' || saving || !startTime || !endTime}
        onClick={reserve}
        className={`w-full py-4 rounded-2xl font-bold text-white transition-all transform active:scale-95 mb-4 ${
          pod.status === 'available'
            ? `bg-gradient-to-r ${config.gradient} shadow-lg hover:shadow-xl hover:scale-105`
            : 'bg-slate-300 cursor-not-allowed'
        }`}
      >
        {saving ? 'Reserving...' : !signedIn ? 'Sign in to reserve' : pod.status === 'available' ? 'Confirm Reservation' : 'Currently Unavailable'}
      </button>

      <p className="text-center text-xs text-slate-500 uppercase tracking-tighter font-semibold">
        Framery Flow • Smart Office
      </p>
    </div>
  );
}

function Volume2Icon(props: any) {
  return (
    <svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
      <path d="M15.54 8.46a7 7 0 0 1 0 9.9M19.07 4.93a10 10 0 0 1 0 14.14" />
    </svg>
  );
}

function DeskIcon(props: any) {
  return (
    <svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M4 3h16v8H4z" />
      <path d="M6 11v3a2 2 0 0 0 2 2h2v3h4v-3h2a2 2 0 0 0 2-2v-3" />
    </svg>
  );
}