import { NextResponse } from 'next/server';
import { supabaseServer } from '../../../lib/supabaseServerClient';

export async function GET() {
  try {
    let pods: any[] = [];
    {
      const { data, error } = await supabaseServer
        .from('pods')
        .select('*')
        .order('name');
      if (error) {
        // Graceful fallback if table isn't in schema cache yet
        if ((error as any).code === 'PGRST205') {
          // eslint-disable-next-line no-console
          console.warn('Calendar API: pods table missing from schema cache (PGRST205). Returning empty list.');
        } else {
          throw error;
        }
      } else {
        pods = data ?? [];
      }
    }

    let bookings: any[] = [];
    {
      const { data, error } = await supabaseServer
        .from('bookings')
        .select('*')
        .order('start_time', { ascending: true });
      if (error) {
        if ((error as any).code === 'PGRST205') {
          // eslint-disable-next-line no-console
          console.warn('Calendar API: bookings table missing from schema cache (PGRST205). Returning empty list.');
        } else {
          throw error;
        }
      } else {
        bookings = data ?? [];
      }
    }

    return NextResponse.json({ pods, bookings });
  } catch (err) {
    // Log full error for debugging in server console
    // eslint-disable-next-line no-console
    console.error('Calendar API error:', err);
    const message = (err as any)?.message ?? 'Unknown error';
    const details = (err as any)?.details ?? null;
    const hint = (err as any)?.hint ?? null;
    const code = (err as any)?.code ?? null;
    return NextResponse.json({ error: message, details, hint, code }, { status: 500 });
  }
}
