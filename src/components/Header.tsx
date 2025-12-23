"use client";
import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabaseClient';
import Link from 'next/link';
// Dark theme removed

export default function Header() {
  const [userEmail, setUserEmail] = useState<string | null>(null);
  // Theme toggle removed

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setUserEmail(data.session?.user?.email ?? null);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_evt, session) => {
      setUserEmail(session?.user?.email ?? null);
    });
    return () => {
      sub.subscription.unsubscribe();
    };
  }, []);

  async function signOut() {
    await supabase.auth.signOut();
  }

  return (
    <div className="flex items-center justify-between py-4">
      <Link href="/" className="text-2xl font-black tracking-tight text-slate-900">Framery Flow</Link>
      <div className="flex items-center gap-3">
        <Link href="/" className="glass px-4 py-2 rounded-xl bg-white/60 text-slate-800">Home</Link>
        <Link href="/pods" className="glass px-4 py-2 rounded-xl bg-white/60 text-slate-800">Pods</Link>
        <Link href="/bookings" className="glass px-4 py-2 rounded-xl bg-white/60 text-slate-800">Bookings</Link>
        <Link href="/calendar" className="glass px-4 py-2 rounded-xl bg-white/60 text-slate-800">Calendar</Link>
        <Link href="/analytics" className="glass px-4 py-2 rounded-xl bg-white/60 text-slate-800">Analytics</Link>
        <Link href="/settings" className="glass px-4 py-2 rounded-xl bg-white/60 text-slate-800">Settings</Link>
        {userEmail ? (
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold text-slate-700">{userEmail}</span>
            <button onClick={signOut} className="glass px-3 py-2 rounded-xl bg-rose-100/60 text-rose-700 font-bold">Sign out</button>
          </div>
        ) : (
          <Link href="/login" className="glass px-4 py-2 rounded-xl bg-cyan-100/60 text-cyan-700 font-bold">Sign in</Link>
        )}
      </div>
    </div>
  );
}
