import { supabase } from '../lib/supabaseClient';
import { supabaseServer } from '../lib/supabaseServerClient';
import type { Pod } from '../types/office';

export interface BookingInput {
  podId: string;
  startTime: string; // ISO
  endTime: string; // ISO
}

export async function listBookingsForPod(podId: string) {
  const { data, error } = await supabase
    .from('bookings')
    .select('*')
    .eq('pod_id', podId)
    .order('start_time', { ascending: true });
  if (error) throw error;
  return data ?? [];
}

export async function createBookingServer(input: BookingInput, userId?: string) {
  const { data, error } = await supabaseServer.rpc('create_booking', {
    pod: input.podId,
    start_ts: input.startTime,
    end_ts: input.endTime,
    uid: userId ?? null,
  });
  if (error) throw error;
  return data as string; // booking id
}

export async function cancelBookingServer(id: string) {
  const { error } = await supabaseServer
    .from('bookings')
    .delete()
    .eq('id', id);
  if (error) throw error;
}
