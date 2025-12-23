import { supabase } from '../lib/supabaseClient';
import type { Pod } from '../types/office';

export async function getPods(): Promise<Pod[]> {
  const { data, error } = await supabase
    .from('pods')
    .select('*')
    .order('name');

  if (error) throw error;
  return (data ?? []) as Pod[];
}

export async function getPodById(id: string): Promise<Pod | null> {
  const { data, error } = await supabase
    .from('pods')
    .select('*')
    .eq('id', id)
    .maybeSingle();

  if (error) throw error;
  return (data as Pod) ?? null;
}
