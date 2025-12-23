"use client";

export default function SettingsPage() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-white via-cyan-50 to-teal-50 p-6 md:p-12">
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="glass bg-white/70 border-white/40 rounded-3xl p-6 shadow-xl">
          <h1 className="text-2xl font-black text-slate-900 mb-4">Settings</h1>
          <p className="text-slate-700">Theme customization is currently disabled. The app uses the default light design.</p>
        </div>
      </div>
    </main>
  );
}
