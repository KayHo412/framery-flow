import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { createBookingServer } from '../../../data/supabaseBookings';
import { supabaseServer } from '../../../lib/supabaseServerClient';
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs';
import { Database } from '../../../types/supabase';

export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const podId = url.searchParams.get('podId');
    if (!podId) {
      return NextResponse.json({ error: 'podId required' }, { status: 400 });
    }
    const { data, error } = await supabaseServer
      .from('bookings')
      .select('*')
      .eq('pod_id', podId)
      .order('start_time', { ascending: true });
    if (error) throw error;
    return NextResponse.json(data ?? []);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const cookieStore = cookies();
    const supabaseAuthed = createRouteHandlerClient<Database>({ cookies: () => cookieStore });
    const {
      data: { user },
    } = await supabaseAuthed.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const body = await req.json();
    const { podId, startTime, endTime } = body;
    if (!podId || !startTime || !endTime) {
      return NextResponse.json({ error: 'Missing fields' }, { status: 400 });
    }
    const bookingId = await createBookingServer({ podId, startTime, endTime }, user.id);
    // Mark pod as reserved
    const { error: updateError } = await supabaseServer
      .from('pods')
      .update({ status: 'reserved' })
      .eq('id', podId);
    if (updateError) throw updateError;
    return NextResponse.json({ id: bookingId });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
