import CalendarView from '@/components/CalendarView';

export default function CalendarPage() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-white via-cyan-50 to-teal-50 p-6 md:p-12">
      <div className="max-w-7xl mx-auto space-y-6">
        <CalendarView />
      </div>
    </main>
  );
}
