'use client';

import { Auth } from '@supabase/auth-ui-react';
import { ThemeSupa } from '@supabase/auth-ui-shared';
import { supabase } from '@/lib/supabaseClient';

export default function LoginPage() {
  return (
    <main className="min-h-screen flex items-center justify-center p-6 bg-gradient-to-br from-white via-cyan-50 to-teal-50">
      <div className="glass bg-white/70 border-white/40 rounded-3xl p-8 w-full max-w-md shadow-xl">
        <h1 className="text-2xl font-black text-slate-900 mb-6 text-center">Sign in to Framery Flow</h1>
        <Auth
          supabaseClient={supabase}
          appearance={{ theme: ThemeSupa }}
          providers={['google']}
          redirectTo={typeof window !== 'undefined' ? `${window.location.origin}` : undefined}
        />
        <p className="text-center text-xs text-slate-500 mt-4 font-semibold">Powered by Supabase Auth</p>
      </div>
    </main>
  );
}
